"""Card copy and highlights for the "Our Collection" pages, plus the one-time update for existing databases.

`python -m app.seed` uses this for a new database. For a database that was seeded earlier, `apply_updates`
runs when the site starts (and also from `python -m app.seed`). It only fills in what is missing and only
replaces starter text that nobody has edited, so changes made in the admin are kept.
"""
from sqlalchemy import select
from sqlalchemy.orm import Session

from . import models as m

CONTENT_VERSION = "2"

# Switches shown in Admin -> Site settings. Set the value to "true" to show the pages, "false" to hide them.
FLAGS = {
    "show_projects_stories": ("false", "Show the Projects & Stories page (true / false)"),
}

# title -> text. The titles are the ticked points on the collection cards; the text appears on the product page.
H = {
    "Space-saving design": "Panels slide past each other, so nothing swings into the room or over a balcony.",
    "Easy operation": "Smooth rollers let you open and close it with one hand.",
    "Wide glass view": "Large panes and few bars leave more of the view in sight.",
    "Full open ventilation": "The whole sash swings clear, so the full opening lets in air.",
    "Tight weather seal": "The sash presses against its gaskets when locked, keeping out rain, dust and noise.",
    "Ideal for all rooms": "Works just as well in bedrooms, studies and living rooms.",
    "Classic, elegant look": "Paired french-style sashes suit both traditional and modern homes.",
    "Great ventilation": "Both sashes open wide, with no post in the middle of the opening.",
    "Enhances home value": "A well-made feature window lifts the look of the whole elevation.",
    "Tilt for safe ventilation": "Tilt the top inward for fresh air while the window stays secure.",
    "Turn for full opening": "Turn the handle further and the whole sash swings inward.",
    "Easy to clean & maintain": "Both sides of the glass can be reached from inside the room.",
    "Uninterrupted view": "One clear pane, with no sash or handle in the way.",
    "Sealed all round": "With no moving parts there are fewer places for air, dust or sound to get in.",
    "More natural light": "A higher share of glass brings more daylight into the room.",
    "Versatile layout": "Combine fixed, side-hung and top-hung panels in one frame.",
    "Light with airflow": "Fixed panes bring in light while the openers handle ventilation.",
    "Fits large openings": "Panels are planned to suit wide, tall or unusual openings.",
    "Corner views": "See out in two directions without a post in the corner.",
    "Seamless glass joint": "The panes meet edge to edge for a clean, modern look.",
    "Slim frames": "Narrow aluminium profiles leave more room for glass.",
    "Multi-track options": "Choose two, three or four panels to suit the width.",
    "Strong and slender": "Aluminium stays rigid even with narrow frames.",
    "Nothing projects": "Sashes stay within the frame, which helps next to walkways and counters.",
    "Balanced sashes": "Each sash holds its position wherever you leave it.",
    "Adjustable airflow": "Angle the blades to let in as much air as you want.",
    "Built-in privacy": "Blades let air through while blocking a direct view.",
    "Good for wet rooms": "Suits bathrooms and kitchens where steam needs a way out.",
    "Indoor-outdoor flow": "Connects the room to a balcony, terrace or garden.",
    "Secure locking": "Multi-point locks hold the leaf at several places along the frame.",
    "Single or double leaf": "Made to suit narrow utility doors and wide terrace openings.",
    "Opens almost fully": "Panels fold and stack to one side, clearing nearly the whole width.",
    "Neat stacking": "Folded panels park tidily at the edge of the opening.",
    "Light to move": "The hardware takes the weight, so large panels need little effort.",
    "Settles to seal": "Lowering the handle drops the panel back onto its seals.",
    "Post-free corner": "Both sides slide away to leave the corner completely open.",
    "Statement entrance": "Tall, wide glass leaves make a strong first impression.",
    "Concealed hardware": "Hinges and fittings stay out of sight for cleaner lines.",
    "Moisture resistant": "Holds up well in bathrooms, utility rooms and humid weather.",
    "Wood-look finish": "The warmth of timber with less upkeep.",
    "Stays true": "Engineered cores resist warping as the seasons change.",
    "Solid, quiet feel": "A dense core closes with a reassuring weight and softens sound.",
    "Holds heavy hardware": "Layered timber grips screws firmly for larger locks and closers.",
    "Your choice of finish": "Pick the veneer, laminate or paint that matches your interiors.",
    "Custom patterns": "Choose grooves, inlays and panel layouts.",
    "Panels move together": "One push opens both panels in step.",
    "Gentle, quiet stop": "Dampers slow the panel before it reaches the end.",
    "Keeps rooms bright": "Glass divides the space without blocking daylight.",
    "Wide clear opening": "Panels stack behind one another to free up more of the width.",
    "Flexible spaces": "Open up or divide a room whenever you need to.",
    "Frameless look": "Minimal fittings keep the focus on the glass.",
    "Toughened glass": "Safety glass that is stronger than ordinary glass.",
    "Clear, frosted or tinted": "Pick the glass that gives you the right level of privacy.",
    "Easy to wipe clean": "Smooth surfaces with few places for dirt to collect.",
    "Engineered for wind": "Designed around the wind load at your building's height and location.",
    "Weather-tight joints": "Gaskets and drainage are planned to keep water out.",
    "Smooth glass exterior": "Little or no visible framing from the outside.",
    "Keeps insects out": "Fine mesh lets in the breeze and leaves mosquitoes outside.",
    "Folds away neatly": "The mesh pleats to one side when you do not need it.",
    "Added security": "Sturdy bars fitted within the window frame.",
    "Keeps your view": "Slim lines that stay out of sight as much as possible.",
    "Comfortable grip": "Shaped for easy everyday use.",
    "Choice of finishes": "Match the hardware to your frames and interiors.",
    "Made for daily use": "Selected to stand up to years of opening and closing.",
    "Child-safety options": "Restrictors limit how far a window can open.",
}

