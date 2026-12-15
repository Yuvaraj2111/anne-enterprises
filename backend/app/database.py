from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from .config import get_settings

settings = get_settings()

if settings.on_vercel:
    # Serverless: many short-lived instances. Keep each instance's pool tiny and use the
    # provider's *pooled* connection string (Neon: the default DATABASE_URL, host contains "-pooler").
    engine = create_engine(settings.database_url, pool_pre_ping=True, pool_size=1, max_overflow=2,
                           pool_recycle=240)
else:
    engine = create_engine(settings.database_url, pool_pre_ping=True)

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
