Big scope — locking it in before I start writing code so we don't do this twice.

## What I'm building

### 1. Tailor the customer app to Pietro's Pizzeria (Roscoe, IL)
- Replace demo pizza data with Pietro's real menu, pricing, and categories scraped from pietrospizzeria.net (pizzas, sandwiches, pasta, apps, salads, desserts, drinks).
- Real address (Roscoe, IL), hours, phone, delivery/pickup zones.
- Pietro's red brand palette (already in), refined typography, real hero imagery.
- Pickup vs Delivery toggle (they do both). No delivery outside their zone.

### 2. Native-iOS feel pass (better than Uber Eats / DoorDash)
Applied to every route: home, search, product, checkout, tracking, orders, favorites, profile, success, review.
- Large-title nav bars with scroll-collapse, sticky category chips
- Liquid-glass tab bar + floating cart pill
- Haptic-style press feedback, spring animations (motion/react)
- Skeletons for every async surface, empty-states with illustrations
- SF-style typography scale, proper dynamic type sizes, dark mode parity
- Bottom-sheet modals (cart, address, options) instead of full pages where appropriate
- Order tracking with animated map placeholder + live status stepper

### 3. Backend (Lovable Cloud / Postgres)
Tables (all with RLS + GRANTs):
- `profiles` (id → auth.users, name, phone, avatar)
- `user_roles` (id, user_id, role enum: customer/staff/admin) + `has_role()` security-definer
- `addresses` (user_id, label, line1, line2, city, state, zip, lat, lng)
- `categories` (id, name, sort_order, active)
- `menu_items` (id, category_id, name, description, base_price, image_url, active, sort_order)
- `menu_item_sizes` (item_id, label, price_delta)
- `option_groups` (id, item_id, title, kind single/multi, required, max_selections, sort_order)
- `option_choices` (id, group_id, label, price_delta, sort_order)
- `orders` (id, user_id, order_number, type pickup/delivery, status enum, subtotal, tax, delivery_fee, tip, total, address_id nullable, notes, placed_at, ready_at, delivered_at)
- `order_items` (order_id, menu_item_id, name_snapshot, qty, unit_price, options_snapshot jsonb, notes)
- `store_settings` (singleton: hours jsonb, is_open_override, delivery_radius_miles, min_order, tax_rate, delivery_fee, phone, address)
- `promo_codes` (code, kind, amount, active, expires_at)

Server functions (createServerFn):
- `getMenu`, `getMenuItem`, `getStoreStatus` — public, publishable-key client
- `placeOrder`, `getMyOrders`, `getOrder` — requireSupabaseAuth
- Admin fns (guarded by `has_role(admin/staff)`): `listOrders`, `updateOrderStatus`, `upsertMenuItem`, `toggleItemAvailability`, `updateStoreSettings`, `printKitchenTicket`

Realtime: subscribe admin dashboard to `orders` inserts/updates.

### 4. Admin panel / lightweight POS (replace Toast)
Routes under `/_authenticated/admin/*` gated by `admin` or `staff` role:
- `/admin` — live orders board (new → preparing → ready → out for delivery → done), sound + push on new order
- `/admin/orders/$id` — order detail, status controls, kitchen ticket print view (thermal-friendly CSS)
- `/admin/menu` — categories & items CRUD, drag-reorder, toggle 86'd
- `/admin/menu/$id` — item editor with options/sizes/photo upload
- `/admin/hours` — store hours, holiday override, "Pause new orders"
- `/admin/promos`, `/admin/reports` (daily revenue, top items)
- `/admin/staff` — invite staff, assign roles
- Designed to be extremely simple: big buttons, one-tap status advance, iPad-friendly.

### 5. Reliability infra
- Server-side validation of cart pricing before order write (never trust client totals)
- Idempotency key on `placeOrder`
- DB indexes on `orders(status, placed_at)`, `order_items(order_id)`, `menu_items(category_id, sort_order)`
- `updated_at` triggers everywhere
- Push notifications (already scaffolded) → new-order alerts to admin devices
- Error boundaries on every route, structured server logs, retry on transient DB errors

### 6. Mock checkout (no real payments yet)
- Keep current Apple Pay / card UI, but on "Place order" call `placeOrder` server fn which writes a real order row with `payment_status='mock_paid'`.
- Order confirmation → real order number → real tracking screen driven by DB.
- Payments provider will be wired later; the schema already has the hooks.

### 7. Full audit + fixes
Will sweep every existing route/component and fix:
- Head metadata per route (title/description/og), replace "Lovable App"
- Semantic HTML, a11y (labels, focus rings, aria)
- SEO: robots.txt, sitemap, JSON-LD Restaurant schema
- Responsive layout (mobile-first, safe-areas)
- Dead code / hardcoded colors → tokens
- Route guards, error/notFound components on every route

---

## Delivery order

Because this is a lot, I'll ship it in ordered chunks and check in after each:

1. **Backend foundation** — migration for all tables/policies/roles, seed with Pietro's real menu.
2. **Server fns + wire customer app to real data** — menu, checkout writes real order, tracking reads real order.
3. **iOS polish pass** across all customer routes.
4. **Admin panel / POS** — orders board, menu manager, settings, staff.
5. **Audit + fixes** — SEO, a11y, error boundaries, head metadata.

Approve and I'll start with chunk 1 (the migration). Each chunk is 1–3 turns.

## Notes / assumptions
- Pietro's menu will be transcribed from their public site; I'll flag anything ambiguous for you to correct.
- Auth: email/password + Google (default). Staff/admin accounts created by seeding one admin email you give me, then inviting others from the admin panel.
- Delivery zone: I'll set a radius around Roscoe, IL — you can tune it in `/admin/hours`.
- "Native iOS feel" stays web-based (PWA); to actually ship in the App Store we'd wrap in Capacitor later.

**Two things I need from you before chunk 1:**
1. The email address that should be the first **admin** account (owner login).
2. Confirm delivery + pickup, or pickup-only, for launch.