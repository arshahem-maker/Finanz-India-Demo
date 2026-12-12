-- Fictional demo partners. Names are re-checked against real companies before this runs (see MASTER_PROMPT §6.3).
insert into public.partners (id, name, category, legal_name, reg_label, reg_number, brand_color, cpa_inr, payout_event, is_fictional, active)
values
  ('peepal-invest',   'Peepal Invest',   'investing',   'Peepal Invest Pvt. Ltd. (fictional)',   'SEBI Reg. No.',       'INZ000DEMO01', '#0F766E',  800, 'activated',     true, true),
  ('nilgiri-markets', 'Nilgiri Markets', 'investing',   'Nilgiri Markets Pvt. Ltd. (fictional)', 'SEBI Reg. No.',       'INZ000DEMO02', '#1D4ED8',  800, 'activated',     true, true),
  ('tulsi-bank',      'Tulsi Bank',      'credit_card', 'Tulsi Bank Ltd. (fictional)',           'RBI-regulated bank',  'DEMO-BANK-01', '#C2410C', 1100, 'card_approved', true, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, legal_name = excluded.legal_name,
  reg_label = excluded.reg_label, reg_number = excluded.reg_number, brand_color = excluded.brand_color,
  cpa_inr = excluded.cpa_inr, payout_event = excluded.payout_event,
  is_fictional = excluded.is_fictional, active = excluded.active;

insert into public.offers (id, partner_id, product, path_id, active, sort)
values
  ('peepal-first-sip',  'peepal-invest',   'investing',   'sip-path',    true, 1),
  ('nilgiri-first-sip', 'nilgiri-markets', 'investing',   'sip-path',    true, 2),
  ('tulsi-firstcard',   'tulsi-bank',      'credit_card', 'credit-path', true, 3)
on conflict (id) do update set
  partner_id = excluded.partner_id, product = excluded.product, path_id = excluded.path_id,
  active = excluded.active, sort = excluded.sort;
