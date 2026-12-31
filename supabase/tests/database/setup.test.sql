begin;
create extension if not exists pgtap with schema extensions;
select plan(2);

select has_extension('pgtap');
select ok(
  current_setting('server_version_num')::int >= 170000,
  'database runs the configured Postgres version'
);

select * from finish();
rollback;
