# AnnE Enterprises — Website, API & Admin

A full website for **AnnE Enterprises (uPVC windows & doors)**, with its own navy and amber design built around your logo colours (#174A9C blue and #FFBF00 amber).

| Part | Tech | Folder |
|---|---|---|
| Public website | React 18 + Vite + React Router | `frontend/` |
| REST API | FastAPI + SQLAlchemy 2 | `backend/app/api.py` |
| Admin panel | SQLAdmin (served by FastAPI at `/admin`) | `backend/app/admin.py` |
| Database | PostgreSQL 16 | via `DATABASE_URL` |

---

## What's included (mapped to the Fenesta site)

| Fenesta feature | AnnE version |
|---|---|
| All collections on one page | `/collection` |
| Mega menu: Windows / Doors / Partitions / Facade / Protec / Accessories | `/collection/:line` and `/collection/:line/:category`, generated from the DB |
| Product pages | `/product/:slug`: drawing or photo gallery, features, specs table, colour swatches, rooms, enquiry form, related products |
| Shop by room | `/by-room/:slug`: planning tips and recommended products |
| "Begin your journey" (Architect / Homeowner / Builder) | `/for/architect`, `/for/homeowner`, `/for/builder` |
| From first visit to final fit (8 steps) | Interactive process section on the home page and on `/the-anne-difference` |
| Bespoke projects carousel | Home carousel and `/projects-stories` with segment filters |
| Customer stories | Testimonials (shown only when published in the admin) |
| Book a consultation | `/enquire-now` |
| Get a quick estimate | `/enquire-now?tab=estimate`: a live price calculator (sizes × rate × glass × mesh) that saves the lead |
| Locate us / Signature studio | `/locate-us`: city filter, map, directions, "book a visit" form |
| Download brochure | `/download-brochure`: brochure links appear after the visitor fills in a form; a catalogue PDF is generated automatically |
| Who we are / presence / awards / sustainability | `/who-we-are` |
| The Fenesta Difference | `/the-anne-difference` |
| Blog | `/blog`, `/blog/:slug` |
| Careers | `/careers`: openings and an application form |
| Sticky side rail (consult, locate, brochure, call) | Right-side rail on desktop, bottom bar on mobile, plus WhatsApp |
| Privacy policy, 404 | Included |

Every form (consultation, estimate, brochure, studio visit, career) saves to the **Enquiries** table. Leads appear on the admin dashboard and can be filtered, updated (`new → contacted → won/lost`) and exported to CSV.

### Home page door
The home page opens with a closed sliding door. Clicking it (or scrolling down) slides it open to show the headline and buttons. The code is in `frontend/src/components/DoorHero.jsx`.

### Projects & Stories switch
The Projects & Stories page, its menu and footer links, the home page projects section and customer stories are **hidden**. To show them again, open Admin → Company → **Site settings**, edit `show_projects_stories` and change its value from `false` to `true`. No redeploy is needed. While it is hidden, Blog, For architects and For builders are listed under Who We Are.

### Images
The seven uPVC windows, the collection headers and the home page use pictures cut from the design images you supplied (`frontend/public/images/collection/`, listed in `frontend/src/collection.js`). They were small and have been enlarged, so replace them with your original photos when you can. A photo set in the admin always wins over these.

Everything else shows a built-in **line drawing** until you upload a photo. To use photos:
1. In the admin, open **Media library** and upload a photo.
2. Copy its URL into the `Image url` field of a product, category, room, project or blog post.

---

## Hosting on Vercel

See **[DEPLOY-VERCEL.md](DEPLOY-VERCEL.md)** for step-by-step instructions (one Vercel project, Neon Postgres, Vercel Blob for uploads).

## Quick start (Docker, recommended)

```bash
docker compose up --build
```

* Website: http://localhost:8080
* Admin: http://localhost:8080/admin (login `admin` / `admin123`; change these first, see below)
* API docs: http://localhost:8080/api/docs (or http://localhost:8000/api/docs when running locally)

The first start creates the tables and seeds the catalogue. The catalogue PDF is generated live at `/api/catalogue.pdf`.

## Local development (without Docker)

**1. PostgreSQL**
```sql
CREATE USER anne PASSWORD 'anne';
CREATE DATABASE anne OWNER anne;
```

**2. Backend**
```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                   # then edit values
python -m app.seed                                     # tables + starter content (use --reset to wipe)
uvicorn app.main:app --reload --port 8000
```

**3. Frontend**
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173 (proxies /api, /admin, /uploads to :8000)
```

### Single-server production option
Build the frontend (`npm run build`), then start FastAPI with `FRONTEND_DIST=../frontend/dist`. FastAPI then serves the website, API, admin and uploads from one process. You can also host `frontend/dist` on any static host or CDN and set `VITE_API_URL=https://your-api-domain` at build time.

---

## Admin panel guide (`/admin`)

| Menu | Use it for |
|---|---|
| **Dashboard** | Lead counts by status and type, plus the latest 10 enquiries |
| Leads → **Enquiries** | All form submissions: filter by type, status, city or persona; add notes; export CSV/JSON |
| Company → **Site settings** → `show_projects_stories` | `true` shows Projects & Stories, `false` hides it |
| Catalogue → **Product lines / Categories / Products / Rooms** | Everything in the mega menu and product pages. `rate_per_sqft` drives the estimator. `features`, `specs` and `colours` are JSON (examples shown under each field) |
| Content → **Projects, Testimonials, Blog posts, FAQs, Awards, Brochures** | Site content. Blog body: blank line = paragraph, `## ` = heading, `- ` = bullet |
| Company → **Showrooms & dealers, Careers, Site settings** | Addresses and map pins, job openings, and phone, WhatsApp, email, address, hours, hero text, stats and social links |
| **Media library** | Upload photos, PDFs and videos, then copy their URLs |

## Before you go live (checklist)

- [ ] Set a strong `ADMIN_PASSWORD` and a random `SECRET_KEY`.
- [ ] **Site settings:** replace the placeholder phone (`+91 00000 00000`), WhatsApp number, email and address. Check the stats (10+ years, 1,000+ homes, 12 cities) are true.
- [ ] **Showrooms:** enter the real studio address and map coordinates.
- [ ] **Projects:** the 5 seeded projects are *samples*. Replace them with your real work, or untick "Is published".
- [ ] **Testimonials:** add only genuine customer feedback you have permission to use (the section stays hidden until one is published).
- [ ] **Awards:** add real certifications (the section stays hidden when empty).
- [ ] **Careers:** the two seeded openings are inactive; activate or edit them as needed.
- [ ] **Estimator rates:** adjust `rate_per_sqft` per product to match your actual pricing.
- [ ] Have the privacy policy and terms of use reviewed for your business.
- [ ] **Logo:** the logo is rebuilt from your SVG. Your file uses the Heavitas and Glacial Indifference fonts as live text, which most visitors won't have installed. For a pixel-exact logo, export it from Illustrator with *Type → Create Outlines* and send it over, or replace `frontend/src/components/Logo.jsx`. Also check the tagline: the outlined text in your file reads "uPVC windows & door" (no "s"). The site uses "upvc windows & doors".

## API overview

`GET /api/nav · /api/settings · /api/lines/{slug} · /api/categories/{slug} · /api/products?line=&category=&material=&room=&featured=&q= · /api/products/{slug} · /api/rooms · /api/rooms/{slug} · /api/projects · /api/testimonials · /api/blog · /api/blog/{slug} · /api/showrooms?city= · /api/showrooms/cities · /api/faqs · /api/awards · /api/jobs · /api/brochures`

`POST /api/enquiries` (all lead forms) · `POST /api/estimate` (price range, plus an optional lead) · `POST /api/brochures/request` (returns file links and saves the lead)

Forms include a hidden honeypot field to block simple spam bots. For production, also add rate limiting at your proxy (for example nginx `limit_req`).

## Project structure

```
anne-enterprises/
├── docker-compose.yml
├── backend/
│   ├── app/
│   │   ├── main.py         FastAPI app, CORS, uploads, optional SPA serving
│   │   ├── models.py       SQLAlchemy models (PostgreSQL JSONB)
│   │   ├── schemas.py      Pydantic schemas
│   │   ├── api.py          Public REST API + estimator
│   │   ├── admin.py        SQLAdmin views, auth, dashboard, media library
│   │   ├── seed.py         Catalogue + starter content
│   │   ├── collection_content.py  Collection card copy, on/off switches, one-time content update
│   │   ├── catalogue.py    Generates the brochure PDF from the DB
│   │   └── templates/      Admin dashboard & media pages
│   └── Dockerfile
└── frontend/
    ├── src/
    │   ├── components/     Layout (header, mega menu, rail, footer), Logo, Drawing, Art, ui
    │   ├── pages/          Home, Catalogue, Enquire (estimator, brochures, locate), Company pages
    │   └── styles.css      Design system
    ├── nginx.conf
    └── Dockerfile
```
