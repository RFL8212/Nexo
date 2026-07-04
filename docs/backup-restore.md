# NEXO Backup and Restore

NEXO includes scripts for MongoDB backups and restores.

## Backup

```bash
npm run db:backup
```

Optional destination:

```bash
BACKUP_DIR=./backups/nexo npm run db:backup
```

The script uses `mongodump`, so MongoDB Database Tools must be installed on the host.

## Restore

```bash
BACKUP_DIR=./backups/nexo npm run db:restore
```

The restore script uses `mongorestore --drop`, replacing existing data in the target database.

## Safety

- Never commit generated backup files.
- Never restore production data into a shared development environment without anonymization.
- Keep `.env`, tokens, private keys, and credentials outside Git.
