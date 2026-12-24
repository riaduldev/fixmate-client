# FixMate Real-Time Notifications — Implementation Plan

## Goal
Add notifications stored on existing `users` documents (no new collection), with REST APIs and Socket.IO real-time delivery, triggered by backend events.

## Constraints
- No new MongoDB collections; use `user.notifications` array.
- Keep existing users compatible (default `[]`).
- Reuse JWT middleware; Socket.IO auth via JWT.
- No client-supplied user IDs/ownership.
- Prevent duplicates via idempotency keys / conditional updates.
- Server timestamps.

## Server Changes

1. `src/utils/notification.js` (new): helper `createNotification(db, userId, {type,title,message,bookingId})` with dedupe key (`type + bookingId + userId`) and `$addToSet`/conditional push.
2. `src/modules/users/notification.controller.js` (new): `getNotifications`, `getUnreadCount`, `markRead`, `markAllRead`.
3. `src/modules/users/user.routes.js`: add routes:
   - `GET /notifications`
   - `GET /notifications/unread-count`
   - `PATCH /notifications/:id/read`
   - `PATCH /notifications/read-all`
   All with `verifyToken`.
4. Integrate Socket.IO in `index.js`: create HTTP server, attach io, auth middleware extracting JWT, join room `user:<id>`. Export `emitNotification(userId, payload)`.
5. Trigger notifications in controllers:
   - booking.controller: create booking → notify technician (new_booking_request); accept/reject/start/complete → notify customer.
   - payment.controller webhook: on verified payment success → notify customer + technician (payment_success) with dedupe by payment/session id.
   - review.controller: notify technician (new_review).
   - message.controller: notify other participant (new_message).

## Client Changes

1. `src/lib/notifications.ts`: fetch helpers + socket client connecting with JWT.
2. Navbar/dashboard layout: bell with unread badge, dropdown list, mark read/all, relative time, navigation.
3. Pages: `/dashboard/notifications` optional; reuse dropdown.
4. Update state via socket events.

## Validation
- tsc, lint, node --check.
- Manual tests all six events, access control, unread count, mark read, duplicates, realtime, refresh.

## Risks
- Socket.IO adds dependency; ensure CORS origin.
- Dedupe keys must be stable.
- Notification array growth; consider cap (e.g., keep last 100) optional.
