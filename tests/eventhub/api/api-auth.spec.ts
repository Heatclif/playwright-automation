import { test, expect } from '../../../src/eventhub/api/api-fixtures';
import { AuthBuilder } from '../../../src/eventhub/api/builders/auth-builder';
import { apiTestData } from '../../../src/eventhub/api/data/api-test-data';

test.describe('Auth API @api_auth', () => {

  test('registers a new user successfully', async ({ api: { authApi } }) => {
    const newUserData = apiTestData.auth.generateNewUser();

    const payload = new AuthBuilder()
      .with_email(newUserData.email)
      .with_password(newUserData.password)
      .build();

    const response = await authApi.register_user(payload);

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(typeof response.data.token).toBe('string');
    expect(response.data.token!.length).toBeGreaterThan(0);
    expect(response.data.user?.email).toBe(newUserData.email);
  });

  test('logs in with valid credentials', async ({ api: { authApi } }) => {
    const validUser = apiTestData.auth.credentials;

    const payload = new AuthBuilder()
      .with_email(validUser.email)
      .with_password(validUser.password)
      .build();

    const response = await authApi.login_user(payload);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(typeof response.data.token).toBe('string');
    expect(response.data.token!.length).toBeGreaterThan(0);
    expect(response.data.user?.email).toBe(validUser.email);
  });

  test('returns user identity on GET /auth/me for valid token', async ({ api: { client, authApi } }) => {
    const validUser = apiTestData.auth.credentials;
    const loginPayload = new AuthBuilder()
      .with_email(validUser.email)
      .with_password(validUser.password)
      .build();

    const loginResponse = await authApi.login_user(loginPayload);
    expect(loginResponse.status).toBe(200);
    const token = loginResponse.data.token!;

    client.set_auth_token(token);

    const meResponse = await authApi.get_me();

    expect(meResponse.status).toBe(200);
    expect(meResponse.data.success).toBe(true);
    expect(meResponse.data.user?.email).toBe(validUser.email);
    expect(typeof meResponse.data.user?.userId).toBe('number');
  });

  test('rejects login with wrong password', async ({ api: { authApi } }) => {
    const email = apiTestData.auth.credentials.email;
    const wrongPassword = apiTestData.auth.wrongPassword;

    const payload = new AuthBuilder()
      .with_email(email)
      .with_password(wrongPassword)
      .build();

    const response = await authApi.login_user(payload);

    expect([400, 401]).toContain(response.status);
    expect(response.data.success).toBe(false);
    expect(response.data.error).toBeDefined();
  });

  test('rejects registration with password shorter than 6 characters', async ({ api: { authApi } }) => {
    const shortUserData = apiTestData.auth.shortPasswordUser;

    const payload = new AuthBuilder()
      .with_email(shortUserData.email)
      .with_password(shortUserData.password)
      .build();

    const response = await authApi.register_user(payload);

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
    expect(response.data.details).toBeDefined();
    const passwordError = response.data.details?.some(
      (detail) => detail.field === 'password'
    );
    expect(passwordError).toBe(true);
  });

  test('rejects GET /auth/me when request lacks Authorization header', async ({ api: { client, authApi } }) => {
    client.set_auth_token(null);

    const response = await authApi.get_me();

    expect(response.status).toBe(401);
    expect(response.data.success).toBe(false);
  });

  test('rejects registration with invalid email format', async ({ api: { authApi } }) => {
    const user = apiTestData.auth.invalidEmailUser;
    const payload = new AuthBuilder().with_email(user.email).with_password(user.password).build();

    const response = await authApi.register_user(payload);

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
    expect(response.data.error).toBeTruthy();
    expect(response.data.details?.some((d) => d.field === 'email')).toBe(true);
  });

  test('rejects duplicate email registration', async ({ api: { authApi } }) => {
    const user = apiTestData.auth.generateNewUser('dup');
    const payload = new AuthBuilder().with_email(user.email).with_password(user.password).build();

    const first = await authApi.register_user(payload);
    expect(first.status).toBe(201);

    const second = await authApi.register_user(payload);

    expect(second.status).toBe(400);
    expect(second.data.success).toBe(false);
    expect(second.data.error).toMatch(/already registered/i);
  });

  test('rejects registration with missing required fields', async ({ api: { authApi } }) => {
    const payload = new AuthBuilder().with_data(apiTestData.auth.missingFieldsUser).build();

    const response = await authApi.register_user(payload);

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
    const fields = (response.data.details ?? []).map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['email', 'password']));
  });

  test('accepts registration with minimum password length', async ({ api: { authApi } }) => {
    const user = apiTestData.auth.boundary6CharPasswordUser();
    const payload = new AuthBuilder().with_email(user.email).with_password(user.password).build();

    const response = await authApi.register_user(payload);

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.token!.length).toBeGreaterThan(0);
    expect(response.data.user?.id).toEqual(expect.any(Number));
    expect(response.data.user?.email).toBe(user.email);
  });

  test('rejects login with non-existent email', async ({ api: { authApi } }) => {
    const user = apiTestData.auth.unregisteredUser;
    const payload = new AuthBuilder().with_email(user.email).with_password(user.password).build();

    const response = await authApi.login_user(payload);

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
    expect(response.data.error).toMatch(/invalid email or password/i);
  });

  test('rejects login with invalid email format', async ({ api: { authApi } }) => {
    const user = apiTestData.auth.invalidEmailUser;
    const payload = new AuthBuilder().with_email(user.email).with_password(user.password).build();

    const response = await authApi.login_user(payload);

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
    expect(response.data.error).toMatch(/validation/i);
  });

  test('rejects login with missing email and password', async ({ api: { authApi } }) => {
    const payload = new AuthBuilder().with_data(apiTestData.auth.missingFieldsUser).build();

    const response = await authApi.login_user(payload);

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
    expect(response.data.details?.length).toBeGreaterThan(0);
  });

  test('login response user.id is an integer', async ({ api: { authApi } }) => {
    const creds = apiTestData.auth.credentials;
    const payload = new AuthBuilder().with_email(creds.email).with_password(creds.password).build();

    const response = await authApi.login_user(payload);

    expect(response.status).toBe(200);
    expect(Number.isInteger(response.data.user?.id)).toBe(true);
  });

  test('GET /auth/me returns an integer userId and non-empty email', async ({ authedApi: { authApi } }) => {
    const response = await authApi.get_me();

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(Number.isInteger(response.data.user?.userId)).toBe(true);
    expect(response.data.user?.email).toBeTruthy();
  });

  test('rejects GET /auth/me with an invalid token format', async ({ api: { client, authApi } }) => {
    client.set_auth_token(apiTestData.auth.notAToken);

    const response = await authApi.get_me();

    expect(response.status).toBe(401);
    expect(response.data.success).toBe(false);
    expect(response.data.error).toBeTruthy();
  });

  test('rejects GET /auth/me with a malformed or expired token', async ({ api: { client, authApi } }) => {
    client.set_auth_token(apiTestData.auth.malformedJwt);

    const response = await authApi.get_me();

    expect(response.status).toBe(401);
    expect(response.data.success).toBe(false);
    expect(response.data.error).toBeTruthy();
  });
});
