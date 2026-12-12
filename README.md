# RestroFlow AI

## Run locally

1. Open this `restroflow-ai-updated` folder in VS Code.
2. Keep the supplied `.env.local` file in the project root. It contains the project's Supabase URL and public publishable key (never put a Supabase service-role key in a browser app).
3. Run `npm install`.
4. Run `npm run dev` and open the local URL printed by Next.js.

## Supabase setup (required)

1. Open the Supabase SQL Editor for project `gzoytayumcshdgbumqfk`.
2. Run the complete `supabase/schema.sql` file. It is designed to be safe to re-run and also backfills profiles for existing Auth users.
3. Create or use your own account in RestroFlow, then verify the email if email confirmation is enabled.
4. Open `supabase/owner-admin-setup.sql`, replace `YOUR_OWNER_EMAIL@example.com` with the exact email address you use to sign in, and run it in the Supabase SQL Editor.
5. Sign out of RestroFlow and sign in again. Your account should open the owner dashboard. No public Admin signup option exists.

The owner email is intentionally a setup value, not guessed from the project URL. Do not share your password, service-role key, or recovery codes.

## Roles

- Customer: can create a customer account and access the customer space.
- Staff member: can select Manager, Waiter, Chef, or Cashier during signup. A pending application is created; staff access is not granted until the owner approves it.
- Admin: assigned only by the owner through the SQL setup script above.

## Notes

- The auth listener defers profile fetching until Supabase finishes its auth event, avoiding a common auth-lock/loading hang.
- Staff application review uses the `review_staff_application` SQL function so the role change and application status update happen together.
- Restaurant orders/menu demo data in the admin UI remains browser-local, as in the supplied source project; this update does not silently migrate that data to database tables.
