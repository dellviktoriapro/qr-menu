begin;
set local lock_timeout='4s';
-- Remove only the generated duplicate contact from linked historical orders.
-- The original contact remains in the private web submission. User notes,
-- totals, payment records and order items remain untouched.
with duplicates as (
  select o.id, o.cafe_id, w.phone,
         'ОНЛАЙН ЗАКАЗ · ' || w.phone as prefix
  from public.rp_orders o
  join rp_private.web_orders w on w.cafe_id=o.cafe_id and w.order_id=o.id
  where w.channel='online' and w.accepted_at is not null
    and w.phone is not null and w.phone ~ '^\+[1-9][0-9]{7,14}$'
    and (o.comment='ОНЛАЙН ЗАКАЗ · '||w.phone
         or left(o.comment,length('ОНЛАЙН ЗАКАЗ · '||w.phone)+1)
            ='ОНЛАЙН ЗАКАЗ · '||w.phone||chr(10))
)
update public.rp_orders o
set comment='ОНЛАЙН ЗАКАЗ'||substring(o.comment from length(d.prefix)+1)
from duplicates d where o.id=d.id and o.cafe_id=d.cafe_id;
commit;
