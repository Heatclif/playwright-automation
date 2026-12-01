import { test, expect } from '../../../src/eventhub/api/api-fixtures';
import { EventBuilder, EventFilterBuilder } from '../../../src/eventhub/api/builders/event-builder';
import { apiTestData } from '../../../src/eventhub/api/data/api-test-data';
import { BookingBuilder } from '../../../src/eventhub/api/builders/booking-builder';
import type { EventsApi } from '../../../src/eventhub/api/events-api';
import type { CreateEventInput } from '../../../src/eventhub/api/types';
test.describe('Events API @api_events', () => {
  test('creates a new event successfully with full details', async ({ authedApi: { eventsApi } }) => {
    const eventData = apiTestData.events.generateUniqueEvent('API Tech Summit');

    const payload = new EventBuilder()
      .with_title(eventData.title)
      .with_description(eventData.description)
      .with_category(eventData.category)
      .with_venue(eventData.venue)
      .with_city(eventData.city)
      .with_event_date(eventData.eventDate)
      .with_price(eventData.price)
      .with_total_seats(eventData.totalSeats)
      .with_image_url(eventData.imageUrl)
      .build();

    const response = await eventsApi.create_event(payload);

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.data.title).toBe(eventData.title);
    expect(response.data.data.city).toBe(eventData.city);
    expect(response.data.data.totalSeats).toBe(eventData.totalSeats);
    expect(response.data.data.availableSeats).toBe(eventData.totalSeats);
  });

  test('returns a paginated list of events filtered by city', async ({ authedApi: { eventsApi } }) => {
    const filterData = apiTestData.events.filterData;

    const queryParams = new EventFilterBuilder()
      .with_city(filterData.city)
      .with_limit(filterData.limit)
      .with_page(filterData.page)
      .build();

    const response = await eventsApi.get_events(queryParams);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(Array.isArray(response.data.data)).toBe(true);
    expect(response.data.pagination).toBeDefined();

    for (const event of response.data.data) {
      expect(event.city.toLowerCase()).toBe(filterData.city.toLowerCase());
    }
  });

  test('retrieves an event by its numeric ID', async ({ authedApi: { eventsApi } }) => {
    const eventData = apiTestData.events.workshopEvent;
    const createPayload = new EventBuilder()
      .with_title(`${eventData.title} ${Date.now()}`)
      .with_description(eventData.description)
      .with_category(eventData.category)
      .with_venue(eventData.venue)
      .with_city(eventData.city)
      .with_event_date(eventData.eventDate)
      .with_price(eventData.price)
      .with_total_seats(eventData.totalSeats)
      .build();

    const createRes = await eventsApi.create_event(createPayload);
    expect(createRes.status).toBe(201);
    const createdEventId = createRes.data.data.id;

    const getRes = await eventsApi.get_event_by_id(createdEventId);

    expect(getRes.status).toBe(200);
    expect(getRes.data.success).toBe(true);
    expect(getRes.data.data.id).toBe(createdEventId);
    expect(getRes.data.data.venue).toBe(eventData.venue);
  });

  test('updates an existing event price and title', async ({ authedApi: { eventsApi } }) => {
    const eventData = apiTestData.events.generateUniqueEvent('Pre-Update Event');
    const createPayload = new EventBuilder()
      .with_title(eventData.title)
      .with_category(eventData.category)
      .with_venue(eventData.venue)
      .with_city(eventData.city)
      .with_event_date(eventData.eventDate)
      .with_price(eventData.price)
      .with_total_seats(eventData.totalSeats)
      .build();

    const createRes = await eventsApi.create_event(createPayload);
    expect(createRes.status).toBe(201);
    const eventId = createRes.data.data.id;

    const updateValues = apiTestData.events.updateEventData;
    const updatePayload = new EventBuilder()
      .with_title(updateValues.title)
      .with_price(updateValues.price)
      .with_total_seats(updateValues.totalSeats)
      .with_category(eventData.category)
      .with_venue(eventData.venue)
      .with_city(eventData.city)
      .with_event_date(eventData.eventDate)
      .build();

    const updateRes = await eventsApi.update_event(eventId, updatePayload);

    expect(updateRes.status).toBe(200);
    expect(updateRes.data.success).toBe(true);
    expect(updateRes.data.data.title).toBe(updateValues.title);
    expect(updateRes.data.data.price).toBe(updateValues.price.toString());
  });

  test('deletes an event successfully and returns 404 on subsequent lookup', async ({ authedApi: { eventsApi } }) => {
    const eventData = apiTestData.events.generateUniqueEvent('Event to Delete');
    const createPayload = new EventBuilder()
      .with_title(eventData.title)
      .with_category(eventData.category)
      .with_venue(eventData.venue)
      .with_city(eventData.city)
      .with_event_date(eventData.eventDate)
      .with_price(eventData.price)
      .with_total_seats(eventData.totalSeats)
      .build();

    const createRes = await eventsApi.create_event(createPayload);
    expect(createRes.status).toBe(201);
    const eventId = createRes.data.data.id;

    const deleteRes = await eventsApi.delete_event(eventId);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.data.success).toBe(true);

    const lookupRes = await eventsApi.get_event_by_id(eventId);
    expect(lookupRes.status).toBe(404);
    expect(lookupRes.data.success).toBe(false);
  });

  test('rejects creating an event when required title is missing', async ({ authedApi: { eventsApi } }) => {
    const invalidData = apiTestData.events.invalidEventMissingTitle;

    const payload = new EventBuilder()
      .with_description(invalidData.description)
      .with_category(invalidData.category)
      .with_venue(invalidData.venue)
      .with_city(invalidData.city)
      .with_event_date(invalidData.eventDate)
      .with_price(invalidData.price)
      .with_total_seats(invalidData.totalSeats)
      .without_field('title')
      .build();

    const response = await eventsApi.create_event(payload);

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
  });

  const createEvent = async (
    eventsApi: EventsApi,
    overrides: Partial<CreateEventInput> = {},
    prefix = 'Events Spec'
  ) => {
    const payload = new EventBuilder()
      .with_data(apiTestData.events.generateUniqueEvent(prefix))
      .with_data(overrides)
      .build();
    const res = await eventsApi.create_event(payload);
    expect(res.status).toBe(201);
    return res.data.data;
  };

  const eventData = apiTestData.events;

  test('retrieves events with default pagination', async ({ authedApi: { eventsApi } }) => {
    const response = await eventsApi.get_events();

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(Array.isArray(response.data.data)).toBe(true);
    expect(response.data.pagination.total).toBeGreaterThanOrEqual(0);
    expect(response.data.pagination.page).toBe(1);
    expect(response.data.pagination.limit).toBe(10);
  });

  test('filters events by category', async ({ authedApi: { eventsApi } }) => {
    const params = new EventFilterBuilder().with_category(eventData.filterData.category).build();

    const response = await eventsApi.get_events(params);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    for (const event of response.data.data) {
      expect(event.category).toBe(eventData.filterData.category);
    }
  });

  test('searches events by keyword', async ({ authedApi: { eventsApi } }) => {
    const created = await createEvent(eventsApi, {}, 'Searchable Zebra');
    const keyword = 'Searchable Zebra';
    const params = new EventFilterBuilder().with_search(keyword).build();

    const response = await eventsApi.get_events(params);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.data.map((e) => e.id)).toContain(created.id);
    for (const event of response.data.data) {
      const haystack = `${event.title} ${event.description ?? ''} ${event.venue}`.toLowerCase();
      expect(haystack).toContain(keyword.toLowerCase());
    }
  });

  test('supports pagination with custom page and limit', async ({ authedApi: { eventsApi } }) => {
    const params = new EventFilterBuilder().with_page(2).with_limit(3).build();

    const response = await eventsApi.get_events(params);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.pagination.page).toBe(2);
    expect(response.data.pagination.limit).toBe(3);
    expect(response.data.data.length).toBeLessThanOrEqual(3);
  });

  test('returns an empty list when no events match the filters', async ({ authedApi: { eventsApi } }) => {
    const params = new EventFilterBuilder().with_city(eventData.noMatchCity).build();

    const response = await eventsApi.get_events(params);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.data).toEqual([]);
    expect(response.data.pagination.total).toBe(0);
  });

  test('enforces a maximum of 100 items per page', async ({ authedApi: { eventsApi } }) => {
    const params = new EventFilterBuilder().with_limit(100).build();

    const response = await eventsApi.get_events(params);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.data.length).toBeLessThanOrEqual(100);
  });

  test('rejects or normalizes a page parameter below 1', async ({ authedApi: { eventsApi } }) => {
    const response = await eventsApi.get_events(new EventFilterBuilder().with_page(0).build());

    expect([200, 400]).toContain(response.status);
    if (response.status === 200) {
      expect(response.data.pagination.page).toBeGreaterThanOrEqual(1);
    } else {
      expect(response.data.success).toBe(false);
    }
  });

  test('handles a limit parameter above 100', async ({ authedApi: { eventsApi } }) => {
    const response = await eventsApi.get_events(new EventFilterBuilder().with_limit(500).build());

    expect([200, 400]).toContain(response.status);
  });

  test('rejects event creation with an invalid date format', async ({ authedApi: { eventsApi } }) => {
    const payload = new EventBuilder()
      .with_data(eventData.generateUniqueEvent('Bad Date'))
      .with_event_date(eventData.invalidDate)
      .build();

    const response = await eventsApi.create_event(payload);

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
    expect(JSON.stringify(response.data)).toMatch(/date/i);
  });

  test('rejects event creation with a negative price', async ({ authedApi: { eventsApi } }) => {
    const payload = new EventBuilder()
      .with_data(eventData.generateUniqueEvent('Bad Price'))
      .with_price(-10)
      .build();

    const response = await eventsApi.create_event(payload);

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
    expect(JSON.stringify(response.data)).toMatch(/price/i);
  });

  test('accepts event creation with a price of 0 (free event)', async ({ authedApi: { eventsApi } }) => {
    const payload = new EventBuilder()
      .with_data(eventData.generateUniqueEvent('Free Event'))
      .with_price(0)
      .build();

    const response = await eventsApi.create_event(payload);

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(Number(response.data.data.price)).toBe(0);
  });

  for (const badSeats of [0, -5]) {
    test(`rejects event creation with total seats ${badSeats}`, async ({ authedApi: { eventsApi } }) => {
      const payload = new EventBuilder()
        .with_data(eventData.generateUniqueEvent('Bad Seats'))
        .with_total_seats(badSeats)
        .build();

      const response = await eventsApi.create_event(payload);

      expect(response.status).toBe(400);
      expect(response.data.success).toBe(false);
      expect(JSON.stringify(response.data)).toMatch(/total ?seats/i);
    });
  }

  test('accepts event creation with imageUrl omitted', async ({ authedApi: { eventsApi } }) => {
    const payload = new EventBuilder()
      .with_data(eventData.generateUniqueEvent('No Image'))
      .without_field('imageUrl')
      .build();

    const response = await eventsApi.create_event(payload);

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.data.imageUrl ?? null).toBeNull();
  });

  test('accepts event creation with a valid imageUrl', async ({ authedApi: { eventsApi } }) => {
    const payload = new EventBuilder()
      .with_data(eventData.generateUniqueEvent('With Image'))
      .with_image_url(eventData.imageUrl)
      .build();

    const response = await eventsApi.create_event(payload);

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.data.imageUrl).toBe(eventData.imageUrl);
  });

  test('returns the current availableSeats count for an event', async ({ authedApi: { eventsApi } }) => {
    const created = await createEvent(eventsApi);

    const response = await eventsApi.get_event_by_id(created.id);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(Number.isInteger(response.data.data.availableSeats)).toBe(true);
    expect(response.data.data.availableSeats).toBeLessThanOrEqual(response.data.data.totalSeats);
  });

  test('updates an event with all fields and reflects every change', async ({ authedApi: { eventsApi } }) => {
    const created = await createEvent(eventsApi);
    const update = new EventBuilder()
      .with_data(eventData.generateUniqueEvent('Fully Updated'))
      .with_category('Workshop')
      .with_city('Chennai')
      .with_venue('Updated Venue')
      .with_price(777)
      .with_total_seats(60)
      .build();

    const response = await eventsApi.update_event(created.id, update);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.data.id).toBe(created.id);
    expect(response.data.data.title).toBe(update.title);
    expect(response.data.data.category).toBe('Workshop');
    expect(response.data.data.city).toBe('Chennai');
    expect(response.data.data.venue).toBe('Updated Venue');
    expect(Number(response.data.data.price)).toBe(777);
    expect(response.data.data.totalSeats).toBe(60);
  });

  test('returns 404 when deleting a non-existent event', async ({ authedApi: { eventsApi } }) => {
    const response = await eventsApi.delete_event(eventData.nonExistentId);

    expect(response.status).toBe(404);
    expect(response.data.success).toBe(false);
  });

  test('deleting an event also removes its bookings', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const created = await createEvent(eventsApi);
    const booking = apiTestData.bookings.singleTicketBooking;
    const bookingPayload = new BookingBuilder().with_data({ ...booking, eventId: created.id }).build();
    const bookRes = await bookingsApi.create_booking(bookingPayload);
    expect(bookRes.status).toBe(201);

    const deleteRes = await eventsApi.delete_event(created.id);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.data.success).toBe(true);

    expect((await eventsApi.get_event_by_id(created.id)).status).toBe(404);
    const bookingRes = await bookingsApi.get_booking_by_id(bookRes.data.data.id);
    expect(bookingRes.status).toBe(404);
    const list = await bookingsApi.get_bookings({ eventId: created.id });
    expect(list.data.data).toEqual([]);
  });
});
