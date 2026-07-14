
-- ============================================================
-- Pietro's Pizzeria — full backend schema
-- ============================================================

-- ---- ENUMS ----
create type public.app_role as enum ('customer', 'staff', 'admin');
create type public.order_type as enum ('pickup', 'delivery');
create type public.order_status as enum ('placed','confirmed','preparing','ready','out_for_delivery','completed','cancelled');
create type public.payment_status as enum ('mock_paid','pending','paid','refunded','failed');
create type public.option_kind as enum ('single','multi');
create type public.promo_kind as enum ('percent','amount');

-- ---- updated_at helper ----
create or replace function public.update_updated_at_column()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

-- ============================================================
-- PROFILES
-- ============================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id);
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.update_updated_at_column();

-- ============================================================
-- USER ROLES + has_role
-- ============================================================
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('staff','admin'))
$$;

create policy "read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);
create policy "admin reads all roles" on public.user_roles for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin manages roles" on public.user_roles for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- ---- Bootstrap: first user = admin, otherwise customer ----
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  admin_count int;
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)))
  on conflict (id) do nothing;

  select count(*) into admin_count from public.user_roles where role = 'admin';
  if admin_count = 0 then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  else
    insert into public.user_roles (user_id, role) values (new.id, 'customer') on conflict do nothing;
  end if;
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- ADDRESSES
-- ============================================================
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  zip text not null,
  lat double precision,
  lng double precision,
  instructions text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.addresses to authenticated;
grant all on public.addresses to service_role;
alter table public.addresses enable row level security;
create policy "own addresses" on public.addresses for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create trigger trg_addr_updated before update on public.addresses for each row execute function public.update_updated_at_column();
create index idx_addresses_user on public.addresses(user_id);

-- ============================================================
-- MENU: categories, items, sizes, option groups, choices
-- ============================================================
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.categories to anon, authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "public read categories" on public.categories for select to anon, authenticated using (true);
create policy "admin writes categories" on public.categories for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger trg_cat_updated before update on public.categories for each row execute function public.update_updated_at_column();

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text unique not null,
  description text,
  base_price numeric(10,2) not null default 0,
  image_url text,
  rating numeric(3,2),
  reviews_count int not null default 0,
  minutes int not null default 20,
  active boolean not null default true,
  sold_out boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.menu_items to anon, authenticated;
grant all on public.menu_items to service_role;
alter table public.menu_items enable row level security;
create policy "public read menu items" on public.menu_items for select to anon, authenticated using (true);
create policy "admin writes menu items" on public.menu_items for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger trg_mi_updated before update on public.menu_items for each row execute function public.update_updated_at_column();
create index idx_menu_items_category on public.menu_items(category_id, sort_order);
create index idx_menu_items_active on public.menu_items(active) where active;

create table public.menu_item_sizes (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.menu_items(id) on delete cascade,
  label text not null,
  price_delta numeric(10,2) not null default 0,
  is_default boolean not null default false,
  sort_order int not null default 0
);
grant select on public.menu_item_sizes to anon, authenticated;
grant all on public.menu_item_sizes to service_role;
alter table public.menu_item_sizes enable row level security;
create policy "public read sizes" on public.menu_item_sizes for select to anon, authenticated using (true);
create policy "admin writes sizes" on public.menu_item_sizes for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create index idx_sizes_item on public.menu_item_sizes(item_id);

create table public.option_groups (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.menu_items(id) on delete cascade,
  title text not null,
  kind option_kind not null default 'single',
  required boolean not null default false,
  max_selections int,
  sort_order int not null default 0
);
grant select on public.option_groups to anon, authenticated;
grant all on public.option_groups to service_role;
alter table public.option_groups enable row level security;
create policy "public read option groups" on public.option_groups for select to anon, authenticated using (true);
create policy "admin writes option groups" on public.option_groups for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create index idx_opt_groups_item on public.option_groups(item_id);

