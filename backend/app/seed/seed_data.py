import json
import os
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from app.models import Term

async def seed_database():
    db = SessionLocal()
    try:
        # Check if terms already exist
        existing_count = db.query(Term).count()
        if existing_count > 0:
            return

        terms_file = os.path.join(
            os.path.dirname(__file__),
            "terms.json"
        )

        if not os.path.exists(terms_file):
            return

        with open(terms_file, "r") as f:
            terms_data = json.load(f)

        for term_data in terms_data:
            term = Term(**term_data)
            db.add(term)

        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()
