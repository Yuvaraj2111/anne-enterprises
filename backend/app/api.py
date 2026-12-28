from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from . import models as m
from . import schemas as s
from .collection_content import FLAGS
from .database import get_db

router = APIRouter(prefix="/api", tags=["public"])

MATERIAL_RATES = {"upvc": 650.0, "aluminium": 950.0, "wood": 1300.0, "glass": 1100.0}
GLASS_FACTOR = {"single": 1.0, "toughened": 1.12, "laminated": 1.25, "dgu": 1.32}
GLASS_LABEL = {"single": "5 mm clear", "toughened": "Toughened", "laminated": "Laminated", "dgu": "Double glazed (DGU)"}


def card(p: m.Product) -> s.ProductCard:
    c = s.ProductCard.model_validate(p)
    c.category_slug = p.category.slug
    c.category_name = p.category.name
    c.material = p.category.material
    c.highlights = [f["title"] for f in p.features or [] if isinstance(f, dict) and f.get("highlight") and f.get("title")][:3]
    return c


def active_products():
    return (
        select(m.Product)
        .join(m.Category)
        .join(m.ProductLine)
        .where(m.Product.is_active, m.Category.is_active, m.ProductLine.is_active)
        .options(selectinload(m.Product.category))
    )


def flag(db: Session, key: str) -> bool:
    """An on/off switch from Site settings. A missing or empty row uses the default in FLAGS."""
    value = db.scalar(select(m.SiteSetting.value).where(m.SiteSetting.key == key))
    return (value or FLAGS[key][0]).strip().lower() in {"true", "1", "yes", "on"}


# ---------------------------------------------------------------- site / navigation
@router.get("/settings")
def site_settings(db: Session = Depends(get_db)) -> dict[str, str | None]:
    out = {row.key: row.value for row in db.scalars(select(m.SiteSetting)) if not row.key.startswith("_")}
    out.update({key: "true" if flag(db, key) else "false" for key in FLAGS})
    return out


@router.get("/nav", response_model=list[s.LineOut])
def navigation(db: Session = Depends(get_db)):
    """Product lines with their categories – powers the mega menu."""
    lines = db.scalars(
        select(m.ProductLine)
        .where(m.ProductLine.is_active)
        .order_by(m.ProductLine.sort_order)
        .options(selectinload(m.ProductLine.categories))
    ).all()
    out = []
    for line in lines:
        o = s.LineOut.model_validate(line)
        o.categories = [s.CategoryBrief.model_validate(c) for c in line.categories if c.is_active]
        out.append(o)
    return out


# ---------------------------------------------------------------- catalogue
@router.get("/lines/{slug}", response_model=s.LineDetail)
def line_detail(slug: str, db: Session = Depends(get_db)):
    line = db.scalar(
        select(m.ProductLine)
        .where(m.ProductLine.slug == slug, m.ProductLine.is_active)
        .options(selectinload(m.ProductLine.categories).selectinload(m.Category.products))
    )
    if not line:
        raise HTTPException(404, "Product line not found")
    out = s.LineDetail.model_validate(line)
    out.categories = []
    for c in line.categories:
        if not c.is_active:
            continue
        co = s.CategoryOut.model_validate(c)
        co.products = [card(p) for p in c.products if p.is_active]
        out.categories.append(co)
    return out


@router.get("/categories/{slug}", response_model=s.CategoryOut)
def category_detail(slug: str, db: Session = Depends(get_db)):
    c = db.scalar(
        select(m.Category)
        .where(m.Category.slug == slug, m.Category.is_active)
        .options(selectinload(m.Category.products), selectinload(m.Category.line))
    )
    if not c:
        raise HTTPException(404, "Category not found")
    out = s.CategoryOut.model_validate(c)
    out.products = [card(p) for p in c.products if p.is_active]
    return out


@router.get("/products", response_model=list[s.ProductCard])
def list_products(
    line: str | None = None,
    category: str | None = None,
    material: str | None = None,
    room: str | None = None,
    featured: bool | None = None,
    q: str | None = Query(None, max_length=80),
    limit: int = Query(60, le=200),
    db: Session = Depends(get_db),
):
    stmt = active_products()
    if line:
        stmt = stmt.where(m.ProductLine.slug == line)
    if category:
        stmt = stmt.where(m.Category.slug == category)
    if material:
        stmt = stmt.where(func.lower(m.Category.material) == material.lower())
    if room:
        stmt = stmt.where(m.Product.rooms.any(m.Room.slug == room))
    if featured is not None:
        stmt = stmt.where(m.Product.is_featured == featured)
    if q:
        like = f"%{q}%"
        stmt = stmt.where(or_(m.Product.name.ilike(like), m.Product.tagline.ilike(like), m.Category.name.ilike(like)))
    stmt = stmt.order_by(m.ProductLine.sort_order, m.Category.sort_order, m.Product.sort_order).limit(limit)
    return [card(p) for p in db.scalars(stmt).unique()]


