#!/usr/bin/env node

const { spawn } = require('child_process');

console.log('Starting Domino Game - Frontend & Backend...');

// Start Backend (Express server)
const backend = spawn('npx', ['tsx', 'server/index.ts'], {
  stdio: 'inherit',
  cwd: process.cwd()
});

// Start Frontend (Vite dev server)
const frontend = spawn('npx', ['vite'], {
  stdio: 'inherit', 
  cwd: process.cwd(),
  env: { ...process.env, PORT: '3000' }
});

// Handle process cleanup
process.on('SIGINT', () => {
  console.log('\nShutting down servers...');
  backend.kill();
  frontend.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  backend.kill();
  frontend.kill();
  process.exit(0);
});

backend.on('exit', (code) => {
  console.log(`Backend exited with code ${code}`);
  frontend.kill();
  process.exit(code);
});

frontend.on('exit', (code) => {
  console.log(`Frontend exited with code ${code}`);
  backend.kill();
  process.exit(code);
});