create table public.option_choices (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.option_groups(id) on delete cascade,
  label text not null,
  price_delta numeric(10,2) not null default 0,
  is_default boolean not null default false,
  sort_order int not null default 0
);
grant select on public.option_choices to anon, authenticated;
grant all on public.option_choices to service_role;
alter table public.option_choices enable row level security;
create policy "public read option choices" on public.option_choices for select to anon, authenticated using (true);
create policy "admin writes option choices" on public.option_choices for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create index idx_opt_choices_group on public.option_choices(group_id);

-- ============================================================
-- STORE SETTINGS (singleton)
-- ============================================================
create table public.store_settings (
  id int primary key default 1,
  name text not null default 'Pietro''s Pizzeria',
  phone text not null default '(815) 623-8300',
  address_line1 text not null default '5169 Elevator Rd',
  address_city text not null default 'Roscoe',
  address_state text not null default 'IL',
  address_zip text not null default '61073',
  lat double precision default 42.4197,
  lng double precision default -89.0092,
  hours jsonb not null default '{"mon":["11:00","21:00"],"tue":["11:00","21:00"],"wed":["11:00","21:00"],"thu":["11:00","21:00"],"fri":["11:00","22:00"],"sat":["11:00","22:00"],"sun":["12:00","21:00"]}'::jsonb,
  is_open_override boolean,
  paused boolean not null default false,
  delivery_radius_miles numeric(6,2) not null default 6,
  min_order numeric(10,2) not null default 15,
  tax_rate numeric(6,4) not null default 0.0825,
  delivery_fee numeric(10,2) not null default 3.99,
  pickup_enabled boolean not null default true,
  delivery_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  check (id = 1)
);
grant select on public.store_settings to anon, authenticated;
grant all on public.store_settings to service_role;
alter table public.store_settings enable row level security;
create policy "public read store" on public.store_settings for select to anon, authenticated using (true);
create policy "admin writes store" on public.store_settings for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger trg_store_updated before update on public.store_settings for each row execute function public.update_updated_at_column();
insert into public.store_settings (id) values (1) on conflict do nothing;

-- ============================================================
-- PROMO CODES
-- ============================================================
create table public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  kind promo_kind not null,
  amount numeric(10,2) not null,
  active boolean not null default true,
  expires_at timestamptz,
  min_subtotal numeric(10,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.promo_codes to authenticated;
grant all on public.promo_codes to service_role;
alter table public.promo_codes enable row level security;
create policy "auth read active promos" on public.promo_codes for select to authenticated using (active);
create policy "admin writes promos" on public.promo_codes for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger trg_promo_updated before update on public.promo_codes for each row execute function public.update_updated_at_column();

-- ============================================================
-- ORDERS
-- ============================================================
create sequence if not exists public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number int not null unique default nextval('public.order_number_seq'),
  user_id uuid references auth.users(id) on delete set null,
  guest_name text,
  guest_phone text,
  type order_type not null,
  status order_status not null default 'placed',
  payment_status payment_status not null default 'mock_paid',
  subtotal numeric(10,2) not null,
  tax numeric(10,2) not null,
  delivery_fee numeric(10,2) not null default 0,
  tip numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  address_id uuid references public.addresses(id) on delete set null,
  address_snapshot jsonb,
  notes text,
  promo_code text,
  idempotency_key text unique,
  placed_at timestamptz not null default now(),
  ready_at timestamptz,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "own orders read" on public.orders for select to authenticated using (auth.uid() = user_id);
create policy "own orders insert" on public.orders for insert to authenticated with check (auth.uid() = user_id);
create policy "staff read all orders" on public.orders for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update orders" on public.orders for update to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create trigger trg_orders_updated before update on public.orders for each row execute function public.update_updated_at_column();
create index idx_orders_status_placed on public.orders(status, placed_at desc);
create index idx_orders_user on public.orders(user_id, placed_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  name_snapshot text not null,
  qty int not null check (qty > 0),
  unit_price numeric(10,2) not null,
  options_snapshot jsonb not null default '[]'::jsonb,
  notes text,
  created_at timestamptz not null default now()
);
grant select, insert on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "own order items read" on public.order_items for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff(auth.uid())))
);
create policy "own order items insert" on public.order_items for insert to authenticated with check (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);
create index idx_order_items_order on public.order_items(order_id);

