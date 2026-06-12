from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import Term
from app.schemas import TermResponse, TermCreate, TermUpdate

router = APIRouter()

@router.get("", response_model=List[TermResponse])
def get_terms(
    db: Session = Depends(get_db),
    category: str = Query(None),
    difficulty: int = Query(None),
    search: str = Query(None)
):
    query = db.query(Term)

    if category:
        query = query.filter(Term.category == category)
    if difficulty:
        query = query.filter(Term.difficulty == difficulty)
    if search:
        query = query.filter(
            (Term.term.ilike(f"%{search}%")) |
            (Term.definition.ilike(f"%{search}%"))
        )

    return query.all()

@router.get("/{term_id}", response_model=TermResponse)
def get_term(term_id: int, db: Session = Depends(get_db)):
    term = db.query(Term).filter(Term.id == term_id).first()
    if not term:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Term not found"
        )
    return term

@router.post("", response_model=TermResponse)
def create_term(term: TermCreate, db: Session = Depends(get_db)):
    existing = db.query(Term).filter(Term.term == term.term).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Term already exists"
        )

    new_term = Term(**term.dict())
    db.add(new_term)
    db.commit()
    db.refresh(new_term)
    return new_term

@router.put("/{term_id}", response_model=TermResponse)
def update_term(term_id: int, term: TermUpdate, db: Session = Depends(get_db)):
    db_term = db.query(Term).filter(Term.id == term_id).first()
    if not db_term:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Term not found"
        )

    update_data = term.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_term, field, value)

    db.add(db_term)
    db.commit()
    db.refresh(db_term)
    return db_term

@router.delete("/{term_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_term(term_id: int, db: Session = Depends(get_db)):
    db_term = db.query(Term).filter(Term.id == term_id).first()
    if not db_term:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Term not found"
        )

    db.delete(db_term)
    db.commit()
