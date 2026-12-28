"""Seed the database with the AnnE Enterprises catalogue and starter content.

    python -m app.seed            # seed if empty, otherwise only apply content updates (your edits are kept)
    python -m app.seed --reset    # drop everything and reseed
"""
import sys
from datetime import date

from sqlalchemy import select

from . import collection_content as cc
from . import models as m
from .database import Base, SessionLocal, engine

# --------------------------------------------------------------------------- shared copy
UPVC = [
    {"title": "Lead-free uPVC", "text": "Multi-chamber, UV-stabilised profiles that will not rot, rust or need repainting — built for Indian sun and coastal humidity."},
    {"title": "Sealed against weather", "text": "Continuous EPDM gaskets and drainage slots keep monsoon rain, dust and wind on the outside."},
    {"title": "Quieter rooms", "text": "Tight seals with double-glazed units cut street noise noticeably — ideal for bedrooms facing the road."},
    {"title": "Steel inside", "text": "Galvanised steel reinforcement in every frame keeps large sashes square and secure for years."},
]
ALU = [
    {"title": "Slim sightlines", "text": "Narrow aluminium frames give you more glass and more view for the same opening."},
    {"title": "Big spans", "text": "High strength-to-weight lets us build taller, wider panels than most materials allow."},
    {"title": "Finishes that last", "text": "Powder-coated and anodised finishes in dozens of shades, including wood-grain looks."},
    {"title": "Thermal-break option", "text": "Insulated profiles reduce heat transfer for air-conditioned and west-facing rooms."},
]
WOOD = [
    {"title": "Warm, solid feel", "text": "Engineered cores give the weight and sound of real wood without the warping."},
    {"title": "Stable in humidity", "text": "Cross-laminated construction resists swelling through every monsoon."},
    {"title": "Made to your design", "text": "Choose veneers, laminates, grooves and hardware to match your interiors."},
]
GLASS = [
    {"title": "Toughened safety glass", "text": "Tempered panels up to 12 mm, with laminated options where safety matters most."},
    {"title": "Smooth, quiet tracks", "text": "Precision rollers and soft-close dampers for effortless everyday use."},
    {"title": "Frameless look", "text": "Minimal profiles let light flow through the space."},
]
SPEC = {
    "upvc": {"Profile": "Lead-free uPVC, multi-chamber", "Glass": "5–24 mm: clear, toughened, laminated, DGU",
             "Hardware": "Multi-point locking, stainless steel fittings", "Colours": "White, wood-grain foils, lamination"},
    "aluminium": {"Profile": "6063-T6 aluminium alloy", "Glass": "6–28 mm: toughened, laminated, DGU",
                  "Finish": "Powder coat / anodised / wood finish", "Hardware": "Concealed multi-point locking"},
    "wood": {"Core": "Engineered / LVL / hybrid", "Thickness": "35–45 mm leaf", "Finish": "Veneer, laminate or paint",
             "Hardware": "Mortise locks, concealed hinges"},
    "glass": {"Glass": "8–12 mm toughened or laminated", "Track": "Anodised aluminium", "Operation": "Soft-close / synchro"},
}
COLOURS = {
    "upvc": [{"name": "Pure white", "hex": "#F7F7F4"}, {"name": "Golden oak", "hex": "#B5783A"},
             {"name": "Walnut", "hex": "#5B3A24"}, {"name": "Anthracite", "hex": "#3A3F44"}],
    "aluminium": [{"name": "Matt black", "hex": "#1F1F1F"}, {"name": "Champagne", "hex": "#CBB994"},
                  {"name": "Silver anodised", "hex": "#C3C7CB"}, {"name": "Bronze", "hex": "#6B4F36"}],
    "wood": [{"name": "Natural teak", "hex": "#A0703F"}, {"name": "Ash grey", "hex": "#9B9A94"}, {"name": "Ivory", "hex": "#EFE9DA"}],
    "glass": [{"name": "Black frame", "hex": "#1F1F1F"}, {"name": "Silver frame", "hex": "#C3C7CB"}],
}
RATE = {"upvc": 650, "aluminium": 950, "wood": 1250, "glass": 1100}

