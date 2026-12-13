# Troubleshooting

Run Docker Compose commands from the repository root and include both the production file and environment file:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml ps
docker compose --env-file .env.production -f docker-compose.prod.yml logs --tail=100 nginx gateway authservice course-service campus-service postgres
```

## Containers fail to start

- Confirm Docker Engine is running and `docker compose ... config` succeeds.
- Check `.env.production` exists and contains every required setting. Do not print it into shared logs or tickets.
- Inspect `docker compose ... ps` and service logs. The services exit if their initial PostgreSQL connection fails; Compose restart policies retry the process.
- Check available disk space with `df -h` and Docker usage with `docker system df`. Avoid pruning volumes.

## Database connection or schema errors

- Inside Compose, the database host is `postgres`, never `localhost`.
- Check PostgreSQL readiness with `docker compose ... exec postgres pg_isready -U postgres -d campuscluster`.
- The PostgreSQL named volume preserves data. Do not remove it to troubleshoot.
- Production TypeORM synchronization is disabled. The repository has no migrations yet; build and review explicit migrations before changing schema.

## Browser cannot reach the API

- Check DNS for the frontend and API hostnames, EC2 inbound ports 80/443, and the Nginx container logs.
- Ensure the production `FRONTEND_URL`, Google OAuth callback, certificate names, Nginx `server_name` values, and build-time `VITE_GATEWAY_URL` all use the same real domain.
- Rebuild the frontend after changing `VITE_GATEWAY_URL`; it is embedded at build time.
- Verify gateway health with `docker compose ... exec gateway node -e "require('http').get('http://127.0.0.1:9000/health',r=>{console.log(r.statusCode);process.exit(r.statusCode===200?0:1)})"`.

## TLS or Certbot errors

- Ensure DNS A/AAAA records point at EC2 and inbound port 80 is open before certificate issuance.
- Nginx's production configuration expects a certificate under `certbot/conf/live/<domain>/`. Use the temporary HTTP bootstrap config described in `AWS_DEPLOYMENT.md`, obtain the certificate, then switch back to TLS configuration.
- Test and reload Nginx after certificate renewal. Do not expose internal app ports in the EC2 security group.
