# Tibet Corner Ooty — website

Static restaurant website + QR menu + admin dashboard. No build step.

| Page | What it is |
|---|---|
| `index.html` | Public website: animated Tibetan hero (prayer flags, dharma wheel, steam, letter reveal), dish marquee, "Most Loved Dishes" (Momos, Thukpa, Thenthuk, Thali), full **digital menu** with photos, prices, veg filter, search and a **WhatsApp order cart**, **QR-code menu** section, story, atmosphere, **gallery** with lightbox, **customer reviews** carousel, **Google Maps** + directions, floating WhatsApp button, Book-a-Table / Enquiry form. |
| `menu.html` | Phone-first menu that the QR codes open. `menu.html?table=5` pre-fills "Dine-in, Table 5" in the WhatsApp order. |
| `admin.html` | Admin dashboard: menu (descriptions, sold-out toggle, popular/signature flags, photos), WhatsApp orders, printable **table QR codes**, gallery, reviews, offers, bookings, enquiries, settings (address, hours, **WhatsApp number**, Google review link). |
| `credits.html` | Attribution for the Creative Commons dish photos (required by their licences). |

## Run locally
```
python -m http.server 5173
```
Then open http://localhost:5173, http://localhost:5173/menu.html and http://localhost:5173/admin.html

## Before going live
1. **WhatsApp number** — `assets/js/data-store.js` ships with a placeholder (`919876543210`).
   Set the real number (country code, digits only) in Admin › Settings, *and* in `defaults.settings.whatsapp`
   so every visitor's browser gets it (see "data storage" below).
2. **Reviews** — the five reviews in `data-store.js` are *samples for the demo*. Replace them with
   real Google reviews (Admin › Reviews, and in `defaults.reviews`). Don't publish invented reviews.
3. **Photos** — dish photos in `assets/img/menu/` are freely licensed stock from Wikimedia Commons
   (see `credits.html`). Swap in photos of the restaurant's own food when available (same file names), then
   remove the matching lines from `credits.html` / `assets/img/menu/credits.json`.
4. **Prices / dishes** — edit `defaults.menu` in `data-store.js` to match the real menu.
5. **QR codes** — print them from Admin › Table QR Codes *after* deploying, so they point at the live URL.

## Important: data storage
Menu edits, photos, reviews, orders, bookings and enquiries are saved in the **browser's localStorage**
(`assets/js/data-store.js`, key `tibetCorner.v2`). Admin edits only show on the device where they were made,
and the admin page has no password. WhatsApp orders themselves always reach the restaurant's WhatsApp; the
copy in Admin › WhatsApp Orders is only from the same browser. For a multi-device setup, replace the
functions in `data-store.js` with a real backend (e.g. Supabase or Firebase) and add a login.

## Deploy
Upload the whole folder to any static host (Netlify, Vercel, GitHub Pages, cPanel).
`reference/` and `work/` are not needed on the server.

## Third-party
- QR codes: [qrcodejs 1.0.0](https://cdnjs.com/libraries/qrcodejs) from cdnjs (MIT).
- Fonts: Google Fonts (Marcellus, Libre Caslon Text, Allura).
