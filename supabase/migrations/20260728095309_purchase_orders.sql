create table purchase_orders (
    id uuid primary key default gen_random_uuid(),

    supplier_id uuid not null
        references suppliers(id)
        on update cascade
        on delete restrict,

    invoice_number varchar(100),

    order_date date not null default current_date,

    notes text,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index idx_purchase_orders_supplier
    on purchase_orders(supplier_id);

create index idx_purchase_orders_date
    on purchase_orders(order_date);