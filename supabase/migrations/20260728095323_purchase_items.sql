create table purchase_items (
    id uuid primary key default gen_random_uuid(),

    purchase_order_id uuid not null
        references purchase_orders(id)
        on update cascade
        on delete cascade,

    batch_id uuid not null
        references medicine_batches(id)
        on update cascade
        on delete restrict,

    quantity integer not null check (quantity > 0),

    purchase_price numeric(10,2) not null,

    line_total numeric(12,2) generated always as
        (quantity * purchase_price) stored,

    created_at timestamptz not null default now()
);

create index idx_purchase_items_order
    on purchase_items(purchase_order_id);

create index idx_purchase_items_batch
    on purchase_items(batch_id);
    