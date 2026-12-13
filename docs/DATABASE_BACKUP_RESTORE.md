# PostgreSQL backup and restore

PostgreSQL data lives in the Compose named volume `postgres-data`. A Docker volume is persistence, not a backup. Do not run `docker compose down -v` on production.

## Create a backup

On EC2, from the repository root:

```bash
chmod +x scripts/backup-postgres.sh scripts/restore-postgres.sh
ENV_FILE=.env.production scripts/backup-postgres.sh
```

The script creates a compressed custom-format dump under `backups/` with restrictive permissions. For S3, attach an EC2 instance role granting write access only to the backup bucket/prefix, install AWS CLI, then run:

```bash
BACKUP_S3_URI=s3://YOUR_BUCKET/campuscluster ENV_FILE=.env.production scripts/backup-postgres.sh
```

Use bucket versioning and lifecycle rules, and test retrieval and restore regularly. Do not put access keys in the repository or `.env.production`; prefer the EC2 instance role.

To schedule a daily upload, configure a root-owned cron job on EC2 after testing the command and instance role. Retain backups according to your recovery objectives; this repository does not install a schedule automatically.

## Restore safely

The restore script does not drop or clean database objects. Restore only into a newly created, empty database, validate it, and plan an application cutover separately. First retrieve the desired dump from S3 and verify the file. Create a target database:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T postgres createdb -U postgres campuscluster_restore
ENV_FILE=.env.production scripts/restore-postgres.sh backups/campuscluster-YYYYMMDDTHHMMSSZ.dump campuscluster_restore
```

Review the restored schema and data before changing application configuration. Do not restore over the live `campuscluster` database without a separately reviewed recovery plan and a fresh backup. Existing production data is never deleted by these scripts.
