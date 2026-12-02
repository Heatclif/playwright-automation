import { expect, test } from '../../../src/eventhub/hybrid/hybrid-fixtures';
import { CUSTOMER } from '../../../src/eventhub/ui/test-data';

test.describe('Hybrid event booking', { tag: '@hybrid_booking' }, () => {
  test('event created via API can be found and booked in the UI', async ({ app, apiEvent }) => {
    const { eventsPage, eventDetailsPage } = app;
    const tickets = 2;

    await eventsPage.goto();
    await eventsPage.search(apiEvent.title);
    await expect(eventsPage.eventCard(apiEvent.title)).toBeVisible();
    await eventsPage.bookEvent(apiEvent.title);
    await eventDetailsPage.book(CUSTOMER, tickets);

    await expect(eventDetailsPage.bookingRef).toBeVisible();
    await expect(eventDetailsPage.bookingRef).toHaveText(/^[A-Z]-[A-Z0-9]{6}$/);
    const total = (Number(apiEvent.price) * tickets).toLocaleString('en-US');
    await expect(eventDetailsPage.confirmationValue('Total')).toHaveText(`$${total}`);
  });

  test('UI booking reduces available seats reported by the API', async ({ app, authedApi: { eventsApi }, apiEvent }) => {
    const { eventsPage, eventDetailsPage } = app;
    const tickets = 3;

    await eventsPage.goto();
    await eventsPage.search(apiEvent.title);
    await eventsPage.bookEvent(apiEvent.title);
    await eventDetailsPage.book(CUSTOMER, tickets);
    await expect(eventDetailsPage.bookingRef).toBeVisible();

    const res = await eventsApi.get_event_by_id(apiEvent.id);
    expect(res.status).toBe(200);
    expect(res.data.data.availableSeats).toBe(apiEvent.totalSeats - tickets);
  });

  test('booking cancelled in the UI restores seats and removes the booking in the API', async ({
    app,
    authedApi: { eventsApi, bookingsApi },
    apiEvent,
  }) => {
    const { eventsPage, eventDetailsPage, myBookingsPage } = app;
    const tickets = 2;

    await eventsPage.goto();
    await eventsPage.search(apiEvent.title);
    await eventsPage.bookEvent(apiEvent.title);
    await eventDetailsPage.book(CUSTOMER, tickets);
    const bookingRef = await eventDetailsPage.bookingRef.innerText();
    const booked = await bookingsApi.get_booking_by_ref(bookingRef);
    expect(booked.status).toBe(200);
    const bookingId = booked.data.data.id;

    await eventDetailsPage.nav.goTo('My Bookings');
    await myBookingsPage.cancelBooking(bookingRef);
    await expect(myBookingsPage.message('Booking cancelled successfully')).toBeVisible();

    const afterCancel = await bookingsApi.get_booking_by_id(bookingId);
    // The API deletes a cancelled booking (see api-layer-conventions.md), so it is no longer retrievable.
    expect(afterCancel.status).toBe(404);
    const event = await eventsApi.get_event_by_id(apiEvent.id);
    expect(event.data.data.availableSeats).toBe(apiEvent.totalSeats);
  });
});
