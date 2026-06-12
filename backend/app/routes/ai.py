from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.schemas import MessageInput, QuizRequest, TranslateRequest, AIResponse
from app.utils.auth import get_current_user
from app.utils.ai_coach import AICoach

router = APIRouter()
ai_coach = AICoach()

@router.post("/coach", response_model=AIResponse)
async def coach(
    message: MessageInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        response = await ai_coach.coach_message(
            user_id=current_user.id,
            message=message.message,
            db=db
        )
        return {"response": response, "conversation_id": message.conversation_id}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI error: {str(e)}"
        )

@router.post("/quiz", response_model=AIResponse)
async def generate_quiz(
    request: QuizRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        quiz_response = await ai_coach.generate_quiz(
            user_id=current_user.id,
            num_questions=request.num_questions,
            difficulty=request.difficulty,
            db=db
        )
        return {"response": quiz_response}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Quiz generation error: {str(e)}"
        )

@router.post("/translate", response_model=AIResponse)
async def translate_jargon(
    request: TranslateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        translation = await ai_coach.translate_jargon(request.jargon)
        return {"response": translation}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Translation error: {str(e)}"
        )
