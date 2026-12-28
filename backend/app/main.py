import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles
from starlette.concurrency import run_in_threadpool

from .admin import setup_admin
from .api import router
from .catalogue import build_bytes
from .collection_content import apply_updates
from .config import get_settings
from .database import Base, SessionLocal, engine

settings = get_settings()
REPO_ROOT = Path(__file__).resolve().parents[2]


def update_content() -> None:
    with SessionLocal() as db:
        apply_updates(db)


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Local / Docker convenience. On Vercel, tables are created once with `python -m app.seed`
    # (see DEPLOY-VERCEL.md) instead of on every cold start.
    if not settings.on_vercel:
        Base.metadata.create_all(engine)
    # One-time content update for a database seeded by an earlier version. Never stops the site from starting.
    try:
        await run_in_threadpool(update_content)
    except Exception:
        logging.getLogger("uvicorn.error").exception("Content update skipped")
    yield


app = FastAPI(
    title="AnnE Enterprises API",
    description="uPVC windows & doors – public website API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url=None,
    openapi_url="/api/openapi.json",
)

# On Vercel the website and API share one domain, so CORS is only needed for local dev or a split setup.
if settings.cors_list and (not settings.on_vercel or os.getenv("CORS_ORIGINS")):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(router)


@app.get("/api/health", tags=["meta"])
def health():
    return {"status": "ok"}


# Brochure PDF, generated from the catalogue on request (serverless disks are temporary).
# Cached at the CDN for an hour, so the database is not hit on every download.
@app.get("/api/catalogue.pdf", tags=["meta"])
@app.get("/uploads/anne-catalogue.pdf", include_in_schema=False)  # old seeded link
async def catalogue_pdf():
    pdf = await run_in_threadpool(build_bytes)
    return Response(pdf, media_type="application/pdf", headers={
        "Content-Disposition": 'inline; filename="anne-catalogue.pdf"',
        "Cache-Control": "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400",
    })


# Local uploads folder (Docker / local dev). On Vercel, media lives in Vercel Blob with its own URLs.
if not settings.use_blob and not settings.on_vercel:
    Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")
else:
    @app.get("/uploads/{name:path}", include_in_schema=False)
    def no_local_uploads(name: str):
        raise HTTPException(404, "File not found. Media is stored in Vercel Blob; use the URL from the Media library.")

setup_admin(app)


# Serve the built React app (frontend/dist) from the same app: on Vercel the files are put on the CDN,
# and unknown paths such as /product/xyz fall back to index.html for client-side routing.
dist = Path(os.getenv("FRONTEND_DIST") or REPO_ROOT / "frontend" / "dist")
if (dist / "index.html").is_file():
    app.frontend("/", directory=dist.resolve())