# (line, [(category, material, tagline, [(product, drawing, tagline, extra_feature, rooms, featured)])])
CATALOGUE = [
    ("Windows", "windows", "Windows that frame the view and keep the weather out", [
        ("uPVC Windows", "upvc", "Beautifully designed for light, comfort and everyday living.", [
            ("Slider Windows", "slider", "Smooth sliding windows designed to save space and bring natural light.", "Sashes slide on stainless steel rollers, so they never open into the room or onto a balcony.", ["living-room", "bedroom", "kitchen", "balcony"], True),
            ("Casement Windows", "casement", "Enjoy maximum ventilation with elegant, easy-to-operate windows.", "Side-hung sashes open fully outward for maximum ventilation and an easy-to-clean exterior.", ["bedroom", "study-room", "living-room"], True),
            ("Villa Windows", "villa", "Add timeless elegance with beautifully designed French-style windows.", "Twin sashes meet without a central post, giving a generous, uninterrupted opening.", ["living-room", "bedroom"], False),
            ("Tilt and Turn Windows", "tilt-turn", "Experience modern convenience with dual-opening windows for ventilation and easy cleaning.", "Tilt the top inward for secure airflow, or turn the handle to swing the whole sash open for cleaning.", ["bedroom", "study-room", "bathroom"], True),
            ("Fixed Windows", "fixed", "Pure light and view, sealed tight for maximum performance and energy efficiency.", "No moving parts means the best thermal and acoustic performance for picture windows.", ["living-room", "study-room"], False),
            ("Combination Windows", "combination", "Fixed, opening and fanlight panels in one frame for versatile ventilation and light.", "Mix fixed glass with openers and top-hung vents to suit large or unusual openings.", ["living-room", "bedroom"], False),
            ("Glass to Glass Windows", "glass-corner", "Corner glazing with no corner post for a seamless, uninterrupted panoramic view.", "Two panes meet edge-to-edge at the corner for a wrap-around panoramic view.", ["living-room"], False),
        ]),
        ("Aluminium Windows", "aluminium", "Sleek, strong and contemporary aluminium window solutions for modern homes and commercial spaces.", [
            ("Aluminium Slider Windows", "slider", "Wide, slim-framed sliding panes", "Multi-track options take two, three or four panels across large openings.", ["living-room", "balcony", "bedroom"], True),
            ("Aluminium Casement Windows", "casement", "Strong, slender side-hung windows", "Concealed hinges and slim mullions keep the façade clean.", ["bedroom", "study-room"], False),
            ("Vertical Sliders", "vertical-slider", "Sash windows that slide up and down", "Balanced vertical sashes ventilate without projecting in or out.", ["kitchen", "bathroom"], False),
            ("Aluminium Tilt and Turn Windows", "tilt-turn", "Dual-action windows in aluminium", "European hardware gives secure tilt ventilation and full-turn opening.", ["bedroom", "study-room"], False),
            ("Louver Windows", "louver", "Adjustable blades for airflow and privacy", "Angle the glass or aluminium blades to vent humid rooms while blocking direct view.", ["bathroom", "kitchen"], False),
        ]),
    ]),
    ("Doors", "doors", "Entrances, balconies and garden openings, made to measure", [
        ("uPVC Doors", "upvc", "Weather-tight doors with easy upkeep", [
            ("uPVC Slider Doors", "slider-door", "Glide open to the balcony", "Large glass panels on smooth rollers connect indoor and outdoor space.", ["living-room", "bedroom", "balcony"], True),
            ("uPVC Casement Doors", "swing", "Hinged doors with a firm, secure seal", "Single or double leaf with multi-point locking for terraces and utility areas.", ["kitchen", "balcony"], False),
            ("uPVC Slide and Fold Doors", "slide-fold", "Fold the wall away", "Panels concertina to one side to open almost the full width.", ["living-room"], False),
            ("uPVC Lift and Slide Doors", "lift-slide", "Heavy panels that move with a light touch", "Turning the handle lifts the sash off its seals so even large panels slide easily.", ["living-room", "balcony"], False),
            ("uPVC Corner Slider Doors", "corner-slider", "Open the corner completely", "Two sliders meet at a post-free corner for a fully open edge.", ["living-room"], False),
        ]),
        ("Aluminium Doors", "aluminium", "Large-format doors with slim profiles", [
            ("Aluminium Slider Doors", "slider-door", "Floor-to-ceiling sliding glass", "Heavy-duty tracks carry tall panels with minimal frame.", ["living-room", "balcony"], True),
            ("Aluminium Casement Doors", "swing", "Elegant hinged glass doors", "Slim stiles and concealed hardware for a refined entrance.", ["living-room"], False),
            ("Aluminium Slide and Fold Doors", "slide-fold", "Bi-folds for big openings", "Up to seven panels stack neatly to open a whole wall to the garden.", ["living-room"], True),
            ("Aluminium Lift and Slide Doors", "lift-slide", "Our largest sliding panels", "Panels up to 3 metres tall glide on lift-and-slide hardware.", ["living-room"], False),
            ("Aluminium Swing Doors", "swing", "Pivot and swing doors for statement entrances", "Floor-spring or pivot options for wide, heavy glass leaves.", ["living-room"], False),
        ]),
        ("Solid Panel Doors", "wood", "Interior and main doors in engineered wood", [
            ("Hybrid Material Doors", "panel", "Wood look, uPVC toughness", "A composite build that shrugs off moisture — ideal for bathrooms and utility rooms.", ["bathroom", "kitchen"], False),
            ("Engineered Wood Doors", "panel", "Stable, solid interior doors", "Engineered cores stay true through humid seasons.", ["bedroom", "study-room"], True),
            ("LVL Doors", "panel", "Laminated veneer lumber strength", "Layered LVL gives high strength and screw-holding for heavy hardware.", ["bedroom"], False),
            ("Designer Doors", "panel", "Grooves, inlays and custom finishes", "Pick patterns, veneers and handles to make the door a feature.", ["living-room", "bedroom"], False),
        ]),
    ]),
    ("Partitions & Enclosures", "partitions-enclosures", "Glass that divides space without closing it in", [
        ("Glass Partitions", "glass", "Sliding and swing systems for interiors", [
            ("Synchro Slider", "partition", "Two panels that open together", "Linked panels move in sync from a single push.", ["living-room", "study-room"], False),
            ("Soft Close Slider", "partition", "Silent sliding partitions", "Dampers bring the panel to a gentle stop at both ends.", ["bedroom", "study-room"], True),
            ("Telescopic Slider", "partition", "Stacked panels for wide openings", "Multiple panels travel on parallel tracks and stack together.", ["living-room"], False),
            ("Invisible Slider", "partition", "Hardware hidden from view", "Concealed top track for an almost frameless look.", ["living-room"], False),
            ("Moving Wall", "partition", "Reconfigure rooms in seconds", "Floor-to-ceiling panels to open or divide large spaces.", ["living-room"], False),
            ("Glass Swing Doors", "swing", "Frameless hinged glass doors", "Patch-fitting hinges for cabins, wardrobes and studies.", ["study-room"], False),
        ]),
        ("Shower Enclosures", "glass", "Toughened glass for wet areas", [
            ("Shower Enclosures", "shower", "Keep the splash where it belongs", "Sliding, hinged or fixed screens in clear, frosted or tinted glass.", ["bathroom"], True),
        ]),
    ]),
    ("Facade", "facade", "Curtain wall and structural glazing for commercial buildings", [
        ("Facade Systems", "aluminium", "Engineered glazing for buildings", [
            ("Curtain Wall", "facade", "Stick and unitised curtain walls", "Engineered for wind load and water tightness on mid- and high-rise buildings.", [], False),
            ("Structural Glazing", "facade", "Seamless glass exteriors", "Glass bonded with structural silicone for a smooth, uninterrupted façade.", [], False),
        ]),
    ]),
    ("Protec", "protec", "Mesh and safety add-ons for your openings", [
        ("Insect Screens", "upvc", "Fresh air without the mosquitoes", [
            ("Pleated Insect Mesh", "mesh", "Folds away when you don't need it", "Pleated mesh slides open and closed on a low-profile track.", ["bedroom", "kitchen", "balcony"], False),
            ("Safety Grills", "mesh", "Security without blocking the view", "Slim powder-coated grills fitted inside the window frame.", ["bedroom", "balcony"], False),
        ]),
    ]),
    ("Accessories", "accessories", "Handles and hardware that finish the job", [
        ("Hardware", "aluminium", "Handles, locks and fittings", [
            ("Handles", "handle", "Comfortable, durable handles", "Window and door handles in brushed steel, black and gold finishes.", [], False),
            ("Other Accessories", "handle", "Locks, stays, closers and more", "Child-safety restrictors, friction stays, door closers and spares.", [], False),
        ]),
    ]),
]

