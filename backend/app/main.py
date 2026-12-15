import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .admin import setup_admin
from .api import router
from .config import get_settings
from .database import Base, engine

settings = get_settings()
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)  # simple bootstrap; use Alembic once the schema settles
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
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(router)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")
setup_admin(app)


@app.get("/api/health", tags=["meta"])
def health():
    return {"status": "ok"}


# Optional: serve the built React app from the same server (FRONTEND_DIST=../frontend/dist)
dist = os.getenv("FRONTEND_DIST")
if dist and Path(dist).is_dir():
    dist_path = Path(dist).resolve()
    app.mount("/assets", StaticFiles(directory=dist_path / "assets"), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa(full_path: str):
        if full_path.startswith(("api/", "admin", "uploads/")):
            raise HTTPException(404)
        candidate = (dist_path / full_path).resolve()
        if full_path and candidate.is_file() and dist_path in candidate.parents:
            return FileResponse(candidate)
        return FileResponse(dist_path / "index.html")
