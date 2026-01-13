#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const distPath = path.resolve(__dirname, '../apps/server/dist/index.js');
const initCommand = process.argv.includes('init');
const initFlagIndex = process.argv.indexOf('--init');
const shouldInit = initCommand || initFlagIndex >= 0;

if (shouldInit) {
  const examplePath = path.resolve(process.cwd(), 'station.json');
  if (fs.existsSync(examplePath)) {
    console.log(`station.json already exists at ${examplePath}`);
  } else {
    const name = path.basename(process.cwd());
    const example = {
      name,
      refreshSeconds: 2,
      ports: [{ port: 3000, label: 'Web' }],
      http: [{ url: 'http://localhost:3000/health', label: 'Health' }],
      processes: [{ name: 'node', label: 'Node' }],
    };
    fs.writeFileSync(examplePath, `${JSON.stringify(example, null, 2)}\n`, 'utf-8');
    console.log(`Created ${examplePath}`);
  }
}

if (!fs.existsSync(distPath)) {
  console.log('Station build not found. Building now...');
  const result = spawnSync('npm', ['run', 'build'], {
    cwd: path.resolve(__dirname, '..'),
    stdio: 'inherit',
  });
  if (result.status !== 0 || !fs.existsSync(distPath)) {
    console.error('Station build failed. Fix errors and retry.');
    process.exit(result.status ?? 1);
  }
}

const passthroughArgs = process.argv.slice(2).filter((arg) => arg !== 'init' && arg !== '--init');
const child = spawn(process.execPath, [distPath, ...passthroughArgs], {
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: process.env.NODE_ENV ?? 'production' },
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