-- ============================================================
-- Realtime
-- ============================================================
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_items;
alter publication supabase_realtime add table public.menu_items;

-- ============================================================
-- SEED: Pietro's menu (best-effort — editable in /admin/menu)
-- ============================================================
insert into public.categories (name, slug, sort_order) values
  ('Pizzas','pizzas',1),
  ('Specialty Pizzas','specialty-pizzas',2),
  ('Calzones & Strombolis','calzones',3),
  ('Sandwiches','sandwiches',4),
  ('Pasta','pasta',5),
  ('Salads','salads',6),
  ('Appetizers','appetizers',7),
  ('Desserts','desserts',8),
  ('Drinks','drinks',9);

-- Pizzas (base = small; size deltas set below)
with c as (select id from public.categories where slug='pizzas')
insert into public.menu_items (category_id, name, slug, description, base_price, minutes, sort_order)
select c.id, x.name, x.slug, x.descr, x.price, 22, x.ord from c, (values
  ('Cheese Pizza','cheese-pizza','House red sauce, whole-milk mozzarella, oregano.', 12.99, 1),
  ('Pepperoni Pizza','pepperoni-pizza','Classic pepperoni over mozzarella and red sauce.', 14.99, 2),
  ('Sausage Pizza','sausage-pizza','Italian sausage crumble, mozzarella, red sauce.', 14.99, 3),
  ('Margherita','margherita','Fresh mozzarella, basil, San Marzano tomato.', 15.99, 4),
  ('Veggie','veggie-pizza','Mushrooms, onions, green peppers, black olives.', 15.99, 5),
  ('Meat Lovers','meat-lovers','Pepperoni, sausage, bacon, ham.', 17.99, 6)
) x(name, slug, descr, price, ord);

with c as (select id from public.categories where slug='specialty-pizzas')
insert into public.menu_items (category_id, name, slug, description, base_price, minutes, sort_order)
select c.id, x.name, x.slug, x.descr, x.price, 24, x.ord from c, (values
  ('BBQ Chicken','bbq-chicken-pizza','Grilled chicken, red onion, cilantro, tangy BBQ.', 17.99, 1),
  ('Chicken Bacon Ranch','chicken-bacon-ranch','Ranch base, chicken, bacon, mozzarella.', 17.99, 2),
  ('Buffalo Chicken','buffalo-chicken','Buffalo sauce, chicken, blue cheese drizzle.', 17.99, 3),
  ('Hawaiian','hawaiian','Ham, pineapple, mozzarella.', 16.99, 4),
  ('White Pizza','white-pizza','Ricotta, garlic, mozzarella, parmesan.', 16.99, 5),
  ('Supreme','supreme','Pepperoni, sausage, peppers, onions, mushrooms, olives.', 18.99, 6)
) x(name, slug, descr, price, ord);

with c as (select id from public.categories where slug='calzones')
insert into public.menu_items (category_id, name, slug, description, base_price, minutes, sort_order)
select c.id, x.name, x.slug, x.descr, x.price, 20, x.ord from c, (values
  ('Cheese Calzone','cheese-calzone','Ricotta, mozzarella, parmesan folded in our dough.', 11.99, 1),
  ('Pepperoni Calzone','pepperoni-calzone','Pepperoni, ricotta, mozzarella.', 12.99, 2),
  ('Stromboli','stromboli','Pepperoni, sausage, ham, mozzarella, red sauce for dipping.', 13.99, 3)
) x(name, slug, descr, price, ord);

