import { expect, test } from '../../../src/eventhub/hybrid/hybrid-fixtures';
import { AuthBuilder } from '../../../src/eventhub/api/builders/auth-builder';
import { apiTestData } from '../../../src/eventhub/api/data/api-test-data';

test.describe('Hybrid registration and login', { tag: '@hybrid_auth' }, () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('user registered through the API can log in through the UI', async ({ api: { authApi }, app, page }) => {
    const user = apiTestData.auth.generateNewUser('hybrid');
    const payload = new AuthBuilder().with_email(user.email).with_password(user.password).with_name(user.name).build();

    const registerRes = await authApi.register_user(payload);
    expect(registerRes.status).toBe(201);
    expect(registerRes.data.success).toBe(true);

    await app.loginPage.goto();
    await app.loginPage.login(user.email, user.password);

    await expect(page).toHaveURL('/');
    await expect(app.homePage.heading).toHaveText(/Discover & Book\s*Amazing Events/);
    await expect(app.homePage.nav.userEmail).toHaveText(user.email);
  });
});
