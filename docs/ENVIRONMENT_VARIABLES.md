# Environment variables

Copy `.env.production.example` to `.env.production` on EC2 and replace every placeholder. This file is ignored by Git. Keep private key material and OAuth secrets off the frontend and out of container images.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | Compose/PostgreSQL/all DB services | Required strong database password. The current database user is `postgres`. |
| `FRONTEND_URL` | Auth, Course, Gateway | Exact browser origin used for CORS and OAuth redirects, including scheme. |
| `VITE_GATEWAY_URL` | Frontend build | Public HTTPS API origin. Vite embeds this in built static files; it must never contain a secret. |
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | Services | Local process configuration. Compose sets the host to `postgres`, port to 5432, and database to `campuscluster`. |
| `AUTH_SERVICE_URL`, `COURSE_SERVICE_URL`, `CAMPUS_SERVICE_URL` | Gateway | Internal Docker DNS URLs. Compose sets these to service names and container ports. |
| `JWT_PRIVATE_KEY` | Auth service only | RS256 signing key. Store as a single line with literal `\n` between PEM lines; source code converts these to line breaks. |
| `JWT_PUBLIC_KEY` | Auth service and Gateway | RS256 verification key. The Gateway only verifies tokens and does not receive the private signing key. |
| `JWT_REFRESH_SECRET` | Auth service | Secret used to verify refresh tokens. Generate independently from the signing key. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Auth service | Google OAuth credentials and exact callback URL. The current app initializes Google OAuth at startup, so these are required. |
| `PORT` | Each service | Internal listening port; Compose supplies the existing ports 3001, 3002, 3003, and 9000. |

For production PEM values, generate a dedicated key pair on the server and encode each PEM as one line with literal `\n` separators. For example, `awk 'NF {printf "%s\\n", $0}' jwt-private.pem` produces the value for `JWT_PRIVATE_KEY`. Protect temporary key files with mode `600`, then remove them after verifying the Compose environment is configured.

Development examples are in each package's `.env.example`. Actual `.env` files are local-only. Never use the checked-in examples as production secrets.