HIGHLIGHTS = {
    "upvc-slider-windows": ["Space-saving design", "Easy operation", "Wide glass view"],
    "upvc-casement-windows": ["Full open ventilation", "Tight weather seal", "Ideal for all rooms"],
    "upvc-villa-windows": ["Classic, elegant look", "Great ventilation", "Enhances home value"],
    "upvc-tilt-and-turn-windows": ["Tilt for safe ventilation", "Turn for full opening", "Easy to clean & maintain"],
    "upvc-fixed-windows": ["Uninterrupted view", "Sealed all round", "More natural light"],
    "upvc-combination-windows": ["Versatile layout", "Light with airflow", "Fits large openings"],
    "upvc-glass-to-glass-windows": ["Corner views", "Seamless glass joint", "More natural light"],
    "aluminium-slider-windows": ["Slim frames", "Multi-track options", "Space-saving design"],
    "aluminium-casement-windows": ["Full open ventilation", "Strong and slender", "Concealed hardware"],
    "aluminium-vertical-sliders": ["Nothing projects", "Balanced sashes", "Slim frames"],
    "aluminium-tilt-and-turn-windows": ["Tilt for safe ventilation", "Turn for full opening", "Slim frames"],
    "aluminium-louver-windows": ["Adjustable airflow", "Built-in privacy", "Good for wet rooms"],
    "upvc-slider-doors": ["Indoor-outdoor flow", "Space-saving design", "Wide glass view"],
    "upvc-casement-doors": ["Tight weather seal", "Secure locking", "Single or double leaf"],
    "upvc-slide-and-fold-doors": ["Opens almost fully", "Neat stacking", "Indoor-outdoor flow"],
    "upvc-lift-and-slide-doors": ["Light to move", "Settles to seal", "Wide glass view"],
    "upvc-corner-slider-doors": ["Post-free corner", "Indoor-outdoor flow", "Corner views"],
    "aluminium-slider-doors": ["Slim frames", "Wide glass view", "Indoor-outdoor flow"],
    "aluminium-casement-doors": ["Strong and slender", "Concealed hardware", "Secure locking"],
    "aluminium-slide-and-fold-doors": ["Opens almost fully", "Neat stacking", "Slim frames"],
    "aluminium-lift-and-slide-doors": ["Light to move", "Settles to seal", "Wide glass view"],
    "aluminium-swing-doors": ["Statement entrance", "Strong and slender", "Concealed hardware"],
    "hybrid-material-doors": ["Moisture resistant", "Wood-look finish", "Easy to wipe clean"],
    "engineered-wood-doors": ["Stays true", "Solid, quiet feel", "Your choice of finish"],
    "lvl-doors": ["Holds heavy hardware", "Stays true", "Solid, quiet feel"],
    "designer-doors": ["Custom patterns", "Your choice of finish", "Statement entrance"],
    "synchro-slider": ["Panels move together", "Keeps rooms bright", "Space-saving design"],
    "soft-close-slider": ["Gentle, quiet stop", "Keeps rooms bright", "Space-saving design"],
    "telescopic-slider": ["Wide clear opening", "Neat stacking", "Keeps rooms bright"],
    "invisible-slider": ["Concealed hardware", "Frameless look", "Keeps rooms bright"],
    "moving-wall": ["Flexible spaces", "Neat stacking", "Fits large openings"],
    "glass-swing-doors": ["Frameless look", "Toughened glass", "Keeps rooms bright"],
    "shower-enclosures": ["Toughened glass", "Clear, frosted or tinted", "Easy to wipe clean"],
    "curtain-wall": ["Engineered for wind", "Weather-tight joints", "More natural light"],
    "structural-glazing": ["Smooth glass exterior", "Engineered for wind", "More natural light"],
    "pleated-insect-mesh": ["Keeps insects out", "Folds away neatly", "Easy operation"],
    "safety-grills": ["Added security", "Keeps your view", "Made for daily use"],
    "handles": ["Comfortable grip", "Choice of finishes", "Made for daily use"],
    "other-accessories": ["Child-safety options", "Choice of finishes", "Made for daily use"],
}

