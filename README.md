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

The site runs on Vercel, which builds every push to `main` of this repository; the address
(`company.website` in `src/data/site.ts`) is www.rajindraairconditioners.com. `out/` is plain
HTML/CSS/JS, so any static hosting works too. No Node server is needed.

The contact form sends enquiries to sales.rajindraaircon@gmail.com through FormSubmit
(formsubmit.co), so it needs no server either. `FORM_ENDPOINT` in `src/components/ContactForm.tsx`
holds FormSubmit's code for that address, not the address itself. If the email changes, put the
new address there in place of the code: the first enquiry then makes FormSubmit send an
"Activate Form" link to it; click it once and enquiries are delivered.
