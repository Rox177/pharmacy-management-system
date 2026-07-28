-- Enable UUID generation
create extension if not exists pgcrypto;

create table manufacturers (
    id uuid primary key default gen_random_uuid(),

    name varchar(150) not null,
    country varchar(100),

    website text,
    email varchar(255),
    phone varchar(30),

    is_active boolean not null default true,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint manufacturers_name_unique unique (name)
);

create index idx_manufacturers_name
on manufacturers(name);