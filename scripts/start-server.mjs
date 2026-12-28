#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverEnvPath = path.join(repoRoot, 'server', '.env');
const envExamplePath = path.join(repoRoot, '.env.example');
const mongoPort = 27017;
const apiPort = Number(process.env.PORT ?? 4000);

let memoryMongo;
let serverProcess;
let shuttingDown = false;

function log(message) {
  console.log(`[start-server] ${message}`);
}

function canConnect(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    const finish = (result) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(result);
    };

    socket.setTimeout(1000);
    socket.on('connect', () => finish(true));
    socket.on('timeout', () => finish(false));
    socket.on('error', () => finish(false));
  });
}

function resolveCommand(command) {
  if (process.platform === 'win32' && !command.endsWith('.cmd') && !command.endsWith('.exe')) {
    return `${command}.cmd`;
  }
  return command;
}

function commandExists(command) {
  return new Promise((resolve) => {
    const checker = spawn(process.platform === 'win32' ? 'where.exe' : 'which', [command], {
      stdio: 'ignore',
    });
    checker.on('exit', (code) => resolve(code === 0));
    checker.on('error', () => resolve(false));
  });
}

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(resolveCommand(command), args, {
      cwd: repoRoot,
      stdio: 'inherit',
      ...options,
    });
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`${command} ${args.join(' ')} exited with code ${code}`));
    });
    child.on('error', reject);
  });
}

async function waitForPort(port, timeoutMs = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await canConnect(port)) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Timed out waiting for port ${port}`);
}

async function ensureDependencies() {
  if (existsSync(path.join(repoRoot, 'node_modules'))) {
    return;
  }
  log('Installing dependencies');
  await run('npm', ['install']);
}

function ensureEnvFile() {
  if (existsSync(serverEnvPath)) {
    return;
  }
  if (!existsSync(envExamplePath)) {
    throw new Error('Missing .env.example; cannot create server/.env');
  }
  copyFileSync(envExamplePath, serverEnvPath);
  log('Created server/.env from .env.example');
}

async function ensureMongo() {
  if (await canConnect(mongoPort)) {
    log(`MongoDB already listening on ${mongoPort}`);
    return;
  }

  if (await commandExists('docker')) {
    log('Starting MongoDB with Docker Compose');
    await run('docker', ['compose', 'up', '-d']);
    await waitForPort(mongoPort);
    log(`MongoDB is ready on ${mongoPort}`);
    return;
  }

  log('Docker is unavailable; starting an in-memory MongoDB for local use');
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryMongo = await MongoMemoryServer.create({
    instance: { port: mongoPort, dbName: 'web2' },
  });
  log(`In-memory MongoDB listening on ${mongoPort}`);
}

async function shutdown(signal) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  log(`Received ${signal}, shutting down`);

  if (serverProcess && !serverProcess.killed) {
    serverProcess.kill('SIGINT');
  }

  if (memoryMongo) {
    await memoryMongo.stop();
  }
}

async function main() {
  process.chdir(repoRoot);
  await ensureDependencies();
  ensureEnvFile();

  if (await canConnect(apiPort)) {
    throw new Error(`Port ${apiPort} is already in use`);
  }

  await ensureMongo();

  log(`Starting API on http://localhost:${apiPort}`);
  serverProcess = spawn(resolveCommand('npm'), ['run', 'dev', '-w', 'server'], {
    cwd: repoRoot,
    stdio: 'inherit',
    env: process.env,
  });

  serverProcess.on('exit', async (code) => {
    if (memoryMongo) {
      await memoryMongo.stop();
    }
    process.exit(code ?? 0);
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT').then(() => process.exit(0));
});
process.on('SIGTERM', () => {
  void shutdown('SIGTERM').then(() => process.exit(0));
});

main().catch(async (error) => {
  console.error(`[start-server] ${error instanceof Error ? error.message : error}`);
  if (memoryMongo) {
    await memoryMongo.stop();
  }
  process.exit(1);
});
