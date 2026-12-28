import re
import secrets
import uuid
from pathlib import Path

from fastapi import FastAPI
from markupsafe import Markup
from sqladmin import Admin, BaseView, ModelView, expose
from sqladmin.authentication import AuthenticationBackend, login_required
from sqladmin.filters import AllUniqueStringValuesFilter, BooleanFilter
from sqlalchemy import func, select
from starlette.middleware import Middleware
from starlette.requests import Request
from uvicorn.middleware.proxy_headers import ProxyHeadersMiddleware
from wtforms import FloatField

from . import models as m
from . import storage
from .config import get_settings
from .database import SessionLocal, engine

settings = get_settings()
TEMPLATES = str(Path(__file__).parent / "templates")
ALLOWED_UPLOADS = {".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif", ".pdf", ".mp4"}
# Vercel functions accept request bodies up to 4.5 MB, so uploads through the admin are capped at 4 MB there.
# Upload bigger files (videos, large PDFs) straight to the Blob store (see DEPLOY-VERCEL.md).
MAX_UPLOAD_MB = 4 if settings.on_vercel else 25


class AdminAuth(AuthenticationBackend):
    async def login(self, request: Request) -> bool:
        form = await request.form()
        ok = secrets.compare_digest(str(form.get("username", "")), settings.admin_username) and \
            secrets.compare_digest(str(form.get("password", "")), settings.admin_password)
        if ok:
            request.session.update({"admin": settings.admin_username})
        return ok

    async def logout(self, request: Request) -> bool:
        request.session.clear()
        return True

    async def authenticate(self, request: Request) -> bool:
        return request.session.get("admin") == settings.admin_username


def thumb(url_attr: str):
    def fmt(model, _attr):
        url = getattr(model, url_attr, None)
        if not url:
            return "—"
        return Markup(f'<img src="{url}" style="height:40px;border-radius:4px;object-fit:cover">')
    return fmt


class AnneAdmin(Admin):
    @login_required
    async def index(self, request: Request):
        with SessionLocal() as db:
            by_status = dict(db.execute(select(m.Enquiry.status, func.count()).group_by(m.Enquiry.status)).all())
            by_kind = dict(db.execute(select(m.Enquiry.kind, func.count()).group_by(m.Enquiry.kind)).all())
            latest = db.scalars(select(m.Enquiry).order_by(m.Enquiry.created_at.desc()).limit(10)).all()
            counts = {
                "Products": db.scalar(select(func.count()).select_from(m.Product)),
                "Projects": db.scalar(select(func.count()).select_from(m.Project)),
                "Blog posts": db.scalar(select(func.count()).select_from(m.BlogPost)),
                "Showrooms": db.scalar(select(func.count()).select_from(m.Showroom)),
            }
        return await self.templates.TemplateResponse(
            request, "dashboard.html",
            {"by_status": by_status, "by_kind": by_kind, "latest": latest, "counts": counts},
        )


# ------------------------------------------------------------------ catalogue
class ProductLineAdmin(ModelView, model=m.ProductLine):
    name, name_plural, icon, category = "Product line", "Product lines", "fa-solid fa-layer-group", "Catalogue"
    column_list = [m.ProductLine.id, m.ProductLine.name, m.ProductLine.slug, m.ProductLine.sort_order, m.ProductLine.is_active]
    column_sortable_list = [m.ProductLine.name, m.ProductLine.sort_order]
    form_excluded_columns = [m.ProductLine.created_at, m.ProductLine.updated_at, m.ProductLine.categories]


class CategoryAdmin(ModelView, model=m.Category):
    name, name_plural, icon, category = "Category", "Categories", "fa-solid fa-folder-tree", "Catalogue"
    column_list = [m.Category.id, m.Category.name, m.Category.line, m.Category.material, m.Category.sort_order, m.Category.is_active]
    column_searchable_list = [m.Category.name]
    column_sortable_list = [m.Category.name, m.Category.sort_order]
    column_filters = [AllUniqueStringValuesFilter(m.Category.material), BooleanFilter(m.Category.is_active)]
    form_excluded_columns = [m.Category.created_at, m.Category.updated_at, m.Category.products]