ROOMS = [
    ("Living Room", "living-room", "Let the whole room breathe", "Big openings, slim frames and doors that fold or slide away make the living room feel larger and brighter.",
     ["Go wide with slide-and-fold or lift-and-slide doors to a balcony or garden.", "Use fixed panes beside openers to keep sightlines clean.", "Double glazing on road-facing walls cuts traffic noise."]),
    ("Bedroom", "bedroom", "Quiet nights, cool mornings", "Bedrooms need good seals for sound and dust, with safe ventilation you can leave open at night.",
     ["Tilt-and-turn windows ventilate securely while you sleep.", "Choose DGU glass if you face a busy road.", "Add pleated mesh for mosquito-free fresh air."]),
    ("Kitchen", "kitchen", "Air out heat and smoke", "Kitchens want easy-to-clean frames that handle steam, grease and frequent opening.",
     ["Sliders save counter space where sashes can't swing.", "uPVC wipes clean and never rusts near the sink.", "Louvers keep air moving without losing privacy."]),
    ("Bathroom", "bathroom", "Ventilation with privacy", "Bathrooms need moisture-proof materials, frosted or tinted glass, and good airflow.",
     ["Use frosted or reeded glass for privacy.", "Louver and tilt windows vent humid air continuously.", "Hybrid doors resist water better than plain wood."]),
    ("Study Room", "study-room", "Focus with daylight", "A calm study needs steady natural light, low noise and glare control.",
     ["Place a fixed picture window at desk height.", "Glass partitions keep a home office open but quiet.", "Laminated glass reduces noise and blocks most UV."]),
    ("Balcony", "balcony", "Open the edge of your home", "Balcony doors take the most weather, so they need strong seals and smooth, sturdy tracks.",
     ["Sliders never swing into furniture or out over the edge.", "Choose a raised drainage track for heavy rain.", "Add safety grills on upper floors."]),
]

