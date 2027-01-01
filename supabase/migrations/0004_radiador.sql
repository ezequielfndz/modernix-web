-- Qué radiador admite cada gabinete. Correr una vez en el SQL Editor.
alter table case_specs add column if not exists max_radiador_mm integer not null default 240;
update case_specs set max_radiador_mm = v.mm
from (values ('CAS-001', 240), ('CAS-002', 280), ('CAS-003', 360), ('CAS-004', 240), ('CAS-005', 360), ('CAS-006', 240)) as v(sku, mm)
join products p on p.sku = v.sku
where case_specs.product_id = p.id;
