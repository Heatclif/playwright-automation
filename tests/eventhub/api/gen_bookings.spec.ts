import { test, expect } from '../../../src/eventhub/api/api-fixtures';
import { BookingFilterBuilder, BookingBuilder, EventBuilder } from '../../../src/eventhub/api/builders';
import { apiTestData } from '../../../src/eventhub/api/data/api-test-data';

test.describe('List all bookings', { tag: '@api' }, () => {
  test('GET--bookings-3: GET /bookings', async ({ authedApi: { bookingsApi } }) => {
    const params = new BookingFilterBuilder()
      .with_page(apiTestData.bookings.filterData.page)
      .with_limit(apiTestData.bookings.filterData.limit)
      .build();

    const response = await bookingsApi.get_bookings(params);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(Array.isArray(response.data.data)).toBe(true);
    expect(response.data.pagination?.page).toBe(apiTestData.bookings.filterData.page);
  });
});

test.describe('Create a booking (buy tickets)', { tag: '@api' }, () => {
  test('POST--bookings-4: POST /bookings', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const eventPayload = new EventBuilder()
      .with_data(apiTestData.events.generateUniqueEvent('GenCreateBooking'))
      .build();
    const eventRes = await eventsApi.create_event(eventPayload);
    expect(eventRes.status).toBe(201);
    const eventId = eventRes.data.data.id;

    try {
      const bookingPayload = new BookingBuilder()
        .with_event_id(eventId)
        .with_data(apiTestData.bookings.validBooking)
        .build();

      const response = await bookingsApi.create_booking(bookingPayload);

      expect(response.status).toBe(201);
      expect(response.data.success).toBe(true);
      expect(response.data.data.eventId).toBe(eventId);
      expect(response.data.data.quantity).toBe(apiTestData.bookings.validBooking.quantity);
      expect(response.data.data.status).toBe('confirmed');
      expect(response.data.data.bookingRef).toMatch(/^[A-Z]-[A-Z0-9]{6}$/);
    } finally {
      await eventsApi.delete_event(eventId);
    }
  });
});

test.describe('Look up a booking by reference code', { tag: '@api' }, () => {
  test('GET--bookings-ref--ref--5: GET /bookings/ref/{ref}', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const eventPayload = new EventBuilder()
      .with_data(apiTestData.events.generateUniqueEvent('GenBookingRef'))
      .build();
    const eventRes = await eventsApi.create_event(eventPayload);
    expect(eventRes.status).toBe(201);
    const eventId = eventRes.data.data.id;

    try {
      const bookingPayload = new BookingBuilder()
        .with_event_id(eventId)
        .with_data(apiTestData.bookings.singleTicketBooking)
        .build();
      const createRes = await bookingsApi.create_booking(bookingPayload);
      expect(createRes.status).toBe(201);
      const bookingRef = createRes.data.data.bookingRef;

      const response = await bookingsApi.get_booking_by_ref(bookingRef);

      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(response.data.data.bookingRef).toBe(bookingRef);
      expect(response.data.data.eventId).toBe(eventId);
    } finally {
      await eventsApi.delete_event(eventId);
    }
  });
});

test.describe('Get a single booking by ID', { tag: '@api' }, () => {
  test('GET--bookings--id--6: GET /bookings/{id}', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const eventPayload = new EventBuilder()
      .with_data(apiTestData.events.generateUniqueEvent('GenBookingById'))
      .build();
    const eventRes = await eventsApi.create_event(eventPayload);
    expect(eventRes.status).toBe(201);
    const eventId = eventRes.data.data.id;

    try {
      const bookingPayload = new BookingBuilder()
        .with_event_id(eventId)
        .with_data(apiTestData.bookings.singleTicketBooking)
        .build();
      const createRes = await bookingsApi.create_booking(bookingPayload);
      expect(createRes.status).toBe(201);
      const bookingId = createRes.data.data.id;

      const response = await bookingsApi.get_booking_by_id(bookingId);

      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(response.data.data.id).toBe(bookingId);
      expect(response.data.data.eventId).toBe(eventId);
    } finally {
      await eventsApi.delete_event(eventId);
    }
  });
});

test.describe('Cancel a booking', { tag: '@api' }, () => {
  test('DELETE--bookings--id--7: DELETE /bookings/{id}', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const eventPayload = new EventBuilder()
      .with_data(apiTestData.events.generateUniqueEvent('GenCancelBooking'))
      .build();
    const eventRes = await eventsApi.create_event(eventPayload);
    expect(eventRes.status).toBe(201);
    const eventId = eventRes.data.data.id;

    try {
      const eventBefore = await eventsApi.get_event_by_id(eventId);
      const seatsBefore = eventBefore.data.data.availableSeats;

      const bookingPayload = new BookingBuilder()
        .with_event_id(eventId)
        .with_data(apiTestData.bookings.singleTicketBooking)
        .build();
      const createRes = await bookingsApi.create_booking(bookingPayload);
      expect(createRes.status).toBe(201);
      const bookingId = createRes.data.data.id;

      const response = await bookingsApi.cancel_booking(bookingId);

      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);

      const getAfter = await bookingsApi.get_booking_by_id(bookingId);
      if (getAfter.status === 200) {
        expect(getAfter.data.data.status).toBe('cancelled');
      } else {
        expect(getAfter.status).toBe(404);
      }

      const eventAfter = await eventsApi.get_event_by_id(eventId);
      expect(eventAfter.status).toBe(200);
      expect(eventAfter.data.data.availableSeats).toBe(seatsBefore);
    } finally {
      await eventsApi.delete_event(eventId);
    }
  });
});
