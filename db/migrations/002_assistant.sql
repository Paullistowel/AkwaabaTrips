-- Daily usage of the website assistant. Conversations themselves are never stored.
create table assistant_usage (
  day date primary key,
  questions int not null default 0,
  input_tokens bigint not null default 0,
  output_tokens bigint not null default 0
);
insert into settings values ('assistant', 'on') on conflict (key) do nothing;