class ProductAdmin(ModelView, model=m.Product):
    name, name_plural, icon, category = "Product", "Products", "fa-solid fa-door-open", "Catalogue"
    column_list = [m.Product.id, "image_url", m.Product.name, m.Product.category, m.Product.drawing,
                   m.Product.rate_per_sqft, m.Product.is_featured, m.Product.is_active]
    column_labels = {"image_url": "Photo", "rate_per_sqft": "₹ / sq ft"}
    column_formatters = {"image_url": thumb("image_url")}
    column_searchable_list = [m.Product.name, m.Product.slug]
    column_sortable_list = [m.Product.name, m.Product.sort_order, m.Product.rate_per_sqft]
    column_filters = [BooleanFilter(m.Product.is_featured), BooleanFilter(m.Product.is_active),
                      AllUniqueStringValuesFilter(m.Product.drawing)]
    form_excluded_columns = [m.Product.created_at, m.Product.updated_at]
    form_overrides = {"rate_per_sqft": FloatField}
    form_widget_args = {
        "features": {"rows": 8}, "specs": {"rows": 8}, "colours": {"rows": 4}, "gallery": {"rows": 3},
        "description": {"rows": 6},
    }
    column_descriptions = {
        "drawing": "Line drawing shown when there is no photo: slider, slider-door, casement, tilt-turn, fixed, villa, "
                   "combination, glass-corner, vertical-slider, louver, slide-fold, lift-slide, corner-slider, "
                   "swing, panel, partition, shower, facade, handle, mesh",
        "features": 'JSON list, e.g. [{"title": "Weather sealed", "text": "EPDM gaskets...", "highlight": true}]. '
                    'The first three with "highlight": true are the ticked points on the collection cards.',
        "specs": 'JSON object, e.g. {"Max sash height": "1800 mm"}',
        "colours": 'JSON list, e.g. [{"name": "White", "hex": "#ffffff"}]',
        "image_url": "Paste a URL from Media library (left menu).",
    }
    page_size = 50


class RoomAdmin(ModelView, model=m.Room):
    name, name_plural, icon, category = "Room", "Rooms", "fa-solid fa-couch", "Catalogue"
    column_list = [m.Room.id, m.Room.name, m.Room.slug, m.Room.sort_order]
    form_excluded_columns = [m.Room.created_at, m.Room.updated_at]


# ------------------------------------------------------------------ leads
class EnquiryAdmin(ModelView, model=m.Enquiry):
    name, name_plural, icon, category = "Enquiry", "Enquiries", "fa-solid fa-inbox", "Leads"
    column_list = [m.Enquiry.id, m.Enquiry.created_at, m.Enquiry.kind, m.Enquiry.name, m.Enquiry.phone,
                   m.Enquiry.city, m.Enquiry.persona, m.Enquiry.interest, m.Enquiry.status]
    column_searchable_list = [m.Enquiry.name, m.Enquiry.phone, m.Enquiry.email, m.Enquiry.city]
    column_sortable_list = [m.Enquiry.created_at, m.Enquiry.status, m.Enquiry.kind]
    column_default_sort = (m.Enquiry.created_at, True)
    column_filters = [AllUniqueStringValuesFilter(m.Enquiry.kind), AllUniqueStringValuesFilter(m.Enquiry.status),
                      AllUniqueStringValuesFilter(m.Enquiry.city), AllUniqueStringValuesFilter(m.Enquiry.persona)]
    form_columns = [m.Enquiry.status, m.Enquiry.notes, m.Enquiry.name, m.Enquiry.phone, m.Enquiry.email,
                    m.Enquiry.city, m.Enquiry.pincode, m.Enquiry.persona, m.Enquiry.interest, m.Enquiry.message,
                    m.Enquiry.kind, m.Enquiry.details]
    column_descriptions = {"status": "new / contacted / site-visit / quoted / won / lost"}
    can_create = False
    export_types = ["csv", "json"]
    page_size = 50


# ------------------------------------------------------------------ content
class ProjectAdmin(ModelView, model=m.Project):
    name, name_plural, icon, category = "Project", "Projects", "fa-solid fa-building", "Content"
    column_list = [m.Project.id, "image_url", m.Project.title, m.Project.location, m.Project.segment,
                   m.Project.is_featured, m.Project.is_published]
    column_labels = {"image_url": "Photo"}
    column_formatters = {"image_url": thumb("image_url")}
    form_excluded_columns = [m.Project.created_at, m.Project.updated_at]


class TestimonialAdmin(ModelView, model=m.Testimonial):
    name, name_plural, icon, category = "Testimonial", "Testimonials", "fa-solid fa-quote-left", "Content"
    column_list = [m.Testimonial.id, m.Testimonial.name, m.Testimonial.location, m.Testimonial.rating,
                   m.Testimonial.is_published]
    column_descriptions = {"is_published": "Publish only genuine customer feedback you have permission to show."}
    form_excluded_columns = [m.Testimonial.created_at, m.Testimonial.updated_at]


class BlogAdmin(ModelView, model=m.BlogPost):
    name, name_plural, icon, category = "Blog post", "Blog posts", "fa-solid fa-newspaper", "Content"
    column_list = [m.BlogPost.id, m.BlogPost.title, m.BlogPost.tag, m.BlogPost.published_on, m.BlogPost.is_published]
    column_searchable_list = [m.BlogPost.title]
    column_default_sort = (m.BlogPost.published_on, True)
    form_excluded_columns = [m.BlogPost.created_at, m.BlogPost.updated_at]
    form_widget_args = {"body": {"rows": 22}, "excerpt": {"rows": 3}}
    column_descriptions = {"body": "Blank line = new paragraph. Start a line with '## ' for a heading, '- ' for a bullet."}


