create table categories (
    id uuid primary key default gen_random_uuid(),

    name varchar(100) not null,
    description text,

    is_active boolean not null default true,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint categories_name_unique unique (name)
);

create index idx_categories_name
on categories(name);


create table suppliers (
    id uuid primary key default gen_random_uuid(),

    name varchar(150) not null,

    contact_person varchar(150),

    phone varchar(30),
    email varchar(255),

    address text,

    notes text,

    is_active boolean not null default true,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint suppliers_name_unique unique (name)
);

create index idx_suppliers_name
on suppliers(name);