PROJECTS = [
    ("Courtyard Residence", "Chennai", "Residential", "A family home planned around a central courtyard, with tall sliders opening every room to the garden.", "uPVC slider doors, tilt and turn windows", 2025),
    ("Seafront Apartments", "Pondicherry", "Residential", "Salt-air resistant frames and laminated glass for sea-facing homes.", "uPVC casement windows, aluminium slide and fold doors", 2024),
    ("Hillside Retreat", "Kodaikanal", "Hospitality", "Insulated glazing that keeps cottages warm on cold nights while framing the valley views.", "Aluminium lift and slide doors, fixed windows", 2024),
    ("Tech Park Office", "Coimbatore", "Commercial", "Glass partitions and acoustic doors for a 40,000 sq ft open-plan office.", "Soft close sliders, glass swing doors", 2023),
    ("Garden Villa", "Madurai", "Residential", "Wood-finish uPVC windows that match teak interiors, with no polishing ever needed.", "uPVC villa windows, engineered wood doors", 2023),
]

PROCESS_NOTE = "Sample project — replace with your real work in the admin (Content → Projects)."

POSTS = [
    ("uPVC or aluminium: which windows suit your home?", "upvc-vs-aluminium-windows", "Guides",
     "Both materials are excellent. The right choice depends on your view, your climate and how much glass you want.",
     """Most homeowners we meet are choosing between uPVC and aluminium. Both last for decades and need very little care, but they behave differently.

## Where uPVC wins
- Better insulation out of the box, so rooms stay cooler and quieter.
- No corrosion at all, which matters near the coast.
- Usually lower cost per square foot.

## Where aluminium wins
- Slimmer frames, so you see more glass and more view.
- Stronger, so panels can be much taller and wider.
- A wide range of finishes, from matt black to wood-grain.

## Our advice
Use uPVC for bedrooms, kitchens and road-facing rooms where comfort and sound matter most. Use aluminium for large living-room openings where the view is the point. Many homes use both, and our team can help you plan the mix on a free site visit."""),
    ("Sliding or casement? Picking the right window style", "sliding-vs-casement-windows", "Guides",
     "How each style opens changes ventilation, cleaning and the furniture you can place nearby.",
     """The way a window opens affects much more than looks.

## Sliding windows
Panes move sideways on tracks. They never swing into the room or over a balcony, which makes them ideal beside kitchen counters and on narrow balconies. The trade-off is that only half the opening is clear at a time.

## Casement windows
Sashes are hinged at the side and open fully outward. You get the whole opening for airflow, and the seal is usually tighter, so they perform better against rain and noise.

## Tilt and turn
A clever middle path: tilt the top inward for secure ventilation, or turn the handle to open the full sash for cleaning from inside — handy on upper floors."""),
    ("Windows for coastal homes in Tamil Nadu", "windows-for-coastal-homes", "Climate",
     "Salt air, heavy monsoons and strong sun are tough on windows. Here is what holds up.",
     """Homes along the coast face three challenges at once: salt in the air, driving monsoon rain and intense UV.

## Choose non-corroding frames
uPVC does not rust at all. If you prefer aluminium, ask for marine-grade powder coating or anodising and stainless steel hardware.

## Seal against driving rain
Look for continuous EPDM gaskets, drainage slots and a raised track on balcony sliders.

## Control heat and glare
Double-glazed units or solar-control glass reduce heat gain, so your air-conditioner works less."""),
    ("Five-minute maintenance for your windows and doors", "window-door-maintenance-tips", "Care",
     "A quick routine twice a year keeps everything sliding smoothly and sealing tight.",
     """uPVC and aluminium need very little care, but a little attention goes a long way.

- Vacuum the tracks and drainage slots before the monsoon.
- Wipe frames with mild soapy water; avoid abrasive cleaners and solvents.
- Spray a silicone lubricant on rollers and locking points.
- Check the gaskets for gaps and call us if any have come loose.
- Tighten handle screws if they feel loose.

If a sash drags or a lock feels stiff, our service team can adjust it during a routine visit."""),
]

