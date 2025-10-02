# Feature Implementation Instructions

## Overview

This document captures the implementation plan for the **Vehicle Management** and **Complaints & Refund Management** features within the existing MERN-based vehicle rental platform.

The current codebase provides:

- A Node/Express backend with MongoDB (via Mongoose) for user registration and CRUD operations (`backend/`).
- A React frontend built with Vite using JavaScript and JSX (`frontend/`).
- Existing user management flows (register, login, CRUD) that we should extend without breaking.

## Technology stack

This project will use the following technology choices (explicitly requested):

- Frontend: React (built with Vite) using JavaScript and JSX files (.js / .jsx) for components and pages.
   - Styling approach: separate CSS files (global CSS and component-level .css or CSS Modules next to components). Avoid CSS-in-JS unless a specific component requires it. Keep styles maintainable by colocating small component CSS files in `frontend/src/components/...` or using a `frontend/src/styles/` folder for shared styles.
   - UI toolkit: existing shadcn/ui components are available under `@/components/ui` and may be used together with separate CSS files. If Tailwind is present it may be used for utility classes, but large component styles should still live in separate CSS files where requested.

- Backend: Node.js with Express for routing and middleware.
   - Data layer: MongoDB with Mongoose for schemas and ORM-like access.
   - File uploads: use `multer` for multipart/form-data handling; uploaded images can be saved locally under `backend/public/uploads` for development or pushed to GridFS/S3 for production.

These choices keep the repo consistent with the existing setup while respecting the requirement for React + separate CSS, Node and MongoDB.

## User Roles & Access Requirements

The system must enforce the following role-based access and behavior expectations (this is the explicit set of requirements requested):

- Normal (unauthenticated) users:
   - May visit the landing page and browse the catalog of available vehicles (list and detail views).
   - Must NOT be allowed to perform actions that change state (for example: booking a vehicle, filing a complaint, requesting refunds, adding vehicles, or managing users).

- Registered users (authenticated customers):
   - May perform actions that require an account, including booking vehicles and adding complaints related to their bookings.
   - May view their booking history and complaint status.

- Admin users:
   - May manage users (view, update roles, deactivate/reactivate, delete/soft-delete).
   - May add, edit, archive, or remove vehicles.
   - Must be able to upload vehicle images directly from their device when creating or editing vehicles (support multipart/form-data uploads; e.g., implemented with `multer` or a chosen storage integration).
   - May triage and manage complaints and initiate/refund or reject refunds for eligible complaints.

Each role must only see UI and be able to call API endpoints allowed by their role. The backend must enforce authorization for every protected route.

Acceptance criteria (high-level):

- Landing page is accessible without authentication and shows vehicle list and search/filters.
- Booking endpoints and UI flows are reachable only after login; unauthenticated access returns 401/redirects to login.
- Complaint creation is only allowed for authenticated users and must link to an existing booking (or include evidence that the user had the booking).
- Admin endpoints for user, vehicle, complaint and refund management are protected and only accessible by admin accounts.
- Image uploads for vehicles accept files from device, are size-limited, sanitized, and stored (local / GridFS / S3) with URL(s) persisted on the vehicle record.

Minimal test cases to validate these requirements:

1. As an unauthenticated user, visit `/` and verify vehicle list and vehicle detail pages load without auth and display images and availability state.
2. As an unauthenticated user, attempt to POST to `/bookings` (or the booking endpoint) and confirm the response is 401 Unauthorized.
3. As a registered user, log in and create a booking for an available vehicle; verify booking appears in the user's bookings and vehicle availability updates accordingly.
4. As a registered user, create a complaint linked to a booking and verify it's persisted with a unique complaint code and initial status `filed`.
5. As an admin, create a vehicle and upload one or more images from the device; verify uploaded files are saved and the vehicle record contains image URLs.
6. As an admin, view complaints, approve or reject refunds, and verify refund status transitions are recorded in the refund history/audit trail.


The new functionality must integrate seamlessly with these layers, reuse patterns already in place, and adopt stronger engineering practices around validation, security, and testability.

---

## Functional Scope

### Vehicle Management

