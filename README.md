# Rajindra Air Conditioner — website (Next.js)

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion · lucide-react.

## Run locally

    npm install
    npm run dev          # http://localhost:3000

## Pages

| Route | Page |
|---|---|
| `/` | Home |
| `/about/` | About us |
| `/products/` | All products |
| `/products/<slug>/` | One page per product (from `src/data/site.ts`) |
| `/services/` | Solutions, after-sales support, industries, process |
| `/government/` | Vendor details, documents and product table for government & PSU buyers |
| `/contact/` | Enquiry form, addresses, map |

## Editing content

All text, products, addresses and phone numbers are in `src/data/site.ts`.
Fields marked `fillIn: true` (GSTIN, Udyam no., GeM seller ID, ISO certificate no.) show as yellow
tags until real values are entered. Document downloads on `/government/` need the PDFs.

## Putting it live

    npm run build        # writes the static site to out/

Upload the contents of `out/` to the existing hosting, next to the current `submit.php`.
No Node server is needed. The contact form posts `name`, `email`, `phone` and `message` to
`/submit.php`; the enquiry type, organisation and product are written into `message`.
