import { test as uiTest, expect } from '../ui/ui-fixtures';
import { USER } from '../config';
import { ApiClient } from '../api/api-client';
import { ApiServices, buildApiServices } from '../api/api-fixtures';
import { AuthBuilder } from '../api/builders/auth-builder';
import { EventBuilder } from '../api/builders/event-builder';
import { apiTestData } from '../api/data/api-test-data';
import { EventItem } from '../api/types';

type HybridFixtures = {
  /** Unauthenticated API services, for registering/logging in users from the API side. */
  api: ApiServices;
  /** API services logged in as USER (the same account the UI session uses). */
  authedApi: ApiServices;
  /** Unique event created through the API (201 asserted); its bookings and the event are removed after the test. */
  apiEvent: EventItem;
};

/**
 * Fixtures for hybrid specs that drive the UI (`app`, `page`) and the API in the same test.
 * Extends the UI `test`, so every test is also logged in to the UI as USER by default.
 */
export const test = uiTest.extend<HybridFixtures>({
  api: async ({}, use) => {
    const client = new ApiClient();
    await client.init();
    await use(buildApiServices(client));
    await client.dispose();
  },

  authedApi: async ({}, use) => {
    const client = new ApiClient();
    await client.init();
    const services = buildApiServices(client);
    const payload = new AuthBuilder().with_email(USER.email).with_password(USER.password).build();
    const res = await services.authApi.login_user(payload);
    expect(res.status, 'API login').toBe(200);
    expect(res.data.token, 'API login token').toBeTruthy();
    client.set_auth_token(res.data.token!);
    await use(services);
    await client.dispose();
  },

  apiEvent: async ({ authedApi: { eventsApi, bookingsApi } }, use) => {
    const data = apiTestData.events.generateUniqueEvent('Hybrid Event');
    const payload = new EventBuilder().with_data(data).build();
    const res = await eventsApi.create_event(payload);
    expect(res.status, 'API create event').toBe(201);
    const event = res.data.data;
    await use(event);

    // Cleanup: cancel any remaining bookings, then delete the event.
    const bookings = await bookingsApi.get_bookings({ eventId: event.id });
    for (const booking of bookings.data.data ?? []) await bookingsApi.cancel_booking(booking.id);
    await eventsApi.delete_event(event.id);
  },
});

export { expect };
