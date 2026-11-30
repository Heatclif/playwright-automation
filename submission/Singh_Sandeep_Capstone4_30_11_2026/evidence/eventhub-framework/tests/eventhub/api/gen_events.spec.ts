import { test, expect } from '../../../src/eventhub/api/api-fixtures';
import { EventFilterBuilder, EventBuilder } from '../../../src/eventhub/api/builders';
import { apiTestData } from '../../../src/eventhub/api/data/api-test-data';

test.describe('List all events', { tag: '@api' }, () => {
  test('GET--events-8: GET /events', async ({ authedApi: { eventsApi } }) => {
    const params = new EventFilterBuilder()
      .with_page(apiTestData.events.filterData.page)
      .with_limit(apiTestData.events.filterData.limit)
      .build();

    const response = await eventsApi.get_events(params);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(Array.isArray(response.data.data)).toBe(true);
    expect(response.data.pagination?.page).toBe(apiTestData.events.filterData.page);
  });
});

test.describe('Create a new event', { tag: '@api' }, () => {
  test('POST--events-9: POST /events', async ({ authedApi: { eventsApi } }) => {
    const payload = new EventBuilder()
      .with_data(apiTestData.events.generateUniqueEvent('GenCreateEvent'))
      .build();

    const response = await eventsApi.create_event(payload);
    const createdId = response.data.data?.id;

    try {
      expect(response.status).toBe(201);
      expect(response.data.success).toBe(true);
      expect(response.data.data.title).toBe(payload.title);
      expect(response.data.data.availableSeats).toBe(payload.totalSeats);
      expect(Number(response.data.data.price)).toBe(payload.price);
    } finally {
      if (createdId) {
        await eventsApi.delete_event(createdId);
      }
    }
  });
});

test.describe('Get a single event by ID', { tag: '@api' }, () => {
  test('GET--events--id--10: GET /events/{id}', async ({ authedApi: { eventsApi } }) => {
    const payload = new EventBuilder()
      .with_data(apiTestData.events.generateUniqueEvent('GenGetEventById'))
      .build();
    const createRes = await eventsApi.create_event(payload);
    expect(createRes.status).toBe(201);
    const eventId = createRes.data.data.id;

    try {
      const response = await eventsApi.get_event_by_id(eventId);

      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(response.data.data.id).toBe(eventId);
      expect(response.data.data.title).toBe(payload.title);
    } finally {
      await eventsApi.delete_event(eventId);
    }
  });
});

test.describe('Update an event', { tag: '@api' }, () => {
  test('PUT--events--id--11: PUT /events/{id}', async ({ authedApi: { eventsApi } }) => {
    const payload = new EventBuilder()
      .with_data(apiTestData.events.generateUniqueEvent('GenUpdateEvent'))
      .build();
    const createRes = await eventsApi.create_event(payload);
    expect(createRes.status).toBe(201);
    const eventId = createRes.data.data.id;

    try {
      const updatePayload = new EventBuilder()
        .with_data(payload)
        .with_data(apiTestData.events.updateEventData)
        .build();

      const response = await eventsApi.update_event(eventId, updatePayload);

      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(response.data.data.title).toBe(apiTestData.events.updateEventData.title);
      expect(Number(response.data.data.price)).toBe(apiTestData.events.updateEventData.price);
    } finally {
      await eventsApi.delete_event(eventId);
    }
  });
});

test.describe('Delete an event', { tag: '@api' }, () => {
  test('DELETE--events--id--12: DELETE /events/{id}', async ({ authedApi: { eventsApi } }) => {
    const payload = new EventBuilder()
      .with_data(apiTestData.events.generateUniqueEvent('GenDeleteEvent'))
      .build();
    const createRes = await eventsApi.create_event(payload);
    expect(createRes.status).toBe(201);
    const eventId = createRes.data.data.id;

    const response = await eventsApi.delete_event(eventId);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);

    const getAfter = await eventsApi.get_event_by_id(eventId);
    expect(getAfter.status).toBe(404);
  });
});
