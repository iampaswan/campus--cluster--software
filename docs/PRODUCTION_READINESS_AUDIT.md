# AWS EC2 production readiness audit

**Status: NOT READY for production deployment.** The production Compose definition parses and the application TypeScript checks pass, but production startup must wait for a reviewed TypeORM migration baseline. A full image build and live deployment were not verifiable in this workstation because the Docker Engine is unavailable.

## Changes made

- Split production networking into an internal backend/database network and an edge network. PostgreSQL and application ports are not published to the host.
- Added `no-new-privileges` to production containers; retained persistent PostgreSQL storage, health checks, restart policies, and Nginx-only public ports.
- Removed the JWT private signing key from the Gateway. Auth signs tokens; Auth and Gateway verify them with the public key.
- Fixed Course and Campus port types and removed unused frontend imports reported by TypeScript.
- Expanded ignore rules for environment files, certificates, backups, build output, and dependencies. Removed previously tracked `.env`, `node_modules`, and `dist` paths from the Git index while retaining local files.
- Kept the existing Nginx TLS/bootstrap flow and backup/restore scripts; the EC2, environment, backup, and troubleshooting instructions are in the adjacent docs.

## Validation evidence

- `docker compose --env-file .env.production.example -f docker-compose.prod.yml config --quiet`: passed.
- `npx tsc --noEmit --pretty false` in Auth, Course, Campus, and Gateway: passed.
- Frontend `npx tsc --noEmit --incremental false --pretty false -p tsconfig.app.json`: passed.
- `git diff --check` on audit changes: passed. A full-repository check reports trailing blank lines in existing frontend edits; review those edits separately.
- Full `npm run build` attempts could not write existing generated `dist` and TypeScript build-info files due workspace access-denied errors. The no-emit TypeScript checks above passed.
- Docker Engine check: failed because the Docker Desktop Linux engine pipe is unavailable. Container image builds, runtime health, TLS, OAuth, S3 upload, and EC2 behavior are unverified.
- Package `test` scripts are placeholders; no automated test suites are currently defined.

## Blocking work

1. Review and add migrations for the shared `users`, `courses`, and `campuses` schema. Production `synchronize` is disabled and the repository has no migrations. Back up existing data and validate migrations against a copy before applying them.
2. Build all images with a working Docker Engine, then run the stack against a disposable database and verify login, refresh, Google OAuth, and Course/Campus flows.
3. Set actual domains, strong independent secrets, Google OAuth callback settings, DNS, EC2 security group rules, S3 bucket policy, and a least-privilege EC2 instance role.
4. Test certificate issuance/renewal and an S3 backup restore. Establish monitored backup scheduling and retention.
5. Review the staged Git cleanup and pre-existing local source edits before committing. Rotate any credentials from previously tracked `.env` files if their values reached a remote.
