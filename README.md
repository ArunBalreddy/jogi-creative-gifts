# JOGI Creative Gifts

**Online shop for [JOGI Creative Gifts](https://www.instagram.com/jogicreativegifts/), Tandur (Telangana)** — customised photo frames, crystal frames, photo lamps, photo rakhis, name gifts and AI surprise videos, delivered all over India.

**Live site:** https://jogi-creative-gifts.vercel.app

![Home page](docs/home.jpg)

## How ordering works

There is no online payment. Customers build a cart, and the order opens in **WhatsApp** already written out (product, size, name to print, gift wrap, gift card message, how many photos to send, delivery city and date). They send their photos in the same chat, the shop sends a design preview, and the customer pays by UPI once they approve it. Prepaid only, no cash on delivery.

<img src="docs/product-mobile.jpg" alt="Product page on a phone" width="300" align="right">

## Features

**For customers**

- Shop by category, **occasion** (birthday, wedding, Raksha Bandhan…), **who it's for** (mother, brother, couple…) and **budget** (under ₹99 / ₹199 / ₹499 / ₹999). Filters are kept in the URL, so links like `/shop?for=mother` can be shared.
- Search, sorting by price, MRP with "% off".
- Product options (sizes, colours) with their own prices, name/text to print, notes, gift wrap and a gift card message.
- Cart saved in the browser, with pick-up in Tandur or courier delivery.
- Share a gift on WhatsApp or Facebook.
- **Customer reviews** at `/review`, published instantly or after the owner's approval (switch in the admin).
- Made for phones first; English with a Telugu line.

**For the shop owner (`/admin`)**

- **Products:** add, edit, hide, reorder and delete; upload photos from the phone (resized in the browser, EXIF/GPS stripped); prices, MRP, options, badges, occasion/recipient tags.
- **Categories**, **Home page** (headline, text, the three photo cards, sticker and numbers), **Reviews** (approve, delete, add), **Shop settings** (WhatsApp number, announcement strip, offer banner, gift wrap price) and **Account** (change username/password).
- Everything is edited as one draft and goes live with a single **Save changes**.

<br clear="right">

## Tech

- [Next.js 16](https://nextjs.org) (App Router, Cache Components, Partial Prefetching) · React 19 · TypeScript
- Tailwind CSS v4
- [Cloudinary](https://cloudinary.com) for product photos and for the saved shop data (a JSON catalog plus a small inbox of new reviews) — no database needed
- Hosted on [Vercel](https://vercel.com); pushes to `main` deploy automatically

The public pages are cached and refreshed the moment the admin saves (`updateTag`). The admin signs in with an HMAC-signed, httpOnly cookie; passwords are stored as scrypt hashes, with a lockout after repeated failed attempts.

### Project layout

| Path | What's there |
| --- | --- |
| `src/content/catalog.ts` | Built-in products, categories, occasions, recipients and budgets (used until the admin first saves) |
| `src/content/site.ts` | Shop details, default settings, home page text, FAQ and order steps |
| `src/lib/catalog.ts` | Loading, validating and saving the catalog |
| `src/lib/shop.ts` | Prices, discounts, cart lines and the WhatsApp order message |
| `src/lib/reviews.ts` | Customer review submission and approval |
| `src/app/(shop)/` | Home, shop, product and review pages |
| `src/app/admin/`, `src/components/admin/` | The admin panel |

## Running it

```bash
npm install
npm run dev
```

In development, without Cloudinary, the admin saves to `.data/` and `public/uploads/` on your computer. Put a test login in `.env.local`:

```bash
ADMIN_USERNAME=admin
ADMIN_PASSWORD=choose-a-test-password
```

### Environment variables (Vercel)

| Name | What it's for |
| --- | --- |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | First admin login (can be changed later in /admin → Account) |
| `CLOUDINARY_URL` | `cloudinary://<api_key>:<api_secret>@<cloud_name>` — stores product photos and the saved shop data |
| `NEXT_PUBLIC_SITE_URL` | Optional, for a custom domain |

Without `CLOUDINARY_URL` the live site shows the built-in catalog and the admin is read-only.

## Contact

JOGI Creative Gifts · Shivaji Chowk to VVHS Road, Tandur, Vikarabad Dist., Telangana · WhatsApp 96425 68410 · [Instagram](https://www.instagram.com/jogicreativegifts/)
