from datetime import date, datetime
from typing import Any

from typing import Annotated

from pydantic import BaseModel, BeforeValidator, ConfigDict, EmailStr, Field, field_validator

# Admin JSON fields may come back as {} / null when left empty – normalise them.
JList = Annotated[list, BeforeValidator(lambda v: v if isinstance(v, list) else [])]
JDict = Annotated[dict, BeforeValidator(lambda v: v if isinstance(v, dict) else {})]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class RoomBrief(ORM):
    id: int
    name: str
    slug: str


class ProductCard(ORM):
    id: int
    name: str
    slug: str
    tagline: str | None
    drawing: str
    image_url: str | None
    is_featured: bool
    category_slug: str | None = None
    category_name: str | None = None
    material: str | None = None
    highlights: list[str] = []


class CategoryBrief(ORM):
    id: int
    name: str
    slug: str
    material: str | None
    tagline: str | None
    image_url: str | None


class CategoryOut(CategoryBrief):
    description: str | None
    products: list[ProductCard] = []


class LineOut(ORM):
    id: int
    name: str
    slug: str
    tagline: str | None
    description: str | None
    image_url: str | None
    categories: list[CategoryBrief] = []


class LineDetail(LineOut):
    categories: list[CategoryOut] = []


class ProductDetail(ORM):
    id: int
    name: str
    slug: str
    tagline: str | None
    description: str | None
    drawing: str
    image_url: str | None
    gallery: JList
    features: JList
    specs: JDict
    colours: JList
    seo_title: str | None
    seo_description: str | None
    rooms: list[RoomBrief] = []
    category: CategoryBrief
    line_slug: str | None = None
    line_name: str | None = None
    related: list[ProductCard] = []


class RoomOut(ORM):
    id: int
    name: str
    slug: str
    headline: str | None
    description: str | None
    tips: JList
    image_url: str | None


class RoomDetail(RoomOut):
    products: list[ProductCard] = []


class ProjectOut(ORM):
    id: int
    title: str
    slug: str
    location: str | None
    segment: str | None
    summary: str | None
    products_used: str | None
    image_url: str | None
    year: int | None


class TestimonialOut(ORM):
    id: int
    name: str
    location: str | None
    quote: str
    video_url: str | None
    image_url: str | None
    rating: int


class BlogCard(ORM):
    id: int
    title: str
    slug: str
    excerpt: str | None
    cover_url: str | None
    tag: str | None
    author: str | None
    published_on: date | None


class BlogDetail(BlogCard):
    body: str | None


class ShowroomOut(ORM):
    id: int
    name: str
    kind: str
    address: str
    city: str
    state: str | None
    pincode: str | None
    phone: str | None
    email: str | None
    hours: str | None
    latitude: float | None
    longitude: float | None


class BrochureOut(ORM):
    id: int
    title: str
    description: str | None
    cover_url: str | None


class FaqOut(ORM):
    id: int
    question: str
    answer: str
    topic: str | None


class AwardOut(ORM):
    id: int
    title: str
    issuer: str | None
    year: int | None


class JobOut(ORM):
    id: int
    title: str
    department: str | None
    location: str | None
    employment_type: str | None
    description: str | None


PERSONAS = {"homeowner", "architect", "builder", "dealer", "other"}


class EnquiryIn(BaseModel):
    kind: str = Field("consultation", pattern="^(consultation|estimate|brochure|dealer|career|contact|visit)$")
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=8, max_length=20)
    email: EmailStr | None = None
    city: str | None = Field(None, max_length=80)
    pincode: str | None = Field(None, max_length=12)
    persona: str | None = None
    interest: str | None = Field(None, max_length=255)
    message: str | None = Field(None, max_length=4000)
    details: dict[str, Any] | None = None
    source_page: str | None = Field(None, max_length=255)
    website: str | None = None  # honeypot – must stay empty

    @field_validator("phone")
    @classmethod
    def clean_phone(cls, v: str) -> str:
        digits = "".join(ch for ch in v if ch.isdigit() or ch == "+")
        if len(digits.replace("+", "")) < 8:
            raise ValueError("Enter a valid phone number")
        return digits

    @field_validator("persona")
    @classmethod
    def check_persona(cls, v):
        if v and v not in PERSONAS:
            raise ValueError("Unknown persona")
        return v


class EnquiryAck(BaseModel):
    id: int
    created_at: datetime
    message: str


class EstimateItem(BaseModel):
    product_slug: str
    width_mm: float = Field(gt=200, le=8000)
    height_mm: float = Field(gt=200, le=6000)
    quantity: int = Field(1, ge=1, le=200)


class EstimateIn(BaseModel):
    items: list[EstimateItem] = Field(min_length=1, max_length=40)
    glass: str = Field("single", pattern="^(single|toughened|laminated|dgu)$")
    mesh: bool = False
    contact: EnquiryIn | None = None


class EstimateLine(BaseModel):
    product: str
    quantity: int
    area_sqft: float
    low: int
    high: int


class EstimateOut(BaseModel):
    lines: list[EstimateLine]
    total_area_sqft: float
    low: int
    high: int
    currency: str = "INR"
    note: str
    enquiry_id: int | None = None


class BrochureRequest(BaseModel):
    brochure_ids: list[int] = Field(min_length=1)
    contact: EnquiryIn


class BrochureLinks(BaseModel):
    files: list[dict[str, str]]
