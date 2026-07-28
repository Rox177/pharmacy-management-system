create table sale_items (
    id uuid primary key default gen_random_uuid(),

    sale_id uuid not null
        references sales(id)
        on update cascade
        on delete cascade,

    batch_id uuid not null
        references medicine_batches(id)
        on update cascade
        on delete restrict,

    quantity integer not null
        check (quantity > 0),

    selling_price numeric(10,2) not null
        check (selling_price >= 0),

    line_total numeric(12,2)
        generated always as (
            quantity * selling_price
        ) stored,

    created_at timestamptz not null default now()
);

create index idx_sale_items_sale
    on sale_items(sale_id);

create index idx_sale_items_batch
    on sale_items(batch_id);