@router.get("/products/{slug}", response_model=s.ProductDetail)
def product_detail(slug: str, db: Session = Depends(get_db)):
    p = db.scalar(
        active_products()
        .where(m.Product.slug == slug)
        .options(selectinload(m.Product.rooms), selectinload(m.Product.category).selectinload(m.Category.line))
    )
    if not p:
        raise HTTPException(404, "Product not found")
    out = s.ProductDetail.model_validate(p)
    out.line_slug = p.category.line.slug
    out.line_name = p.category.line.name
    siblings = db.scalars(
        active_products().where(m.Product.category_id == p.category_id, m.Product.id != p.id).limit(4)
    ).all()
    out.related = [card(x) for x in siblings]
    return out


@router.get("/rooms", response_model=list[s.RoomOut])
def rooms(db: Session = Depends(get_db)):
    return db.scalars(select(m.Room).order_by(m.Room.sort_order)).all()


@router.get("/rooms/{slug}", response_model=s.RoomDetail)
def room_detail(slug: str, db: Session = Depends(get_db)):
    r = db.scalar(
        select(m.Room).where(m.Room.slug == slug).options(
            selectinload(m.Room.products).selectinload(m.Product.category)
        )
    )
    if not r:
        raise HTTPException(404, "Room not found")
    out = s.RoomDetail.model_validate(r)
    out.products = [card(p) for p in r.products if p.is_active]
    return out


# ---------------------------------------------------------------- content
@router.get("/projects", response_model=list[s.ProjectOut])
def projects(featured: bool | None = None, segment: str | None = None, db: Session = Depends(get_db)):
    if not flag(db, "show_projects_stories"):
        return []
    stmt = select(m.Project).where(m.Project.is_published)
    if featured is not None:
        stmt = stmt.where(m.Project.is_featured == featured)
    if segment:
        stmt = stmt.where(m.Project.segment == segment)
    return db.scalars(stmt.order_by(m.Project.sort_order, m.Project.id.desc())).all()


@router.get("/testimonials", response_model=list[s.TestimonialOut])
def testimonials(db: Session = Depends(get_db)):
    if not flag(db, "show_projects_stories"):
        return []
    return db.scalars(
        select(m.Testimonial).where(m.Testimonial.is_published).order_by(m.Testimonial.sort_order)
    ).all()


@router.get("/blog", response_model=list[s.BlogCard])
def blog(tag: str | None = None, limit: int = Query(30, le=100), db: Session = Depends(get_db)):
    stmt = select(m.BlogPost).where(m.BlogPost.is_published)
    if tag:
        stmt = stmt.where(m.BlogPost.tag == tag)
    return db.scalars(stmt.order_by(m.BlogPost.published_on.desc().nullslast()).limit(limit)).all()


@router.get("/blog/{slug}", response_model=s.BlogDetail)
def blog_post(slug: str, db: Session = Depends(get_db)):
    post = db.scalar(select(m.BlogPost).where(m.BlogPost.slug == slug, m.BlogPost.is_published))
    if not post:
        raise HTTPException(404, "Post not found")
    return post


@router.get("/showrooms", response_model=list[s.ShowroomOut])
def showrooms(city: str | None = None, kind: str | None = None, db: Session = Depends(get_db)):
    stmt = select(m.Showroom).where(m.Showroom.is_active)
    if city:
        stmt = stmt.where(func.lower(m.Showroom.city) == city.lower())
    if kind:
        stmt = stmt.where(m.Showroom.kind == kind)
    return db.scalars(stmt.order_by(m.Showroom.city, m.Showroom.name)).all()


@router.get("/showrooms/cities", response_model=list[str])
def showroom_cities(db: Session = Depends(get_db)):
    return db.scalars(select(m.Showroom.city).where(m.Showroom.is_active).distinct().order_by(m.Showroom.city)).all()


@router.get("/faqs", response_model=list[s.FaqOut])
def faqs(topic: str | None = None, db: Session = Depends(get_db)):
    stmt = select(m.Faq).where(m.Faq.is_active)
    if topic:
        stmt = stmt.where(m.Faq.topic == topic)
    return db.scalars(stmt.order_by(m.Faq.sort_order)).all()


