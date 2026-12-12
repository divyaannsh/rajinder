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

## Images

Put images in `public/images/` at the largest size you have (photos at least 1600 px wide
where possible) and use them with `next/image`. Before `dev` and `build`,
`tools/make-image-sizes.mjs` saves each one at several widths in `public/_img/`, and every
`<Image>` gets a `srcset` from those copies, so phones download small files and retina screens
get sharp ones. Give an `<Image>` that is sized by its layout (`w-full`, `fill`) a `sizes` value
for how wide it is shown. Nothing is enlarged: an image can only be as sharp as its original.

## Putting it live

    npm run build        # writes the static site to out/

Upload the contents of `out/` to the existing hosting, next to the current `submit.php`.
No Node server is needed. The contact form posts `name`, `email`, `phone` and `message` to
`/submit.php`; the enquiry type, organisation and product are written into `message`.
