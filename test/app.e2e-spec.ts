// The scaffold e2e spec asserted `GET /` returns "Hello World!", but
// this application has no root controller (all routes live under the
// `/api` prefix set in main.ts), and importing AppModule requires a
// reachable PostgreSQL database plus mailer credentials. Rather than
// failing on a route that does not exist, this suite is skipped until
// a test database and test environment are available.
//
// To enable it: provision a disposable PostgreSQL database, set
// DATABASE_URL/JWT_SECRET/RECOVER_PASSWORD_TOKEN (and the mailer
// variables, or mock the mailer), remove `.skip`, and assert against
// real routes such as `GET /api/user` returning 401 when no access
// token is supplied.
describe.skip('App (e2e)', () => {
  it.todo('requires a test database and environment');
});