1. Maintain a catalog of vehicles with attributes such as make, model, type, plate number, capacity, pricing, mileage, availability state, maintenance status, images, and metadata (created/updated timestamps, createdBy etc.).
2. Role-specific capabilities are defined in the `User Roles & Access Requirements` section above — reference that section for precise access rules. This section focuses on the vehicle-specific capabilities (CRUD, availability, maintenance, images).
3. Track booking associations to prevent allocation conflicts and support reporting (e.g., utilization, maintenance due soon).
4. Integrate vehicle availability with booking workflow (future work) by exposing an API to check or reserve vehicles.

### Complaints & Refund Management

1. Allow customers (authenticated users) to file complaints about rentals, vehicles, staff interactions, or payment issues.
2. Support complaint lifecycle: filed → acknowledged → investigating → resolved → closed, with optional escalations.
3. Provide refund requests linked to complaints or standalone (e.g., booking cancellation). Refunds require approval and payout tracking.
4. Notify customers on status changes (email placeholder or stored notifications list) and retain history/audit trail.
5. Provide admin dashboards for triaging, filtering, and reporting on complaint volume, SLA breaches, refund amounts, etc.

---

## Architecture Additions

### Domain Models (Mongoose)

Add schemas under `backend/models/`:

- `Vehicle.js`
  - `plateNumber` (unique, required), `make`, `model`, `type`, `year`, `color`, `transmission`, `fuelType`, `dailyRate`, `hourlyRate`, `seatingCapacity`, `mileage`, `status` (`available|reserved|maintenance|retired`), `features` (array of strings), `images` (array of URLs or binary references), `location`, `maintenanceSchedule` (array of subdocs with dates & notes), `createdBy`, `updatedBy`, timestamps.
- `VehicleAvailability.js` (optional if bookings become complex)
  - `vehicleId`, `start`, `end`, `status`, `referenceId` (booking/maintenance), `notes`.
- `Complaint.js`
  - `complaintCode` (unique), `customerId`, `bookingId`, `vehicleId`, `category`, `description`, `attachments`, `status`, `priority`, `assignedTo`, `history` (array of `{ status, comment, changedBy, changedAt }`), `resolutionSummary`, timestamps.
- `Refund.js`
  - `referenceCode`, `complaintId` (optional), `bookingId`, `customerId`, `amount`, `currency`, `reason`, `status` (`requested|approved|rejected|processing|paid`), `processedBy`, `processedAt`, `paymentChannel`, `notes`, timestamps.

Keep schemas modular and leverage enums, indexes (e.g., `plateNumber` unique, `status` indexes), and `ref` fields pointing to `UserModel` or bookings when available.

### Controllers & Routes

Under `backend/controllers/` & `backend/routes/`, mirror the existing user structure and naming conventions used in the repository:

- `vehicleController.js`, `vehicleRoutes.js`
  - CRUD, availability updates, maintenance scheduling, image uploads (consider `multer`), search/filter endpoints.
- `complaintController.js`, `complaintRoutes.js`
  - Create complaint, list/filter by status/assignee, update status, add notes, attach files, fetch customer view.
- `refundController.js`, `refundRoutes.js`
  - Initiate refund, approve/reject, mark paid, audit trail retrieval.

Nest feature routes under descriptive prefixes and wire them into the backend's main server file (for this repo that's `backend/server.js`):

- `/vehicles`
- `/complaints`
- `/refunds`

Integrate them in the backend server file (for this repo `backend/server.js`) alongside the existing `/users` router. Example:

```javascript
const vehicleRoutes = require("./routes/vehicleRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const refundRoutes = require("./routes/refundRoutes");

app.use("/vehicles", vehicleRoutes);
app.use("/complaints", complaintRoutes);
app.use("/refunds", refundRoutes);
```

### Business Logic Considerations

- Enforce uniqueness for `plateNumber`, `complaintCode`, `referenceCode` via Mongoose indexes & pre-save hooks.
- Calculate vehicle `status` automatically based on bookings/maintenance windows when applicable.
- Only allow refunds for eligible complaints/bookings (e.g., booking already paid, within policy timeframe).
- Maintain audit trail (history array) for complaints & refunds to support transparency.
- Implement soft-delete (e.g., `isArchived` flag) to retain history for compliance.

### Validation & Security