FAQS = [
    ("How long does installation take?", "Most homes are fitted in one to three days, depending on the number of openings. We share a schedule after measuring.", "Installation"),
    ("Do you visit the site to measure?", "Yes. A free site visit and measurement comes before every quotation, so the price you get is accurate.", "Process"),
    ("Can you replace old windows without breaking the walls?", "Usually yes. We remove the old frame, fit the new one into the existing opening and finish the edges neatly.", "Installation"),
    ("Is uPVC safe in high heat?", "Our profiles are UV-stabilised and designed for Indian summers, so they do not warp, fade or become brittle.", "Materials"),
    ("Which glass should I choose?", "Clear glass suits most rooms. Choose toughened for safety, laminated for security and noise, and double-glazed units for heat and sound insulation.", "Materials"),
    ("Do you offer wood-finish colours?", "Yes — several wood-grain foils and laminations, plus colours like anthracite and black.", "Materials"),
    ("How do I clean uPVC frames?", "Mild soap and water is all you need. Avoid solvents and abrasive pads.", "Care"),
    ("Do you work with architects and builders?", "Yes. We support architects with drawings and specifications, and builders with project pricing and scheduling.", "Process"),
]

SETTINGS = [
    ("company_name", "AnnE Enterprises", "Company name"),
    ("tagline", "uPVC windows & doors", "Tagline under the logo"),
    ("phone", "+91 00000 00000", "Main phone number"),
    ("whatsapp", "910000000000", "WhatsApp number (digits only, with country code)"),
    ("email", "hello@anne-enterprises.in", "Contact email"),
    ("address", "Chennai, Tamil Nadu, India", "Head office address"),
    ("hours", "Mon–Sat, 9:30 am – 7:00 pm", "Working hours"),
    ("hero_title", "Light in. Weather out.", "Home page headline"),
    ("hero_subtitle", "Made-to-measure uPVC and aluminium windows and doors, fitted by our own team across Tamil Nadu.", "Home page sub-headline"),
    ("stat_years", "10+", "Stat: years of experience"),
    ("stat_homes", "1,000+", "Stat: homes fitted"),
    ("stat_cities", "12", "Stat: cities served"),
    ("instagram", "", "Instagram URL"),
    ("facebook", "", "Facebook URL"),
    ("youtube", "", "YouTube URL"),
    ("linkedin", "", "LinkedIn URL"),
]


def slugify(text: str) -> str:
    return "-".join("".join(ch.lower() if ch.isalnum() else " " for ch in text).split())


