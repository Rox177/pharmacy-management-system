create table manufacturers (
    id uuid primary key default gen_random_uuid(),

    name varchar(255) not null unique,

    country varchar(100),

    phone varchar(50),

    email varchar(255),

    website text,

    notes text,

    is_active boolean not null default true,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index idx_manufacturers_name
    on manufacturers(name);

create trigger set_updated_at_manufacturers
before update on manufacturers
for each row
execute function update_updated_at_column();
