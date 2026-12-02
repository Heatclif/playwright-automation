import { test, expect } from '../../../src/eventhub/api/api-fixtures';
import { EventBuilder } from '../../../src/eventhub/api/builders/event-builder';
import { BookingBuilder, BookingFilterBuilder } from '../../../src/eventhub/api/builders/booking-builder';
import { apiTestData, futureDate } from '../../../src/eventhub/api/data/api-test-data';
import type { EventsApi } from '../../../src/eventhub/api/events-api';
import type { CreateBookingInput, CreateEventInput } from '../../../src/eventhub/api/types';

test.describe('Bookings API @api_bookings', () => {
  test('creates a booking successfully and calculates correct total price', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const eventData = apiTestData.events.generateUniqueEvent('Booking Target Event');
    const eventPayload = new EventBuilder()
      .with_title(eventData.title)
      .with_category(eventData.category)
      .with_venue(eventData.venue)
      .with_city(eventData.city)
      .with_event_date(eventData.eventDate)
      .with_price(eventData.price)
      .with_total_seats(eventData.totalSeats)
      .build();

    const eventRes = await eventsApi.create_event(eventPayload);
    expect(eventRes.status).toBe(201);
    const eventId = eventRes.data.data.id;
    const ticketPrice = eventRes.data.data.price;

    const bookingValues = apiTestData.bookings.validBooking;
    const bookingPayload = new BookingBuilder()
      .with_event_id(eventId)
      .with_customer_name(bookingValues.customerName)
      .with_customer_email(bookingValues.customerEmail)
      .with_customer_phone(bookingValues.customerPhone)
      .with_quantity(bookingValues.quantity)
      .build();

    const bookingRes = await bookingsApi.create_booking(bookingPayload);

    expect(bookingRes.status).toBe(201);
    expect(bookingRes.data.success).toBe(true);
    expect(bookingRes.data.data.status).toBe('confirmed');
    expect(bookingRes.data.data.bookingRef).toMatch(/^[A-Z]-[A-Z0-9]{6}$/);
    expect(Number(bookingRes.data.data.totalPrice)).toBe(Number(ticketPrice) * bookingValues.quantity);
  });

  test('decrements available seats atomically after booking', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const totalSeats = 25;
    const eventPayload = new EventBuilder()
      .with_title(`Seat Test Event ${Date.now()}`)
      .with_category('Workshop')
      .with_venue('Room 101')
      .with_city('Bangalore')
      .with_event_date(futureDate(7))
      .with_price(500)
      .with_total_seats(totalSeats)
      .build();

    const eventRes = await eventsApi.create_event(eventPayload);
    const eventId = eventRes.data.data.id;
    expect(eventRes.data.data.availableSeats).toBe(totalSeats);

    const bookedQty = 3;
    const bookingValues = apiTestData.bookings.validBooking;
    const bookingPayload = new BookingBuilder()
      .with_event_id(eventId)
      .with_customer_name(bookingValues.customerName)
      .with_customer_email(bookingValues.customerEmail)
      .with_customer_phone(bookingValues.customerPhone)
      .with_quantity(bookedQty)
      .build();

    const bookRes = await bookingsApi.create_booking(bookingPayload);
    expect(bookRes.status).toBe(201);

    const updatedEventRes = await eventsApi.get_event_by_id(eventId);
    expect(updatedEventRes.status).toBe(200);
    expect(updatedEventRes.data.data.availableSeats).toBe(totalSeats - bookedQty);
  });

  test('retrieves a booking by reference code (GET /bookings/ref/:ref)', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const eventData = apiTestData.events.generateUniqueEvent('Ref Lookup Event');
    const eventRes = await eventsApi.create_event(
      new EventBuilder().with_data(eventData).build()
    );
    const eventId = eventRes.data.data.id;

    const bookingValues = apiTestData.bookings.singleTicketBooking;
    const bookingPayload = new BookingBuilder()
      .with_event_id(eventId)
      .with_customer_name(bookingValues.customerName)
      .with_customer_email(bookingValues.customerEmail)
      .with_customer_phone(bookingValues.customerPhone)
      .with_quantity(bookingValues.quantity)
      .build();

    const bookRes = await bookingsApi.create_booking(bookingPayload);
    expect(bookRes.status).toBe(201);
    const refCode = bookRes.data.data.bookingRef;

    const refRes = await bookingsApi.get_booking_by_ref(refCode);

    expect(refRes.status).toBe(200);
    expect(refRes.data.success).toBe(true);
    expect(refRes.data.data.bookingRef).toBe(refCode);
    expect(refRes.data.data.customerName).toBe(bookingValues.customerName);
  });

  test('returns paginated list of bookings with status filter', async ({ authedApi: { bookingsApi } }) => {
    const filterValues = apiTestData.bookings.filterData;
    const queryParams = new BookingFilterBuilder()
      .with_status(filterValues.status)
      .with_limit(filterValues.limit)
      .with_page(filterValues.page)
      .build();

    const response = await bookingsApi.get_bookings(queryParams);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(Array.isArray(response.data.data)).toBe(true);

    for (const booking of response.data.data) {
      expect(booking.status).toBe(filterValues.status);
    }
  });

  test('cancels booking and atomically restores available seats', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const totalSeats = 10;
    const eventData = apiTestData.events.generateUniqueEvent('Cancel Restore Event');
    const eventRes = await eventsApi.create_event(
      new EventBuilder().with_data(eventData).with_total_seats(totalSeats).build()
    );
    const eventId = eventRes.data.data.id;

    const qty = 2;
    const bookingValues = apiTestData.bookings.validBooking;
    const bookingPayload = new BookingBuilder()
      .with_event_id(eventId)
      .with_customer_name(bookingValues.customerName)
      .with_customer_email(bookingValues.customerEmail)
      .with_customer_phone(bookingValues.customerPhone)
      .with_quantity(qty)
      .build();

    const bookRes = await bookingsApi.create_booking(bookingPayload);
    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.data.data.id;

    const cancelRes = await bookingsApi.cancel_booking(bookingId);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.data.success).toBe(true);

    const verifyEvent = await eventsApi.get_event_by_id(eventId);
    expect(verifyEvent.status).toBe(200);
    expect(verifyEvent.data.data.availableSeats).toBe(totalSeats);
  });

  test('rejects booking when quantity exceeds maximum allowed (10)', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const eventData = apiTestData.events.generateUniqueEvent('Max Seat Event');
    const eventRes = await eventsApi.create_event(
      new EventBuilder().with_data(eventData).with_total_seats(100).build()
    );
    const eventId = eventRes.data.data.id;

    const invalidBooking = apiTestData.bookings.exceedsMaxQuantityBooking;
    const payload = new BookingBuilder()
      .with_event_id(eventId)
      .with_customer_name(invalidBooking.customerName)
      .with_customer_email(invalidBooking.customerEmail)
      .with_customer_phone(invalidBooking.customerPhone)
      .with_quantity(invalidBooking.quantity)
      .build();

    const response = await bookingsApi.create_booking(payload);

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
  });

  const bookingData = apiTestData.bookings;

  const createEvent = async (eventsApi: EventsApi, overrides: Partial<CreateEventInput> = {}) => {
    const payload = new EventBuilder()
      .with_data(apiTestData.events.generateUniqueEvent('Bookings Spec'))
      .with_data(overrides)
      .build();
    const res = await eventsApi.create_event(payload);
    expect(res.status).toBe(201);
    return res.data.data;
  };

  const bookingPayload = (eventId: number, values: Omit<CreateBookingInput, 'eventId'>) =>
    new BookingBuilder().with_data({ ...values, eventId }).build();

  test('retrieves bookings with default pagination', async ({ authedApi: { bookingsApi } }) => {
    const response = await bookingsApi.get_bookings();

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(Array.isArray(response.data.data)).toBe(true);
    expect(response.data.pagination!.total).toBeGreaterThanOrEqual(0);
    expect(response.data.pagination!.limit).toBe(10);
  });

  test('filters bookings by eventId', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const event = await createEvent(eventsApi);
    const bookRes = await bookingsApi.create_booking(bookingPayload(event.id, bookingData.singleTicketBooking));
    expect(bookRes.status).toBe(201);

    const response = await bookingsApi.get_bookings(new BookingFilterBuilder().with_event_id(event.id).build());

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.data.length).toBeGreaterThan(0);
    for (const booking of response.data.data) {
      expect(booking.eventId).toBe(event.id);
    }
  });

  test('filters bookings by status cancelled', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const event = await createEvent(eventsApi);
    const bookRes = await bookingsApi.create_booking(bookingPayload(event.id, bookingData.singleTicketBooking));
    expect(bookRes.status).toBe(201);
    expect((await bookingsApi.cancel_booking(bookRes.data.data.id)).status).toBe(200);

    const response = await bookingsApi.get_bookings(
      new BookingFilterBuilder().with_event_id(event.id).with_status('cancelled').build()
    );

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    for (const booking of response.data.data) {
      expect(booking.status).toBe('cancelled');
    }
  });

  test('supports booking pagination with custom page and limit', async ({ authedApi: { bookingsApi } }) => {
    const response = await bookingsApi.get_bookings(new BookingFilterBuilder().with_page(1).with_limit(3).build());

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.pagination!.page).toBe(1);
    expect(response.data.pagination!.limit).toBe(3);
    expect(response.data.data.length).toBeLessThanOrEqual(3);
  });

  test('returns an empty list when no bookings match the filters', async ({ authedApi: { bookingsApi } }) => {
    const response = await bookingsApi.get_bookings(
      new BookingFilterBuilder().with_event_id(apiTestData.events.nonExistentId).build()
    );

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.data).toEqual([]);
    expect(response.data.pagination!.total).toBe(0);
  });

  test('enforces a maximum of 100 bookings per page', async ({ authedApi: { bookingsApi } }) => {
    const response = await bookingsApi.get_bookings(new BookingFilterBuilder().with_limit(100).build());

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.data.length).toBeLessThanOrEqual(100);
  });

  test('handles an invalid status filter value', async ({ authedApi: { bookingsApi } }) => {
    const response = await bookingsApi.get_bookings(
      new BookingFilterBuilder().with_status(bookingData.invalidStatus).build()
    );

    expect([200, 400]).toContain(response.status);
    if (response.status === 200) {
      for (const booking of response.data.data) {
        expect(['confirmed', 'cancelled']).toContain(booking.status);
      }
    } else {
      expect(response.data.success).toBe(false);
    }
  });

  test('rejects booking with missing required fields', async ({ authedApi: { bookingsApi } }) => {
    const response = await bookingsApi.create_booking(new BookingBuilder().build());

    expect(response.status).toBe(400);
    expect(response.data.success).toBe(false);
    const fields = ((response.data as any).details ?? []).map((d: { field: string }) => d.field);
    expect(fields).toEqual(
      expect.arrayContaining(['eventId', 'customerName', 'customerEmail', 'customerPhone', 'quantity'])
    );
  });

  const invalidBookings: Array<[string, Omit<CreateBookingInput, 'eventId'>, string]> = [
    ['quantity below 1', bookingData.negativeQuantityBooking, 'quantity'],
    ['quantity of 0', bookingData.zeroQuantityBooking, 'quantity'],
    ['an invalid customerEmail', bookingData.invalidEmailBooking, 'customerEmail'],
    ['a customerName shorter than 2 characters', bookingData.shortNameBooking, 'customerName'],
    ['a customerPhone shorter than 10 characters', bookingData.shortPhoneBooking, 'customerPhone'],
  ];

  for (const [title, values, field] of invalidBookings) {
    test(`rejects booking with ${title}`, async ({ authedApi: { eventsApi, bookingsApi } }) => {
      const event = await createEvent(eventsApi);

      const response = await bookingsApi.create_booking(bookingPayload(event.id, values));

      expect(response.status).toBe(400);
      expect(response.data.success).toBe(false);
      const fields = ((response.data as any).details ?? []).map((d: { field: string }) => d.field);
      expect(fields).toContain(field);
    });
  }

  test('rejects booking for a non-existent event', async ({ authedApi: { bookingsApi } }) => {
    const response = await bookingsApi.create_booking(
      bookingPayload(apiTestData.events.nonExistentId, bookingData.singleTicketBooking)
    );

    expect(response.status).toBe(404);
    expect(response.data.success).toBe(false);
    expect(response.data.error).toMatch(/not found/i);
  });

  test('accepts booking with the minimum customerName length (2 chars)', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const event = await createEvent(eventsApi);

    const response = await bookingsApi.create_booking(bookingPayload(event.id, bookingData.minNameBooking));

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.data.customerName).toBe(bookingData.minNameBooking.customerName);
  });

  test('accepts booking with the minimum customerPhone length (10 chars)', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const event = await createEvent(eventsApi);

    const response = await bookingsApi.create_booking(bookingPayload(event.id, bookingData.minPhoneBooking));

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.data.customerPhone).toBe(bookingData.minPhoneBooking.customerPhone);
  });

  test('accepts booking with the maximum quantity (10)', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const event = await createEvent(eventsApi);

    const response = await bookingsApi.create_booking(bookingPayload(event.id, bookingData.maxAllowedBooking));

    expect(response.status).toBe(201);
    expect(response.data.success).toBe(true);
    expect(response.data.data.quantity).toBe(10);
  });

  test('retrieves a booking by ID including event details', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const event = await createEvent(eventsApi);
    const bookRes = await bookingsApi.create_booking(bookingPayload(event.id, bookingData.singleTicketBooking));
    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.data.data.id;

    const response = await bookingsApi.get_booking_by_id(bookingId);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.data.id).toBe(bookingId);
    expect(response.data.data.event?.id).toBe(event.id);
    expect(response.data.data.event?.title).toBe(event.title);
  });

  test('returns 404 for a non-existent booking reference', async ({ authedApi: { bookingsApi } }) => {
    const response = await bookingsApi.get_booking_by_ref(bookingData.nonExistentRef);

    expect(response.status).toBe(404);
    expect(response.data.success).toBe(false);
    expect(response.data.error).toMatch(/not found/i);
  });

  test('looks up booking references consistently regardless of case', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const event = await createEvent(eventsApi);
    const bookRes = await bookingsApi.create_booking(bookingPayload(event.id, bookingData.singleTicketBooking));
    const ref = bookRes.data.data.bookingRef;

    const upper = await bookingsApi.get_booking_by_ref(ref.toUpperCase());
    const lower = await bookingsApi.get_booking_by_ref(ref.toLowerCase());

    expect([200, 404]).toContain(upper.status);
    expect([200, 404]).toContain(lower.status);
    expect(upper.status).toBe(200);
    if (lower.status === 200) {
      expect(lower.data.data.bookingRef).toBe(ref);
    }
  });

  test('cancels a booking successfully', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const event = await createEvent(eventsApi);
    const bookRes = await bookingsApi.create_booking(bookingPayload(event.id, bookingData.singleTicketBooking));
    expect(bookRes.status).toBe(201);

    const response = await bookingsApi.cancel_booking(bookRes.data.data.id);

    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
    expect(response.data.message).toMatch(/cancel/i);
  });

  test('returns 404 when cancelling a non-existent booking', async ({ authedApi: { bookingsApi } }) => {
    const response = await bookingsApi.cancel_booking(apiTestData.events.nonExistentId);

    expect(response.status).toBe(404);
    expect(response.data.success).toBe(false);
    expect(response.data.error).toMatch(/not found/i);
  });

  test('cannot cancel an already cancelled booking', async ({ authedApi: { eventsApi, bookingsApi } }) => {
    const event = await createEvent(eventsApi);
    const bookRes = await bookingsApi.create_booking(bookingPayload(event.id, bookingData.singleTicketBooking));
    const bookingId = bookRes.data.data.id;
    expect((await bookingsApi.cancel_booking(bookingId)).status).toBe(200);

    const response = await bookingsApi.cancel_booking(bookingId);

    expect([400, 404]).toContain(response.status);
    expect(response.data.success).toBe(false);
    expect(response.data.error).toMatch(/not found|already cancelled/i);
  });
});