with c as (select id from public.categories where slug='sandwiches')
insert into public.menu_items (category_id, name, slug, description, base_price, minutes, sort_order)
select c.id, x.name, x.slug, x.descr, x.price, 15, x.ord from c, (values
  ('Italian Beef','italian-beef','Slow-roasted beef, au jus, sweet or hot peppers on French bread.', 11.99, 1),
  ('Meatball Sub','meatball-sub','House meatballs, marinara, mozzarella.', 10.99, 2),
  ('Chicken Parmesan Sub','chicken-parm-sub','Breaded chicken, marinara, mozzarella.', 11.99, 3),
  ('Italian Sub','italian-sub','Ham, salami, capicola, provolone, oil & vinegar.', 10.99, 4)
) x(name, slug, descr, price, ord);

with c as (select id from public.categories where slug='pasta')
insert into public.menu_items (category_id, name, slug, description, base_price, minutes, sort_order)
select c.id, x.name, x.slug, x.descr, x.price, 18, x.ord from c, (values
  ('Spaghetti & Meatballs','spaghetti-meatballs','Spaghetti, marinara, house meatballs.', 13.99, 1),
  ('Fettuccine Alfredo','fettuccine-alfredo','Creamy parmesan Alfredo, fresh parsley.', 13.99, 2),
  ('Baked Ziti','baked-ziti','Ziti, marinara, ricotta, mozzarella baked bubbly.', 13.99, 3),
  ('Chicken Parmesan','chicken-parmesan','Breaded chicken, marinara, mozzarella over spaghetti.', 15.99, 4),
  ('Lasagna','lasagna','Layers of pasta, beef, ricotta, mozzarella, marinara.', 15.99, 5)
) x(name, slug, descr, price, ord);

with c as (select id from public.categories where slug='salads')
insert into public.menu_items (category_id, name, slug, description, base_price, minutes, sort_order)
select c.id, x.name, x.slug, x.descr, x.price, 8, x.ord from c, (values
  ('House Salad','house-salad','Romaine, tomato, cucumber, onion, croutons.', 8.99, 1),
  ('Caesar Salad','caesar-salad','Romaine, parmesan, croutons, Caesar dressing.', 9.99, 2),
  ('Antipasto','antipasto-salad','Ham, salami, provolone, olives, pepperoncini over greens.', 11.99, 3)
) x(name, slug, descr, price, ord);

with c as (select id from public.categories where slug='appetizers')
insert into public.menu_items (category_id, name, slug, description, base_price, minutes, sort_order)
select c.id, x.name, x.slug, x.descr, x.price, 12, x.ord from c, (values
  ('Garlic Bread','garlic-bread','Toasted with garlic butter and herbs.', 5.99, 1),
  ('Cheesy Bread','cheesy-bread','Garlic bread topped with mozzarella.', 7.99, 2),
  ('Mozzarella Sticks','mozzarella-sticks','Six breaded mozzarella sticks, marinara.', 7.99, 3),
  ('Toasted Ravioli','toasted-ravioli','Breaded cheese ravioli, marinara.', 8.99, 4),
  ('Wings (10)','wings-10','Tossed in your choice of sauce.', 12.99, 5)
) x(name, slug, descr, price, ord);

with c as (select id from public.categories where slug='desserts')
insert into public.menu_items (category_id, name, slug, description, base_price, minutes, sort_order)
select c.id, x.name, x.slug, x.descr, x.price, 6, x.ord from c, (values
  ('Cannoli','cannoli','Crisp shell, sweet ricotta, chocolate chips.', 4.99, 1),
  ('Tiramisu','tiramisu','Espresso-soaked ladyfingers, mascarpone.', 6.99, 2),
  ('Chocolate Chip Cannoli Cake','cannoli-cake','Signature dessert — layered cannoli cream cake.', 7.99, 3)
) x(name, slug, descr, price, ord);

