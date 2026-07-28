create table suppliers (
    id uuid primary key default gen_random_uuid(),

    name varchar(255) not null,

    contact_person varchar(255),

    phone varchar(50),

    email varchar(255),

    address text,

    notes text,

    is_active boolean not null default true,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index idx_suppliers_name
    on suppliers(name);

create trigger set_updated_at_suppliers
before update on suppliers
for each row
execute function update_updated_at_column();