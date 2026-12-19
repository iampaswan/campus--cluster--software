# CampusCluster

CampusCluster is a React frontend with a Node.js/TypeScript API gateway and Auth, Course, and Campus services backed by PostgreSQL.

## Local development

Install dependencies in each package directory with `npm ci`, then use each package's `npm run dev` script. Copy the service `.env.example` files to `.env` and configure a local PostgreSQL instance. The frontend reads `VITE_GATEWAY_URL` at build time.

The root `docker-compose.yml` starts the local stack. Set `POSTGRES_PASSWORD` in the root `.env` before starting it. This local configuration publishes development ports; use `docker-compose.prod.yml` for the production network boundaries.

## Production deployment

See [AWS deployment](docs/AWS_DEPLOYMENT.md), [environment variables](docs/ENVIRONMENT_VARIABLES.md), [database backup and restore](docs/DATABASE_BACKUP_RESTORE.md), and [troubleshooting](docs/TROUBLESHOOTING.md).

See the [production readiness audit](docs/PRODUCTION_READINESS_AUDIT.md) for validation results and remaining deployment blockers.

Production uses a PostgreSQL named volume and separates backend/database traffic from the public-facing edge network. Production TypeORM schema synchronization is disabled. There are currently no checked-in migrations, so production deployment is **blocked** until a reviewed baseline migration is created and applied against the intended database. Do not start production services against an empty database or existing production data until that migration plan is ready. Back up existing data before every schema change.
