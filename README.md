# COTM Website

## Vercel deployment

Vercel does not read `.htaccess`; redirects, security headers, and asset cache
headers for this static site are configured in `vercel.json`. Replace
`www.cotm-web.vercel.app` with the production hostname in the canonical URLs, social
metadata, structured data, sitemap, and robots file before launch.

The site search shown on `404.html` is an inactive interface only. Its neutral
`/search` action will not work until a search backend is added.
