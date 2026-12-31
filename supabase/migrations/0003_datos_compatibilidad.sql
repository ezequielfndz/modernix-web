-- Datos para las reglas de BIOS y de cables. Correr una vez en el SQL Editor de Supabase.
-- Se puede repetir sin problema.
begin;
update motherboard_specs set bios_min_por_generacion = '{"Ryzen 5000":"F11"}'::jsonb where product_id = (select id from products where sku = 'MB-001');
update motherboard_specs set bios_min_por_generacion = '{"14a generación":"F10"}'::jsonb where product_id = (select id from products where sku = 'MB-005');
update motherboard_specs set bios_min_por_generacion = '{"14a generación":"F8"}'::jsonb where product_id = (select id from products where sku = 'MB-006');
update psu_specs set conectores = '24 pines, 8 pines CPU, 1x PCIe 8 pines' where product_id = (select id from products where sku = 'PSU-001');
update psu_specs set conectores = '24 pines, 8 pines CPU, 1x PCIe 8 pines' where product_id = (select id from products where sku = 'PSU-002');
update psu_specs set conectores = '24 pines, 8 pines CPU, 2x PCIe 8 pines' where product_id = (select id from products where sku = 'PSU-003');
update psu_specs set conectores = '24 pines, 8 pines CPU, 2x PCIe 8 pines' where product_id = (select id from products where sku = 'PSU-004');
update psu_specs set conectores = '24 pines, 8 pines CPU, 3x PCIe 8 pines, 1x PCIe 16 pines' where product_id = (select id from products where sku = 'PSU-005');
update psu_specs set conectores = '24 pines, 8 pines CPU, 4x PCIe 8 pines, 1x PCIe 16 pines' where product_id = (select id from products where sku = 'PSU-006');
commit;
