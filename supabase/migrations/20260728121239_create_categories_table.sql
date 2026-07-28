create table categories (
    id uuid primary key default gen_random_uuid(),

    name varchar(150) not null unique,

    description text,

    is_active boolean not null default true,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index idx_categories_name
    on categories(name);

create trigger set_updated_at_categories
before update on categories
for each row
execute function update_updated_at_column();