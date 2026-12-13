# AWS EC2 deployment

This guide deploys the current Docker Compose microservices on Ubuntu EC2 in `ap-south-1`. It does not migrate the application to another AWS runtime. Confirm that you have a reviewed, production-ready database migration plan before starting the application against production data: all three services currently share one PostgreSQL database, and the repository contains no migration scripts.

## 1. Launch Ubuntu EC2

In the AWS console, launch Ubuntu Server 24.04 LTS in Mumbai (`ap-south-1`). Start with `t3.medium` only after reviewing memory and CPU use during image builds and representative traffic. Allocate an encrypted EBS volume large enough for images, PostgreSQL, logs, and local backup staging. Assign an EC2 instance role with narrowly scoped write/read access to the S3 backup prefix; do not install long-lived AWS access keys on the server.

Create or select an SSH key pair and keep its private key outside the repository. Allocate an Elastic IP if a stable address is required for DNS.

## 2. Configure the security group

Add inbound rules:

- TCP 22 from your fixed administrator IP or VPN CIDR only.
- TCP 80 from `0.0.0.0/0` and, if using IPv6, `::/0` for HTTP redirect and Let's Encrypt validation.
- TCP 443 from `0.0.0.0/0` and, if using IPv6, `::/0` for HTTPS.

Do not add inbound rules for 5432, 9000, 3001, 3002, 3003, or 8080. Compose publishes only Nginx. Apply outbound restrictions only if they allow package downloads, GitHub, DNS, OAuth, and S3 access needed by the server.

## 3. Connect through SSH

From a machine with the private key:

```bash
chmod 400 campuscluster-ec2.pem
ssh -i campuscluster-ec2.pem ubuntu@EC2_PUBLIC_IP
```

## 4. Install Docker Engine and Compose plugin

On the EC2 host:

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list >/dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker ubuntu
```

Log out and reconnect for the Docker group change to take effect. Verify `docker version` and `docker compose version`.

## 5. Clone the repository

Create a private GitHub repository, push the reviewed source, and clone it on EC2. Use a deploy key or GitHub authentication method scoped to this repository.

```bash
git clone YOUR_PRIVATE_REPOSITORY_URL campuscluster
cd campuscluster
```

## 6. Configure production environment

Copy the example and restrict permissions:

```bash
cp .env.production.example .env.production
chmod 600 .env.production
nano .env.production
```

Set the actual frontend domain, API domain, Google OAuth values, a unique database password, and independent JWT refresh secret. Generate a fresh RSA signing pair on the host and encode PEM newlines as literal `\n` sequences, as described in `ENVIRONMENT_VARIABLES.md`. Keep the private key only in `.env.production` (or use a secrets manager later); never put it in Git, frontend configuration, or an image. Configure the Google OAuth callback to exactly match `https://YOUR_API_DOMAIN/auth/google/callback`.

## 7. Configure domain and DNS

Choose a domain you control. Replace every `campuscluster.example` occurrence in `nginx/default.conf`, `nginx/bootstrap.conf`, `.env.production`, and OAuth configuration with your actual domain. If using `www`, request a certificate covering it. Point A records for the apex, `www`, and `api` names to the EC2 Elastic IP. Add AAAA records only if IPv6 is configured end-to-end.

## 8. Start temporarily with HTTP for certificate issuance

Wait for DNS propagation and confirm ports 80/443 are open. The production Nginx config references certificates that do not exist on first boot, so use the temporary bootstrap override:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml -f docker-compose.bootstrap.yml config
docker compose --env-file .env.production -f docker-compose.prod.yml -f docker-compose.bootstrap.yml up -d --build
docker compose --env-file .env.production -f docker-compose.prod.yml -f docker-compose.bootstrap.yml ps
```

Issue a certificate using the Certbot container (replace email and domains):

```bash
mkdir -p certbot/conf certbot/www
docker run --rm -v "$PWD/certbot/conf:/etc/letsencrypt" -v "$PWD/certbot/www:/var/www/certbot" certbot/certbot certonly --webroot -w /var/www/certbot --email ADMIN_EMAIL --agree-tos --no-eff-email -d YOUR_DOMAIN -d www.YOUR_DOMAIN -d api.YOUR_DOMAIN
```

After successful issuance, stop using the bootstrap override and recreate Nginx with the TLS configuration:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --force-recreate nginx
```

Certbot renewal can be checked with `docker run --rm ... certbot/certbot renew --dry-run` using the same volumes. Configure a root-owned scheduled renewal command that runs Certbot and then `docker compose ... exec -T nginx nginx -s reload`; test renewal after setup. Certificate files are excluded from Git.

## 9. Build and test the deployment

Review the resolved Compose config without publishing it (it includes secret values):

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml config --quiet
docker compose --env-file .env.production -f docker-compose.prod.yml build
docker compose --env-file .env.production -f docker-compose.prod.yml up -d
docker compose --env-file .env.production -f docker-compose.prod.yml ps
```

Confirm `postgres`, all application containers, and Nginx become healthy. From a browser, test the frontend, login, refresh, OAuth callback if configured, and representative Course/Campus operations. Check `https://YOUR_DOMAIN/` and `https://YOUR_API_DOMAIN/health`. Confirm inbound security group rules still expose only SSH from your admin CIDR and HTTP/HTTPS publicly.

## 10. Database persistence and backups

The `postgres-data` named volume survives container replacement. Schedule and monitor backups to S3 following `DATABASE_BACKUP_RESTORE.md`, using the EC2 instance role. Test restoration into a separate empty database before relying on the backup plan.

## 11. Update the application

Review code and migration changes before production. Back up PostgreSQL first. From the repository root on EC2:

```bash
git fetch origin
git checkout YOUR_DEPLOY_BRANCH
git pull --ff-only origin YOUR_DEPLOY_BRANCH
docker compose --env-file .env.production -f docker-compose.prod.yml build
docker compose --env-file .env.production -f docker-compose.prod.yml up -d
docker compose --env-file .env.production -f docker-compose.prod.yml ps
```

Apply any reviewed migration once, in a controlled maintenance step, before starting versions that require it. Do not have every application replica run schema changes automatically. The current repository has not yet established a migration runner or scripts.

## 12. Restart, logs, and recovery

Restart a service with `docker compose --env-file .env.production -f docker-compose.prod.yml restart SERVICE`. Follow logs with `docker compose --env-file .env.production -f docker-compose.prod.yml logs -f --tail=100 SERVICE`. Check `ps`, disk space, memory, and Docker daemon state first if a service fails.

For application rollback, check out the previously deployed commit, rebuild, and recreate containers. Database schema rollback requires its own reviewed migration or restore plan. Do not delete the PostgreSQL volume or run `docker compose down -v` as a recovery step. Restore a backup to a separate database and validate it before switching traffic.

## 13. Push source to GitHub

After reviewing the working tree and excluding local credentials, commit and push the intended branch from your development machine:

```bash
git status --short
git add .gitignore .dockerignore README.md docker-compose.yml docker-compose.prod.yml docker-compose.bootstrap.yml nginx docs scripts .env.example .env.production.example authservice gateway course-service campus-service frontend
git diff --cached --check
git commit -m "Prepare CampusCluster for EC2 deployment"
git push -u origin YOUR_BRANCH
```

This repository currently has dependency and build artifacts tracked in Git, so `.gitignore` cannot remove them from commits by itself. Review the tracked artifact cleanup separately before the initial GitHub push; removing them from the index will stage a large set of deletions. Also review any existing local edits before staging.
