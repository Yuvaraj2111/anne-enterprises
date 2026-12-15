"""Media storage: Vercel Blob in production, the local uploads/ folder in Docker / local dev."""
from pathlib import Path

from .config import get_settings

settings = get_settings()
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif"}
BLOB_PREFIX = "media/"


async def save(name: str, data: bytes, content_type: str | None = None) -> str:
    """Store a file and return its public URL."""
    if settings.use_blob:
        from vercel import blob

        res = await blob.put_blob(BLOB_PREFIX + name, data, access="public", content_type=content_type,
                                  add_random_suffix=False)
        return res.url
    if settings.on_vercel:
        raise RuntimeError("no Blob store is connected. In Vercel open Storage, create a Blob store "
                           "and connect it to this project, then redeploy.")
    folder = Path(settings.upload_dir)
    folder.mkdir(parents=True, exist_ok=True)
    (folder / name).write_bytes(data)
    return f"{settings.public_base_url}/uploads/{name}"


async def list_files() -> list[dict]:
    """Newest first: name, url, is_image, kb."""
    items = []
    if settings.use_blob:
        from vercel import blob

        async for b in blob.query_blobs(prefix=BLOB_PREFIX):
            name = b.pathname.removeprefix(BLOB_PREFIX)
            items.append({"name": name, "url": b.url, "kb": round(b.size / 1024), "_t": b.uploaded_at.timestamp(),
                          "is_image": Path(name).suffix.lower() in IMAGE_EXTS})
    else:
        folder = Path(settings.upload_dir)
        if folder.is_dir():
            for p in folder.iterdir():
                if p.is_file() and not p.name.startswith("."):
                    st = p.stat()
                    items.append({"name": p.name, "url": f"{settings.public_base_url}/uploads/{p.name}",
                                  "kb": round(st.st_size / 1024), "_t": st.st_mtime,
                                  "is_image": p.suffix.lower() in IMAGE_EXTS})
    items.sort(key=lambda i: i["_t"], reverse=True)
    return items
