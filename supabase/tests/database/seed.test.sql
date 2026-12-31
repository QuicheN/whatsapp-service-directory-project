-- Checks the Maple Hollow sample data that `supabase db reset` loads.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

create temp view maple as
select k.*, c.invite_code_hash
from contractors k join communities c on c.id = k.community_id
where c.id = '10000000-0000-4000-8000-000000000001' and k.id::text like '20000000-%';

select results_eq(
  $$select name from maple order by name collate "C"$$,
  $$values ('Dave Kowalski Electric'), ('Dave''s Handy Services'), ('DrainKing Pete'),
    ('Luis Plumbing'), ('Marta & Sons Plumbing')$$,
  'the five sample contractors exist');
select ok(
  bool_and(invite_code_hash = extensions.crypt('MAPLE-42', invite_code_hash)),
  'the sample invite code works') from maple;
select results_eq(
  $$select m.name from maple m
    join contractor_aliases a on a.contractor_id = m.id and lower(a.alias) = 'dave'
    where m.trade = 'electrical' or exists (
      select 1 from contractor_other_trades t where t.contractor_id = m.id and t.trade = 'electrical')
    order by m.name collate "C"$$,
  $$values ('Dave Kowalski Electric'), ('Dave''s Handy Services')$$,
  '"Dave" for electrical work is ambiguous');

-- The formula from step 11, as of the moment the data was loaded, so old local data still passes.
select results_eq(
  $$with votes as (
      select m.name,
        case n.rating when 'strong_positive' then 1 when 'mild_positive' then 0.75
          when 'mixed' then 0.5 when 'mild_negative' then 0.25 else 0 end as value,
        0.5 ^ (extract(epoch from n.created_at - n.occurred_at) / 86400 / 365) as weight
      from maple m join mentions n on n.contractor_id = m.id
      where n.status = 'counted' and (n.upload_id = '40000000-0000-4000-8000-000000000001'
        or n.user_id = '50000000-0000-4000-8000-000000000001')
    )
    select name, count(*) filter (where value > 0.5)::int, count(*)::int,
      round(100 * (sum(weight * value) + 2.5) / (sum(weight) + 5))::int
    from votes group by name order by name collate "C"$$,
  $$values ('Dave Kowalski Electric', 3, 3, 64), ('DrainKing Pete', 4, 6, 59),
    ('Luis Plumbing', 18, 20, 82), ('Marta & Sons Plumbing', 9, 10, 77)$$,
  'thumbs up and scores match the design screens');

select * from finish();
rollback;
