create table medicines (
    id uuid primary key default gen_random_uuid(),

    name varchar(255) not null,
    generic_name varchar(255),

    manufacturer_id uuid
        references manufacturers(id)
        on update cascade
        on delete restrict,

    category_id uuid
        references categories(id)
        on update cascade
        on delete restrict,

    barcode varchar(100),

    strength varchar(100),
    dosage_form varchar(100),

    requires_prescription boolean not null default false,

    minimum_stock integer not null default 0,

    is_active boolean not null default true,

    notes text,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint medicines_barcode_unique unique (barcode)
);

create index idx_medicines_name
on medicines(name);

create index idx_medicines_generic_name
on medicines(generic_name);

create index idx_medicines_manufacturer
on medicines(manufacturer_id);

create index idx_medicines_category
on medicines(category_id);