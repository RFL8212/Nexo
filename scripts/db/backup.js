const { spawnSync } = require('child_process');
const path = require('path');
const env = require('../../src/config/env');

const outputDir = process.env.BACKUP_DIR || path.resolve(process.cwd(), 'backups', `nexo-${Date.now()}`);

const result = spawnSync('mongodump', ['--uri', env.mongodbUri, '--out', outputDir], {
  stdio: 'inherit',
  shell: true
});

if (result.status !== 0) {
  process.exit(result.status || 1);
}

console.log(`Backup created at ${outputDir}`);
