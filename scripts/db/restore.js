const { spawnSync } = require('child_process');
const env = require('../../src/config/env');

const backupDir = process.env.BACKUP_DIR;

if (!backupDir) {
  console.error('BACKUP_DIR is required for db:restore');
  process.exit(1);
}

const result = spawnSync('mongorestore', ['--uri', env.mongodbUri, '--drop', backupDir], {
  stdio: 'inherit',
  shell: true
});

if (result.status !== 0) {
  process.exit(result.status || 1);
}

console.log(`Backup restored from ${backupDir}`);