# slug -> (old starter text, new text)
PRODUCT_TAGLINES = {
    "upvc-slider-windows": ("Space-saving panes that glide sideways",
                            "Smooth sliding windows designed to save space and bring natural light."),
    "upvc-casement-windows": ("Open wide for the best cross-breeze",
                              "Enjoy maximum ventilation with elegant, easy-to-operate windows."),
    "upvc-villa-windows": ("Classic french-style double sash",
                           "Add timeless elegance with beautifully designed French-style windows."),
    "upvc-tilt-and-turn-windows": ("Ventilate safely, open fully when you need",
                                   "Experience modern convenience with dual-opening windows for ventilation and easy cleaning."),
    "upvc-fixed-windows": ("Pure light and view, sealed tight",
                           "Pure light and view, sealed tight for maximum performance and energy efficiency."),
    "upvc-combination-windows": ("Fixed, opening and fanlight panels in one frame",
                                 "Fixed, opening and fanlight panels in one frame for versatile ventilation and light."),
    "upvc-glass-to-glass-windows": ("Corner glazing with no corner post",
                                    "Corner glazing with no corner post for a seamless, uninterrupted panoramic view."),
}
CATEGORY_TAGLINES = {
    "upvc-windows": ("Low-maintenance windows for every room",
                     "Beautifully designed for light, comfort and everyday living."),
    "aluminium-windows": ("Slim frames, bigger glass",
                          "Sleek, strong and contemporary aluminium window solutions for modern homes and commercial spaces."),
}


def add_highlights(slug: str, features: list) -> list:
    """Put the product's highlights straight after its "How it works" entry."""
    points = [{"title": t, "text": H[t], "highlight": True} for t in HIGHLIGHTS.get(slug, [])]
    return features[:1] + points + features[1:]


def new_tagline(slug: str, table: dict, current: str | None) -> str | None:
    old, new = table.get(slug, (None, None))
    return new if old is not None and current == old else current


def add_missing_flags(db: Session) -> None:
    have = set(db.scalars(select(m.SiteSetting.key)))
    for key, (value, label) in FLAGS.items():
        if key not in have:
            db.add(m.SiteSetting(key=key, value=value, label=label))


def apply_updates(db: Session) -> bool:
    """Bring an already seeded database up to date. Returns True when something was applied."""
    if not db.scalar(select(m.ProductLine.id).limit(1)):
        return False  # empty database: `python -m app.seed` fills it
    version = db.scalar(select(m.SiteSetting).where(m.SiteSetting.key == "_content_version"))
    if version and version.value == CONTENT_VERSION:
        return False
    add_missing_flags(db)
    for p in db.scalars(select(m.Product)):
        p.tagline = new_tagline(p.slug, PRODUCT_TAGLINES, p.tagline)
        f = p.features
        if isinstance(f, list) and f and all(isinstance(x, dict) for x in f) \
                and f[0].get("title") == "How it works" and not any(x.get("highlight") for x in f):
            p.features = add_highlights(p.slug, f)
    for c in db.scalars(select(m.Category)):
        old = c.tagline
        c.tagline = new_tagline(c.slug, CATEGORY_TAGLINES, old)
        if c.tagline != old and c.description == f"{old}.":
            c.description = c.tagline
    if version:
        version.value = CONTENT_VERSION
    else:
        db.add(m.SiteSetting(key="_content_version", value=CONTENT_VERSION, label="Internal, please do not edit"))
    db.commit()
    return True
