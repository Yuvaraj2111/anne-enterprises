# Deploy AnnE Enterprises on Vercel

The whole site (React website, FastAPI API, admin panel at `/admin`) deploys as **one Vercel project**:

| Piece | Where it runs on Vercel |
|---|---|
| React website (`frontend/`) | Built during deploy, files served from Vercel's CDN |
| API + admin (`backend/app`) | One Python function (FastAPI) |
| Database | Neon Postgres, added from the Vercel Marketplace (`DATABASE_URL`) |
| Uploaded photos / PDFs | Vercel Blob (the function's disk is temporary) |
| Brochure PDF | Generated live at `/api/catalogue.pdf` and cached for an hour |

Docker Compose still works exactly as before for local use.

> **Plan note:** Vercel's free *Hobby* plan is for personal, non-commercial sites. A business website
> should run on the *Pro* plan. Neon and Blob both have free tiers to start with.

---

## Step 1. Put the code on GitHub

Unzip the project, then from inside the `anne-enterprises` folder:

```bash
git init
git add .
git commit -m "AnnE Enterprises website"
git branch -M main
git remote add origin https://github.com/<your-account>/anne-enterprises.git
git push -u origin main
```

(Create the empty repository on github.com first. Keep it private if you like; Vercel can read private repos.)

## Step 2. Import the project into Vercel

1. Go to <https://vercel.com/new> and sign in with GitHub.
2. Pick the `anne-enterprises` repository and click **Import**.
3. On the configure screen:
   - **Root Directory:** leave as `./` (the repository root).
   - **Framework Preset:** **FastAPI** (it should be picked automatically from `pyproject.toml`; if it says "Other", choose FastAPI).
   - **Build and Output Settings:** leave everything empty. The build is defined in `pyproject.toml`
     (`scripts/vercel-build.sh` builds the React site).
4. Open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `SECRET_KEY` | a long random string (run `python -c "import secrets; print(secrets.token_urlsafe(48))"`) |
   | `ADMIN_USERNAME` | the admin login name you want |
   | `ADMIN_PASSWORD` | a strong password |

5. Click **Deploy**. The first deploy can fail or show errors on pages because there is no database yet. That is expected; carry on.

## Step 3. Add the database (Neon Postgres)

1. In your Vercel project, open the **Storage** tab, click **Create Database**, choose **Neon** (Serverless Postgres), and follow the prompts. Pick a region close to your visitors (for India, Singapore or Mumbai if offered).
2. When asked, **connect it to the project** for all environments (Production, Preview, Development).
3. Vercel adds `DATABASE_URL` (pooled, used by the website) and `DATABASE_URL_UNPOOLED` (direct, used for setup) to the project. No code change is needed; the app converts the URL format itself.

## Step 4. Add file storage (Vercel Blob)

1. Still in **Storage**, click **Create** → **Blob**. Choose **Public** access (website images must be viewable by everyone).
2. Connect it to the project for all environments. Vercel adds the Blob credentials (`BLOB_READ_WRITE_TOKEN` and/or `BLOB_STORE_ID`).

## Step 5. Create the tables and starter content (one time)

Run the seed script once from your own computer against the Neon database.

1. In Vercel, go to **Settings → Environment Variables**, find `DATABASE_URL_UNPOOLED`, and copy its value
   (or copy the *direct* connection string from the Neon dashboard).
2. On your computer (Python 3.12+):

   ```bash
   cd anne-enterprises/backend
   python -m venv .venv
   source .venv/bin/activate            # Windows: .venv\Scripts\activate
   pip install -r requirements.txt

   # macOS / Linux
   DATABASE_URL="paste-the-unpooled-url-here" python -m app.seed
   # Windows PowerShell
   $env:DATABASE_URL="paste-the-unpooled-url-here"; python -m app.seed
   ```

   You should see `Seeded catalogue, rooms, projects, blog, FAQs, settings.` It only seeds an empty database, so running it again is safe.

## Step 6. Redeploy

Environment variables only apply to new deployments. Go to **Deployments**, open the latest one, click **⋯ → Redeploy**.
(Every `git push` to `main` also deploys automatically from now on.)

## Step 7. Check it works

On your `https://<project>.vercel.app` address:

- [ ] Home page loads, menus show products, and refreshing a deep page like `/product/...` works.
- [ ] `/admin` → log in with your `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
- [ ] Admin → **Media library** → upload a photo → the URL starts with `https://...blob.vercel-storage.com/...`.
- [ ] Submit the enquiry form on the site → it appears under Admin → **Enquiries**.
- [ ] `/download-brochure` → fill the form → the catalogue PDF opens.
- [ ] `/api/docs` shows the API.

## Step 8. Your own domain

Project → **Settings → Domains** → add `yourdomain.com` (and `www`). Vercel shows the DNS records to add at your domain registrar. HTTPS is automatic.

---

## Updating a site that is already live

1. Copy everything inside the `anne-enterprises` folder from the new zip into your repository, replacing the old files.
2. Commit and push. Vercel builds and deploys it.
3. Nothing to run on the database. On its first start the new version updates the starter text for the collection pages
   and adds the `show_projects_stories` setting. Text you edited yourself in the admin is kept.
   If the cards still show the old text, run `python -m app.seed` again as in Step 5 (without `--reset`, which wipes the database).

## Things to know

**Upload size.** Vercel limits a request to 4.5 MB, so the admin Media library accepts files up to **4 MB** on Vercel.
For bigger files (videos, large PDFs), upload with the Vercel CLI and they will show up in the Media library:

```bash
npm i -g vercel
vercel login
vercel link                      # run inside the project folder, pick this project
vercel blob put ./showroom-video.mp4 --access public --pathname media/showroom-video.mp4
```

The command prints the file's URL; paste it into the product/project/brochure field. You can also see and upload files in Vercel under **Storage → your Blob store**.

**Images from your Docker setup.** Files in the old local `uploads/` folder are not moved automatically. Re-upload them in the Media library (or with `vercel blob put`) and update the image URLs in the admin.

**Brochure PDF.** It is built from the current catalogue whenever someone opens `/api/catalogue.pdf`, and Vercel caches it for up to an hour. The old link `/uploads/anne-catalogue.pdf` still works.

**Preview deployments.** Each branch or pull request gets its own preview URL. By default they use the same database as production. If you want previews to have their own copy, enable branching for Preview in the Neon integration settings.

**First request after a quiet period** can take 1–3 seconds while the function starts. After that it is fast.

**Changing the database structure later.** Tables are created by `python -m app.seed`, not when the site starts. If you add new tables/columns later, run the seed (for new tables) or a migration tool like Alembic from your computer with the `DATABASE_URL_UNPOOLED` value.

**Logs and errors.** Project → **Logs** shows every request and Python error.

## What changed in the code for Vercel

| File | Change |
|---|---|
| `pyproject.toml`, `.python-version` (new) | Tells Vercel to deploy FastAPI from `backend/app/main.py`, Python 3.12, and to build the React site first |
| `scripts/vercel-build.sh` (new) | Builds `frontend/dist` during the Vercel build |
| `vercel.json`, `.vercelignore` (new) | Function timeout; keeps Docker files out of the deploy |
| `backend/app/main.py` | Serves the React build (CDN on Vercel, with SPA fallback), live brochure PDF route, no local uploads folder on Vercel, no table creation at startup on Vercel, CORS only when needed |
| `backend/app/storage.py` (new) | Saves/lists media in Vercel Blob, or in `uploads/` when running locally/Docker |
| `backend/app/admin.py`, `templates/media.html` | Media library uses the storage module, 4 MB limit on Vercel, admin works correctly over HTTPS |
| `backend/app/config.py` | Accepts Neon's `postgres://` URL format, reads Blob settings |
| `backend/app/database.py` | Small connection pool suited to serverless |
| `backend/app/catalogue.py` | Can build the PDF in memory |
| `backend/app/seed.py` | Brochure link now `/api/catalogue.pdf` |
| `backend/requirements.txt` | Adds `vercel-blob`; FastAPI 0.168+ |
| `backend/Dockerfile` | No longer pre-builds the PDF file (it is generated live) |
