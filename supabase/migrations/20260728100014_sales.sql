create table sales (
    id uuid primary key default gen_random_uuid(),

    invoice_number varchar(100) unique,

    sale_date timestamptz not null default now(),

    total_amount numeric(12,2) not null default 0
        check (total_amount >= 0),

    payment_method varchar(20) not null default 'cash'
        check (payment_method in ('cash', 'card', 'mixed')),

    notes text,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index idx_sales_date
    on sales(sale_date);

create trigger set_updated_at_sales
before update on sales
for each row
execute function update_updated_at_column();