- Introduce centralized request validation (`express-validator` or `joi`) for new endpoints.
- Protect sensitive routes with authentication middleware (token verification). If authentication isn’t built yet, stub middleware returning `next()` with TODO comments.
- Sanitize user input and enforce file upload limits for complaint evidence.
- Store credentials/keys via environment variables. Move current MongoDB URI out of source (e.g., `.env`).

---

## Frontend Extensions

Create parallel components in `frontend/src/components/` with routing orchestrated in `App.js` and layout via `Layout.js`.

### UI Modules

1. **Vehicle Management** (`frontend/src/components/vehicle/`)
   - `VehicleList.js`: table with filters, pagination, actions, status badges.
   - `VehicleForm.js`: create/edit form with validation and image upload (preview).
   - `VehicleDetails.js`: read-only view with maintenance history, booking conflicts.
   - `VehicleAvailability.js`: calendar or timeline to visualize reservations & maintenance blocks.
2. **Complaints** (`frontend/src/components/complaints/`)
   - `ComplaintForm.js`: accessible form with category selection, description, attachments.
   - `ComplaintList.js`: admin table with search, filters (status, priority, assignee).
   - `ComplaintDetails.js`: timeline of status changes, ability to update status and add notes.
3. **Refunds** (`frontend/src/components/refunds/`)
   - `RefundList.js`: list of refund requests with status indicators.
   - `RefundDetails.js`: approval workflow, history, payout information.
   - `RefundForm.js`: initiate refund (admin) or request refund (customer).

Update navigation (`Nav.js`) to include entries for Vehicles, Complaints, Refunds, possibly with role-based conditional rendering.

### State Management & Data Fetching

- Use `fetch` or `axios` (add dependency if needed) for API calls. Centralize base URL (e.g., `src/api/client.js`).
- Introduce React Query or context-based caching if data is frequently accessed (optional improvement).
- Handle optimistic updates when updating status to keep UI snappy.

### UX & Accessibility

- Show consistent feedback (toasts/modals) for success/error states.
- Provide confirmation dialogs for destructive actions (delete vehicle, reject refund).
- Ensure forms are keyboard navigable and responsive.
- Localize content if required by stakeholders.

---

## Workflow Scenarios

1. **Vehicle Onboarding**
   - Staff submits vehicle info via UI → POST `/vehicles` → stored in Mongo → UI refreshes list.
   - Optional image upload saved to storage (S3/GridFS) with stored URL in vehicle document.

2. **Maintenance Scheduling**
   - Staff marks vehicle for maintenance with start/end → availability blocked → booking service prevents reservations.

3. **Customer Complaint Filing**
   - Authenticated user opens past booking → files complaint (category, description, attachments) → POST `/complaints`.
   - System sends acknowledgement (email placeholder) and displays reference code.

4. **Admin Triaging**
   - Admin views open complaints, assigns to handler, updates status, adds resolution note. Updates recorded in `history`.

5. **Refund Processing**
   - Admin initiates or approves refund → POST `/refunds` or PATCH existing.
   - After payment processed externally, mark `status=paid`, store transaction reference.

---

## Implementation Roadmap

1. **Foundations**
   - Clean up existing backend (fix `users`/`Users` variable case issues, structure controllers/services).
   - Introduce environment variable handling and linting.

2. **Vehicle Management**
   - Design schema, seed sample data.
   - Build CRUD endpoints, integrate validation, implement search/filter queries.
   - Wire frontend pages & navigation; ensure responsive design.

3. **Complaints Module**
   - Create schema & controllers with lifecycle management.
   - Implement file upload support and history tracking.
   - Build customer submission form and admin dashboard.

4. **Refund Module**
   - Tie to complaints/bookings, enforce business rules.
   - Provide approval workflow UI and status updates.

5. **QA & Polish**
   - Write automated tests, fix bugs, run accessibility checks.
   - Update user documentation, changelog, and prepare release package.

---

## Next Steps

- Confirm role-based access requirements (admin vs. customer vs. staff).
- Validate complaint categories and refund policies with business stakeholders.
- Align with UI/UX designer on layouts and component styling.
- Schedule sprint tasks based on roadmap above and track progress in project management tool.