@router.get("/awards", response_model=list[s.AwardOut])
def awards(db: Session = Depends(get_db)):
    return db.scalars(select(m.Award).where(m.Award.is_active).order_by(m.Award.year.desc().nullslast())).all()


@router.get("/jobs", response_model=list[s.JobOut])
def jobs(db: Session = Depends(get_db)):
    return db.scalars(select(m.JobOpening).where(m.JobOpening.is_active).order_by(m.JobOpening.id.desc())).all()


@router.get("/brochures", response_model=list[s.BrochureOut])
def brochures(db: Session = Depends(get_db)):
    return db.scalars(select(m.Brochure).where(m.Brochure.is_active).order_by(m.Brochure.sort_order)).all()


# ---------------------------------------------------------------- leads
def save_enquiry(db: Session, data: s.EnquiryIn, request: Request | None = None, **extra) -> m.Enquiry:
    if data.website:  # honeypot tripped – pretend success, store nothing useful
        raise HTTPException(400, "Invalid submission")
    payload = data.model_dump(exclude={"website"})
    payload.update(extra)
    details = payload.get("details") or {}
    if request is not None:
        details["user_agent"] = request.headers.get("user-agent", "")[:200]
    payload["details"] = details
    enquiry = m.Enquiry(**payload)
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return enquiry


@router.post("/enquiries", response_model=s.EnquiryAck, status_code=201)
def create_enquiry(data: s.EnquiryIn, request: Request, db: Session = Depends(get_db)):
    e = save_enquiry(db, data, request)
    return s.EnquiryAck(
        id=e.id, created_at=e.created_at,
        message="Thank you! Our team will call you within one working day.",
    )


@router.post("/estimate", response_model=s.EstimateOut)
def estimate(data: s.EstimateIn, request: Request, db: Session = Depends(get_db)):
    slugs = {i.product_slug for i in data.items}
    products = {
        p.slug: p for p in db.scalars(active_products().where(m.Product.slug.in_(slugs)))
    }
    lines, total_low, total_high, total_area = [], 0.0, 0.0, 0.0
    for item in data.items:
        p = products.get(item.product_slug)
        if not p:
            raise HTTPException(422, f"Unknown product: {item.product_slug}")
        area = item.width_mm * item.height_mm / 92903.04 * item.quantity  # mm² → sq ft
        rate = p.rate_per_sqft or MATERIAL_RATES.get((p.category.material or "").lower(), 800.0)
        rate *= GLASS_FACTOR[data.glass]
        if data.mesh:
            rate *= 1.08
        base = area * rate * 1.06  # +6% installation & sealing
        low, high = base * 0.9, base * 1.12
        lines.append(s.EstimateLine(product=p.name, quantity=item.quantity, area_sqft=round(area, 1),
                                    low=round(low, -2), high=round(high, -2)))
        total_low += low
        total_high += high
        total_area += area

    enquiry_id = None
    if data.contact:
        contact = data.contact.model_copy(update={"kind": "estimate"})
        contact.details = {
            "items": [i.model_dump() for i in data.items],
            "glass": GLASS_LABEL[data.glass],
            "mesh": data.mesh,
            "estimate_low": round(total_low, -2),
            "estimate_high": round(total_high, -2),
        }
        contact.interest = contact.interest or ", ".join(sorted({li.product for li in lines}))
        enquiry_id = save_enquiry(db, contact, request).id

    return s.EstimateOut(
        lines=lines,
        total_area_sqft=round(total_area, 1),
        low=round(total_low, -2),
        high=round(total_high, -2),
        enquiry_id=enquiry_id,
        note="Indicative range for supply and installation, excluding GST. "
        "Final price is confirmed after a free site measurement.",
    )


@router.post("/brochures/request", response_model=s.BrochureLinks)
def request_brochures(data: s.BrochureRequest, request: Request, db: Session = Depends(get_db)):
    items = db.scalars(select(m.Brochure).where(m.Brochure.id.in_(data.brochure_ids), m.Brochure.is_active)).all()
    if not items:
        raise HTTPException(404, "No brochures found")
    contact = data.contact.model_copy(update={"kind": "brochure"})
    contact.interest = ", ".join(b.title for b in items)[:255]
    save_enquiry(db, contact, request)
    return s.BrochureLinks(files=[{"title": b.title, "url": b.file_url} for b in items])
