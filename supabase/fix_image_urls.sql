
update public.products
set image_url = regexp_replace(
  image_url,
  '^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?/+(images?|image)/+',
  '/images/',
  'i'
)
where image_url ~* '^https?://(localhost|127\.0\.0\.1)';

update public.products
set image_url = '/images/' || regexp_replace(image_url, '^/?(images?|image)/+', '')
where image_url !~* '^(https?://|/images/|data:)';
