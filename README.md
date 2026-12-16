# Project Management Server

Backend API for a project-management application: users, projects,
project members, tasks and sub-tasks, invitations/notifications,
per-project statistics, image uploads, and password recovery by email.

Built with [NestJS](https://nestjs.com/), [Prisma](https://www.prisma.io/)
and PostgreSQL. The API is served on port **4200** under the `/api`
prefix, and uploaded images are served from `/uploads`.

## Getting started

Requirements: Node.js, Yarn, and a PostgreSQL database.

```bash
yarn install
cp .env.example .env   # then fill in real values
yarn prisma generate
yarn prisma migrate deploy   # or: yarn prisma migrate dev
yarn start:dev
```

The server expects an `uploads/` directory in the project root for
uploaded images (it is kept in git with a `.gitkeep` file; the images
themselves are not committed).

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string used by Prisma |
| `JWT_SECRET` | yes | Secret used to sign access and refresh tokens |
| `RECOVER_PASSWORD_TOKEN` | yes | Secret used to sign password-recovery tokens |
| `USER_EMAIL_SENDER` | for email | Gmail address that sends password-recovery mail |
| `CLIENT_ID` | for email | Google OAuth2 client id for Gmail |
| `CLIENT_SECRET` | for email | Google OAuth2 client secret for Gmail |
| `REFRESH_TOKEN` | for email | Google OAuth2 refresh token for Gmail |
| `FRONTEND_URL` | no | Frontend origin used in password-recovery links (defaults to `http://localhost:3000`) |

See `.env.example` for a template. Never commit a real `.env`.

## Scripts

| Command | Purpose |
| --- | --- |
| `yarn start:dev` | Run in watch mode |
| `yarn build` | Compile to `dist/` |
| `yarn start:prod` | Run the compiled build |
| `yarn test` | Unit tests (Jest) |
| `yarn test:e2e` | End-to-end tests (needs a test database) |
| `yarn lint` | ESLint with autofix |

## API overview

All routes are under `/api`. Routes marked 🔒 require an
`Authorization: Bearer <accessToken>` header; login and registration
also set the refresh token as an httpOnly cookie.

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/login/access-token` — exchange the refresh cookie for new tokens
- `POST /api/auth/logout`

### User

- 🔒 `GET /api/user` — current profile
- 🔒 `PUT /api/user` — update profile
- `PUT /api/user/password` — set a new password with a recovery token
- 🔒 `DELETE /api/user`
- 🔒 `POST /api/user/search` — search users by email
- `POST /api/user/get-by-email` — request a password-recovery email
- `POST /api/user/verify-token/:token` — verify a recovery token

### Projects, tasks and sub-tasks

- 🔒 `GET /api/project/all`, `GET /api/project/get-one/:id`
- 🔒 `POST /api/project/create`, `PUT /api/project/update`, `DELETE /api/project/delete/:id`
- 🔒 `GET /api/tasks/all/:projectId`, `GET /api/tasks/get-one/:projectId/:id`
- 🔒 `POST /api/tasks/:projectId`, `PUT /api/tasks/update`, `DELETE /api/tasks/:projectId/:id`
- 🔒 `GET /api/sub-task/all/:taskId`
- 🔒 `POST /api/sub-task/create/:taskId`, `PUT /api/sub-task/update`, `DELETE /api/sub-task/delete/:taskId/:id`

### Notifications, statistics and files

- 🔒 `GET /api/notifications/my`, `POST /api/notifications/see`
- 🔒 `POST /api/notifications/invitation`, `POST /api/notifications/reject`, `DELETE /api/notifications/delete/:id`
- 🔒 `GET /api/statistics/all`, `GET /api/statistics/:projectId`
- 🔒 `POST /api/files/upload` (multipart field `image`), `DELETE /api/files/delete`

## Notes

- CORS currently allows `http://localhost:3000` with credentials, and
  the refresh cookie is scoped to `localhost`; adjust both in
  `src/main.ts` / `src/auth/auth.service.ts` before deploying.
- The Prisma schema and migrations live in `prisma/`.
