create table medicine_batches (
    id uuid primary key default gen_random_uuid(),

    medicine_id uuid not null
        references medicines(id)
        on update cascade
        on delete restrict,

    batch_number varchar(100) not null,

    purchase_price numeric(10,2) not null
        check (purchase_price >= 0),

    selling_price numeric(10,2) not null
        check (selling_price >= 0),

    quantity integer not null
        check (quantity >= 0),

    remaining_quantity integer not null
        check (
            remaining_quantity >= 0
            and remaining_quantity <= quantity
        ),

    expiry_date date not null,

    purchase_date date not null default current_date,

    supplier_id uuid
        references suppliers(id)
        on update cascade
        on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint medicine_batches_unique_batch
        unique (medicine_id, batch_number)
);

create index idx_batches_medicine
    on medicine_batches (medicine_id);

create index idx_batches_expiry
    on medicine_batches (expiry_date);

create index idx_batches_supplier
    on medicine_batches (supplier_id);

create index idx_batches_remaining
    on medicine_batches (remaining_quantity);

create trigger set_updated_at_medicine_batches
before update on medicine_batches
for each row
execute function update_updated_at_column();