with c as (select id from public.categories where slug='drinks')
insert into public.menu_items (category_id, name, slug, description, base_price, minutes, sort_order)
select c.id, x.name, x.slug, x.descr, x.price, 2, x.ord from c, (values
  ('Fountain Drink','fountain-drink','Coke, Diet Coke, Sprite, Dr Pepper.', 2.99, 1),
  ('Bottled Water','bottled-water','16.9 oz spring water.', 1.99, 2),
  ('2-Liter Soda','two-liter','Coke, Diet Coke, Sprite.', 3.99, 3)
) x(name, slug, descr, price, ord);

-- Sizes for pizzas & specialty pizzas
insert into public.menu_item_sizes (item_id, label, price_delta, is_default, sort_order)
select mi.id, s.label, s.delta, s.is_def, s.ord
from public.menu_items mi
join public.categories c on c.id = mi.category_id
cross join (values
  ('Small 10"', 0.00, true, 1),
  ('Medium 12"', 3.00, false, 2),
  ('Large 14"', 6.00, false, 3),
  ('X-Large 16"', 9.00, false, 4)
) s(label, delta, is_def, ord)
where c.slug in ('pizzas','specialty-pizzas');

-- Crust option for pizzas
with pizzas as (
  select mi.id from public.menu_items mi
  join public.categories c on c.id = mi.category_id
  where c.slug in ('pizzas','specialty-pizzas')
), grp as (
  insert into public.option_groups (item_id, title, kind, required, sort_order)
  select id, 'Crust', 'single', true, 1 from pizzas
  returning id
)
insert into public.option_choices (group_id, label, price_delta, is_default, sort_order)
select g.id, ch.label, ch.delta, ch.is_def, ch.ord from grp g
cross join (values
  ('Hand-Tossed', 0.00, true, 1),
  ('Thin Crust', 0.00, false, 2),
  ('Deep Dish', 2.00, false, 3),
  ('Gluten Free 10"', 3.00, false, 4)
) ch(label, delta, is_def, ord);

-- Toppings (multi) for pizzas
with pizzas as (
  select mi.id from public.menu_items mi
  join public.categories c on c.id = mi.category_id
  where c.slug = 'pizzas'
), grp as (
  insert into public.option_groups (item_id, title, kind, required, max_selections, sort_order)
  select id, 'Add toppings', 'multi', false, 6, 2 from pizzas
  returning id
)
insert into public.option_choices (group_id, label, price_delta, sort_order)
select g.id, t.label, 1.75, t.ord from grp g
cross join (values
  ('Pepperoni',1),('Sausage',2),('Mushrooms',3),('Onions',4),('Green Peppers',5),
  ('Black Olives',6),('Bacon',7),('Ham',8),('Pineapple',9),('Jalapeños',10),
  ('Extra Cheese',11),('Fresh Basil',12)
) t(label, ord);

-- Wing sauces
with wings as (select id from public.menu_items where slug='wings-10'),
grp as (
  insert into public.option_groups (item_id, title, kind, required, sort_order)
  select id, 'Sauce', 'single', true, 1 from wings returning id
)
insert into public.option_choices (group_id, label, price_delta, is_default, sort_order)
select g.id, s.label, 0, s.is_def, s.ord from grp g
cross join (values
  ('Buffalo (Mild)',true,1),('Buffalo (Hot)',false,2),('BBQ',false,3),
  ('Garlic Parmesan',false,4),('Honey Sriracha',false,5),('Plain',false,6)
) s(label, is_def, ord);

-- Fountain drink flavor
with fd as (select id from public.menu_items where slug='fountain-drink'),
grp as (
  insert into public.option_groups (item_id, title, kind, required, sort_order)
  select id, 'Flavor', 'single', true, 1 from fd returning id
)
insert into public.option_choices (group_id, label, price_delta, is_default, sort_order)
select g.id, s.label, 0, s.is_def, s.ord from grp g
cross join (values
  ('Coke',true,1),('Diet Coke',false,2),('Sprite',false,3),('Dr Pepper',false,4),('Lemonade',false,5)
) s(label, is_def, ord);