class FaqAdmin(ModelView, model=m.Faq):
    name, name_plural, icon, category = "FAQ", "FAQs", "fa-solid fa-circle-question", "Content"
    column_list = [m.Faq.id, m.Faq.question, m.Faq.topic, m.Faq.sort_order, m.Faq.is_active]
    form_excluded_columns = [m.Faq.created_at, m.Faq.updated_at]


class AwardAdmin(ModelView, model=m.Award):
    name, name_plural, icon, category = "Award", "Awards & certifications", "fa-solid fa-award", "Content"
    column_list = [m.Award.id, m.Award.title, m.Award.issuer, m.Award.year, m.Award.is_active]
    form_excluded_columns = [m.Award.created_at, m.Award.updated_at]


class BrochureAdmin(ModelView, model=m.Brochure):
    name, name_plural, icon, category = "Brochure", "Brochures", "fa-solid fa-file-pdf", "Content"
    column_list = [m.Brochure.id, m.Brochure.title, m.Brochure.file_url, m.Brochure.is_active]
    form_excluded_columns = [m.Brochure.created_at, m.Brochure.updated_at]


# ------------------------------------------------------------------ company
class ShowroomAdmin(ModelView, model=m.Showroom):
    name, name_plural, icon, category = "Showroom / dealer", "Showrooms & dealers", "fa-solid fa-location-dot", "Company"
    column_list = [m.Showroom.id, m.Showroom.name, m.Showroom.kind, m.Showroom.city, m.Showroom.phone, m.Showroom.is_active]
    column_searchable_list = [m.Showroom.name, m.Showroom.city]
    column_filters = [AllUniqueStringValuesFilter(m.Showroom.city), AllUniqueStringValuesFilter(m.Showroom.kind)]
    form_excluded_columns = [m.Showroom.created_at, m.Showroom.updated_at]
    form_overrides = {"latitude": FloatField, "longitude": FloatField}


class JobAdmin(ModelView, model=m.JobOpening):
    name, name_plural, icon, category = "Job opening", "Careers", "fa-solid fa-briefcase", "Company"
    column_list = [m.JobOpening.id, m.JobOpening.title, m.JobOpening.department, m.JobOpening.location, m.JobOpening.is_active]
    form_excluded_columns = [m.JobOpening.created_at, m.JobOpening.updated_at]


class SettingAdmin(ModelView, model=m.SiteSetting):
    name, name_plural, icon, category = "Setting", "Site settings", "fa-solid fa-sliders", "Company"
    column_list = [m.SiteSetting.key, m.SiteSetting.label, m.SiteSetting.value]
    column_searchable_list = [m.SiteSetting.key, m.SiteSetting.label]
    column_descriptions = {"value": "For show_ settings, type true to show the page or false to hide it."}
    form_excluded_columns = [m.SiteSetting.created_at, m.SiteSetting.updated_at]
    page_size = 100


class MediaLibrary(BaseView):
    name = "Media library"
    icon = "fa-solid fa-images"

    @expose("/media", methods=["GET", "POST"])
    async def media(self, request: Request):
        error = uploaded = None
        if request.method == "POST":
            form = await request.form()
            f = form.get("file")
            if not f or not getattr(f, "filename", ""):
                error = "Choose a file first."
            else:
                ext = Path(f.filename).suffix.lower()
                data = await f.read()
                if ext not in ALLOWED_UPLOADS:
                    error = f"File type {ext} is not allowed."
                elif len(data) > MAX_UPLOAD_MB * 1024 * 1024:
                    error = f"File is larger than {MAX_UPLOAD_MB} MB."
                else:
                    stem = re.sub(r"[^a-z0-9]+", "-", Path(f.filename).stem.lower()).strip("-")[:50] or "file"
                    name = f"{stem}-{uuid.uuid4().hex[:6]}{ext}"
                    try:
                        uploaded = await storage.save(name, data, getattr(f, "content_type", None))
                    except Exception as exc:  # show storage problems in the page instead of a 500
                        error = f"Upload failed: {exc}"
        try:
            items = await storage.list_files()
        except Exception as exc:
            items, error = [], error or f"Could not list files: {exc}"
        return await self.templates.TemplateResponse(
            request, "media.html",
            {"items": items, "error": error, "uploaded": uploaded, "max_mb": MAX_UPLOAD_MB},
        )


def setup_admin(app: FastAPI) -> Admin:
    admin = AnneAdmin(
        app, engine,
        authentication_backend=AdminAuth(secret_key=settings.secret_key),
        title="AnnE Enterprises · Admin",
        templates_dir=TEMPLATES,
        # Behind Vercel / nginx: trust X-Forwarded-Proto so admin links and assets use https
        middlewares=[Middleware(ProxyHeadersMiddleware, trusted_hosts="*")],
    )
    for view in (EnquiryAdmin, ProductLineAdmin, CategoryAdmin, ProductAdmin, RoomAdmin, ProjectAdmin,
                 TestimonialAdmin, BlogAdmin, FaqAdmin, AwardAdmin, BrochureAdmin, ShowroomAdmin, JobAdmin,
                 SettingAdmin, MediaLibrary):
        admin.add_view(view)
    return admin
