from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List
from datetime import datetime, timedelta
from app.database import get_db
from app.models import UserLearningRecord, User, Term
from app.schemas import UserLearningRecordResponse, UserLearningRecordCreate, UserLearningRecordUpdate
from app.utils.auth import get_current_user

router = APIRouter()

def calculate_learning_streak(user_id: int, db: Session) -> int:
    """
    Calculate the user's learning streak.
    A streak is consecutive days where at least one term was reviewed.
    """
    records = db.query(UserLearningRecord).filter(
        UserLearningRecord.user_id == user_id
    ).order_by(UserLearningRecord.last_reviewed.desc()).all()

    if not records:
        return 0

    # Get unique dates when user reviewed terms
    reviewed_dates = set()
    for record in records:
        reviewed_dates.add(record.last_reviewed.date())

    if not reviewed_dates:
        return 0

    # Sort dates in descending order
    sorted_dates = sorted(reviewed_dates, reverse=True)

    # Count consecutive days starting from the most recent
    streak = 0
    current_date = sorted_dates[0]

    for date in sorted_dates:
        # If the date is the same as current or one day before current, continue streak
        if (current_date - date).days <= 1:
            streak += 1
            current_date = date
        else:
            break

    return streak

@router.get("/streak")
def get_learning_streak(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get the user's current learning streak (consecutive days of learning)"""
    streak = calculate_learning_streak(current_user.id, db)
    return {"streak": streak}

@router.get("/records", response_model=List[UserLearningRecordResponse])
def get_learning_records(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(UserLearningRecord).filter(
        UserLearningRecord.user_id == current_user.id
    ).options(
        joinedload(UserLearningRecord.term)
    ).all()

@router.post("/records", response_model=UserLearningRecordResponse)
def create_or_update_learning_record(
    record: UserLearningRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    term = db.query(Term).filter(Term.id == record.term_id).first()
    if not term:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Term not found"
        )

    existing = db.query(UserLearningRecord).filter(
        (UserLearningRecord.user_id == current_user.id) &
        (UserLearningRecord.term_id == record.term_id)
    ).first()

    if existing:
        existing.mastery_level = record.mastery_level
        existing.times_reviewed += 1
        existing.last_reviewed = datetime.utcnow()
        db.add(existing)
        db.commit()
        db.refresh(existing)
        return existing
    else:
        new_record = UserLearningRecord(
            user_id=current_user.id,
            term_id=record.term_id,
            mastery_level=record.mastery_level,
            times_reviewed=1
        )
        db.add(new_record)
        db.commit()
        db.refresh(new_record)
        return new_record

@router.delete("/records/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_learning_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    record = db.query(UserLearningRecord).filter(
        (UserLearningRecord.id == record_id) &
        (UserLearningRecord.user_id == current_user.id)
    ).first()

    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Learning record not found"
        )

    db.delete(record)
    db.commit()
