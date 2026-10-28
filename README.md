# JOGI Creative Gifts

Online shop for **JOGI Creative Gifts**, Tandur: customised photo frames, crystal frames, photo lamps, photo rakhis, name gifts and AI surprise videos.

Live: https://jogi-creative-gifts.vercel.app

- Customers build a cart and send the order on **WhatsApp** (no online payment; prepaid by UPI after the design is approved).
- The shop owner manages products, categories, prices, offers and the WhatsApp number at **/admin**.

## Stack

Next.js 16 (App Router, Cache Components) · Tailwind CSS v4 · Cloudinary for admin uploads and saved data · Vercel.

## Environment variables (Vercel)

| Name | What it's for |
| --- | --- |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | First admin login (can be changed later in /admin → Account) |
| `CLOUDINARY_URL` | `cloudinary://<api_key>:<api_secret>@<cloud_name>` — stores product photos and the saved catalog |
| `NEXT_PUBLIC_SITE_URL` | Optional, for a custom domain |

Without `CLOUDINARY_URL` the shop shows the built-in catalog from `src/content/catalog.ts` and the admin is read-only.

## Local development

```bash
npm install
npm run dev
```

In development the admin saves to `.data/` and `public/uploads/` instead of Cloudinary.