def seed(reset: bool = False) -> None:
    if reset:
        Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        if db.scalar(select(m.ProductLine.id).limit(1)):
            done = cc.apply_updates(db)
            print("Database already has data. " + ("Applied the collection update." if done else "Nothing to update.")
                  + " (Use --reset to wipe everything and start over.)")
            return

        rooms = {}
        for i, (name, slug, headline, desc, tips) in enumerate(ROOMS):
            rooms[slug] = m.Room(name=name, slug=slug, headline=headline, description=desc, tips=tips, sort_order=i)
            db.add(rooms[slug])

        used_slugs: set[str] = set()
        for li, (line_name, line_slug, line_tag, cats) in enumerate(CATALOGUE):
            line = m.ProductLine(name=line_name, slug=line_slug, tagline=line_tag, sort_order=li,
                                 description=f"{line_tag}. Every piece is measured, made and installed by AnnE Enterprises.")
            db.add(line)
            for ci, (cat_name, mat, cat_tag, products) in enumerate(cats):
                cat = m.Category(line=line, name=cat_name, slug=slugify(cat_name), material=mat.capitalize() if mat != "upvc" else "uPVC",
                                 tagline=cat_tag, description=cat_tag.rstrip(".") + ".", sort_order=ci)
                db.add(cat)
                base_features = {"upvc": UPVC, "aluminium": ALU, "wood": WOOD, "glass": GLASS}[mat]
                for pi, (pname, drawing, ptag, extra, room_slugs, featured) in enumerate(products):
                    needs_prefix = line_slug in ("windows", "doors") and mat in ("upvc", "aluminium") \
                        and not pname.lower().startswith(("upvc", "aluminium"))
                    slug = slugify(f"{mat} {pname}" if needs_prefix else pname)
                    while slug in used_slugs:
                        slug += "-2"
                    used_slugs.add(slug)
                    db.add(m.Product(
                        category=cat, name=pname, slug=slug, tagline=ptag, drawing=drawing,
                        description=f"{extra} Made to measure for your opening and installed by our trained team.",
                        features=cc.add_highlights(slug, [{"title": "How it works", "text": extra}] + base_features),
                        specs=dict(SPEC[mat]), colours=COLOURS[mat], rate_per_sqft=RATE[mat] * (1.25 if drawing in ("lift-slide", "slide-fold", "glass-corner", "corner-slider") else 1),
                        is_featured=featured, sort_order=pi, rooms=[rooms[r] for r in room_slugs],
                        seo_title=f"{pname} | AnnE Enterprises",
                        seo_description=f"{ptag.rstrip('.')}. Made-to-measure {pname.lower()} from AnnE Enterprises, Tamil Nadu.",
                    ))

        for i, (title, loc, seg, summary, used, year) in enumerate(PROJECTS):
            db.add(m.Project(title=title, slug=slugify(title), location=loc, segment=seg,
                             summary=f"{summary} ({PROCESS_NOTE})", products_used=used, year=year, sort_order=i))

        db.add_all([
            m.Testimonial(name="Your customer's name", location="City", rating=5, is_published=False,
                          quote="Add real customer feedback here (with their permission), then tick 'Is published'."),
        ])

        for i, (title, slug, tag, excerpt, body) in enumerate(POSTS):
            db.add(m.BlogPost(title=title, slug=slug, tag=tag, excerpt=excerpt, body=body, author="AnnE team",
                              published_on=date(2026, 11 - i, 10)))

        for i, (q, a, topic) in enumerate(FAQS):
            db.add(m.Faq(question=q, answer=a, topic=topic, sort_order=i))

        db.add(m.Showroom(name="AnnE Enterprises Experience Studio", kind="studio",
                          address="Update the full address in Admin → Showrooms & dealers", city="Chennai",
                          state="Tamil Nadu", phone="+91 00000 00000", hours="Mon–Sat, 9:30 am – 7:00 pm",
                          latitude=13.0827, longitude=80.2707))

        db.add(m.Brochure(title="Product catalogue", description="Windows, doors, partitions and accessories",
                          file_url="/api/catalogue.pdf"))

        db.add_all([
            m.JobOpening(title="Sales consultant", department="Sales", location="Chennai", employment_type="Full time",
                         description="Meet homeowners and architects, take measurements and prepare quotes.", is_active=False),
            m.JobOpening(title="Installation technician", department="Operations", location="Chennai", employment_type="Full time",
                         description="Install and service uPVC and aluminium windows and doors on site.", is_active=False),
        ])

        for key, value, label in SETTINGS:
            db.add(m.SiteSetting(key=key, value=value, label=label))
        cc.add_missing_flags(db)
        db.add(m.SiteSetting(key="_content_version", value=cc.CONTENT_VERSION, label="Internal, please do not edit"))

        db.commit()
        print("Seeded catalogue, rooms, projects, blog, FAQs, settings.")


if __name__ == "__main__":
    seed(reset="--reset" in sys.argv)
