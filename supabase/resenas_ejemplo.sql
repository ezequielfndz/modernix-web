-- Reseñas de muestra, marcadas como tales en la tienda. Correr después de seed.sql; repetirlo no duplica.
insert into reviews (product_id, puntaje, texto, es_ejemplo, autor)
select p.id, v.puntaje, v.texto, true, v.autor
from (values
  ('CPU-001', 5, 'Para jugar en 1080p va de sobra. Lo armé con la mother básica y anduvo de una.', 'Reseña de ejemplo'),
  ('CPU-001', 4, 'Buen rendimiento por el precio. El cooler de caja se escucha en verano.', 'Reseña de ejemplo'),
  ('GPU-002', 5, 'Entra justa en torres chicas, medí antes. En 1440p responde muy bien.', 'Reseña de ejemplo'),
  ('RAM-004', 4, 'Activé el perfil XMP y quedó a la velocidad anunciada.', 'Reseña de ejemplo')
) as v(sku, puntaje, texto, autor)
join products p on p.sku = v.sku
where not exists (select 1 from reviews r where r.product_id = p.id and r.texto = v.texto);
