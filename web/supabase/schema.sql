create table if not exists public.display_configs (
  id integer primary key,
  name text not null default 'default',
  row1_route text not null,
  row1_station_id text not null,
  row1_station_name text not null,
  row1_direction text not null check (row1_direction in ('N', 'S')),
  row2_route text not null,
  row2_station_id text not null,
  row2_station_name text not null,
  row2_direction text not null check (row2_direction in ('N', 'S')),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_display_configs_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_touch_display_configs on public.display_configs;
create trigger trg_touch_display_configs
before update on public.display_configs
for each row execute function public.touch_display_configs_updated_at();
