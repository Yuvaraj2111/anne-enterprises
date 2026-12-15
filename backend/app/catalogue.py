"""Build a simple product catalogue PDF from the database.

The website serves it live at /api/catalogue.pdf (no disk needed, so it works on Vercel).
You can still write a copy to disk with: python -m app.catalogue
"""
from io import BytesIO
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from . import models as m
from .config import get_settings
from .database import SessionLocal

BLUE, AMBER, INK = HexColor("#174A9C"), HexColor("#FFBF00"), HexColor("#1B2233")


def build(path) -> object:
    """Write the PDF to a file path or a binary file-like object."""
    W, H = A4
    c = canvas.Canvas(str(path) if isinstance(path, Path) else path, pagesize=A4)
    c.setTitle("AnnE Enterprises – Product catalogue")
    # cover
    c.setFillColor(BLUE); c.rect(0, 0, W, H, fill=1, stroke=0)
    c.setFillColor(AMBER); c.rect(W - 120, 0, 120, 160, fill=1, stroke=0)
    c.setFillColor(HexColor("#FFFFFF"))
    c.setFont("Helvetica-Bold", 44); c.drawString(50, H - 160, "AnnE")
    c.setFont("Helvetica", 16); c.drawString(52, H - 186, "ENTERPRISES  ·  uPVC windows & doors")
    c.setFont("Helvetica-Bold", 28); c.drawString(50, 260, "Product catalogue")
    c.setFont("Helvetica", 12); c.drawString(50, 236, "Windows · Doors · Partitions · Facade · Accessories")
    c.showPage()

    with SessionLocal() as db:
        lines = db.scalars(select(m.ProductLine).where(m.ProductLine.is_active).order_by(m.ProductLine.sort_order)
                           .options(selectinload(m.ProductLine.categories).selectinload(m.Category.products))).all()
        y = H - 60

        def need(space):
            nonlocal y
            if y < space + 50:
                c.showPage(); y = H - 60

        for line in lines:
            need(120)
            c.setFillColor(BLUE); c.setFont("Helvetica-Bold", 22); c.drawString(50, y, line.name); y -= 18
            c.setFillColor(INK); c.setFont("Helvetica", 10); c.drawString(50, y, line.tagline or ""); y -= 24
            for cat in line.categories:
                need(80)
                c.setFillColor(AMBER); c.rect(50, y - 3, 4, 14, fill=1, stroke=0)
                c.setFillColor(INK); c.setFont("Helvetica-Bold", 13); c.drawString(60, y, f"{cat.name}  ({cat.material or ''})"); y -= 18
                for p in cat.products:
                    need(30)
                    c.setFont("Helvetica-Bold", 10); c.drawString(70, y, p.name)
                    c.setFont("Helvetica", 9); c.drawString(250, y, (p.tagline or "")[:70]); y -= 15
                y -= 8
            y -= 14
    c.setFont("Helvetica", 8); c.setFillColor(INK)
    c.drawString(50, 30, "Specifications are indicative. Final details are confirmed after site measurement.")
    c.save()
    return path


def build_bytes() -> bytes:
    buf = BytesIO()
    build(buf)
    return buf.getvalue()


if __name__ == "__main__":
    out = Path(get_settings().upload_dir) / "anne-catalogue.pdf"
    out.parent.mkdir(parents=True, exist_ok=True)
    print("Wrote", build(out))
