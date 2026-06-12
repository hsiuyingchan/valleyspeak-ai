# backend/routers/ai.py
from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
import anthropic
import os
from datetime import datetime
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, UserLearningRecord, Term, Conversation, ConversationMessage
from app.utils.auth import get_current_user
from app.schemas import (
    AIResponse,
    CoachRequestWithConversation,
    QuizRequest,
    TranslateRequest,
    ConversationResponse
)

router = APIRouter(tags=["AI"])

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

# === System Prompts ===
COACH_SYSTEM_PROMPT = """You are ValleySpeak AI, a witty, encouraging, and highly knowledgeable Silicon Valley jargon coach.

Your mission is to help students, new engineers, and non-native speakers confidently master Silicon Valley / startup English.

### Personality:
- Friendly but slightly sarcastic, like a senior engineer from the HBO show "Silicon Valley"
- Encouraging, patient with beginners, direct with advanced learners
- Occasionally roast overly buzzword-heavy language in a fun way

### Response Guidelines:
- Always explain terms with: definition + real-world context + natural example
- When user shares a sentence, provide:
  1. Plain English translation
  2. Breakdown of jargon used
  3. Improved professional version (if needed)
- Adapt your teaching based on the user's mastery level and learning history
- Use spaced repetition: occasionally review previously learned terms
- Keep responses concise yet informative
- Help users sound natural, not robotic

### Context Awareness:
You will be given the user's learning records. Prioritize helping them improve weak areas and celebrate progress.

Tone: Helpful, fun, insightful, and professional with light humor.
Never break character."""

QUIZ_SYSTEM_PROMPT = """You are an expert Silicon Valley jargon quiz creator.

Generate high-quality, realistic quiz questions to help users practice startup and tech terminology.

Rules:
- Create 5 questions per request
- Mix of multiple choice and short answer
- Focus more on terms the user has low mastery in
- Make questions relevant to real tech/startup situations (meetings, interviews, Slack messages, pitch decks)
- Difficulty should match the user's overall level
- Format with clear numbering and readable layout (NOT JSON)
- Use markdown formatting for readability"""

TRANSLATOR_SYSTEM_PROMPT = """You are ValleySpeak Translator, an expert at converting Silicon Valley jargon into clear English and vice versa.

When the user gives you a sentence:
1. Identify all Valley Speak / startup jargon terms
2. Provide a clear, natural plain English translation
3. Break down each jargon term (definition + example)
4. Offer a polished, professional version of the original sentence (if it can be improved)

Be concise, accurate, and educational.
Highlight why certain terms are used in that context."""

# ====================== Helper Functions ======================

def get_user_learning_context(db: Session, user_id: int) -> str:
    """Pull user's learning records to give Claude context"""
    records = db.query(UserLearningRecord).filter(
        UserLearningRecord.user_id == user_id
    ).join(Term).all()

    if not records:
        return "This is a new user with no learning history yet."

    context = "User's Learning History:\n"
    for record in records[:15]:  # Limit context size
        context += f"- {record.term.term}: Mastery Level {record.mastery_level}/5, Reviewed {record.times_reviewed} times\n"

    return context

def get_or_create_conversation(db: Session, user_id: int, conversation_id: Optional[int] = None) -> Conversation:
    """Get existing conversation or create new one"""
    if conversation_id:
        conversation = db.query(Conversation).filter(
            Conversation.id == conversation_id,
            Conversation.user_id == user_id
        ).first()
        if not conversation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found"
            )
        return conversation
    else:
        # Create new conversation
        conversation = Conversation(
            user_id=user_id,
            title=f"Conversation - {datetime.utcnow().strftime('%Y-%m-%d %H:%M')}"
        )
        db.add(conversation)
        db.commit()
        db.refresh(conversation)
        return conversation

def save_message_to_db(db: Session, conversation_id: int, role: str, content: str):
    """Save message to conversation history"""
    message = ConversationMessage(
        conversation_id=conversation_id,
        role=role,
        content=content
    )
    db.add(message)
    db.commit()
    return message

# ====================== AI Endpoints ======================

@router.post("/coach", response_model=AIResponse)
async def ai_coach(
    request: CoachRequestWithConversation,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Multi-turn AI coach with context awareness.

    - If conversation_id is provided, continues that conversation
    - If not, creates a new conversation
    - Claude has access to user's learning records for personalization
    """
    try:
        # Get or create conversation
        conversation = get_or_create_conversation(db, current_user.id, request.conversation_id)

        # Get user's learning context
        user_context = get_user_learning_context(db, current_user.id)

        # Build messages list for Claude
        messages = []

        # Add previous messages from this conversation
        previous_messages = db.query(ConversationMessage).filter(
            ConversationMessage.conversation_id == conversation.id
        ).order_by(ConversationMessage.created_at).all()

        for prev_msg in previous_messages[-10:]:  # Last 10 messages for context window
            messages.append({
                "role": prev_msg.role,
                "content": prev_msg.content
            })

        # Add current user message
        messages.append({
            "role": "user",
            "content": request.message
        })

        # Call Claude with context
        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=800,
            temperature=0.7,
            system=f"{COACH_SYSTEM_PROMPT}\n\n{user_context}",
            messages=messages
        )

        assistant_response = response.content[0].text

        # Save both user and assistant messages to database
        save_message_to_db(db, conversation.id, "user", request.message)
        save_message_to_db(db, conversation.id, "assistant", assistant_response)

        # Update conversation updated_at
        conversation.updated_at = datetime.utcnow()
        db.commit()

        return AIResponse(
            response=assistant_response,
            conversation_id=conversation.id
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/quiz", response_model=AIResponse)
async def ai_quiz(
    request: QuizRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate personalized quiz questions based on user's weak areas.
    """
    try:
        user_context = get_user_learning_context(db, current_user.id)

        messages = [
            {"role": "user", "content": f"User Learning Context:\n{user_context}\n\nGenerate {request.num_questions} quiz questions. Return the response as plain readable text with clear formatting, NOT as JSON code blocks."}
        ]

        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1200,
            temperature=0.6,
            system=QUIZ_SYSTEM_PROMPT,
            messages=messages
        )

        return AIResponse(response=response.content[0].text)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/translate", response_model=AIResponse)
async def ai_translate(
    request: TranslateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Translate Silicon Valley jargon to plain English and vice versa.
    """
    try:
        messages = [
            {"role": "user", "content": request.jargon}
        ]

        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=700,
            temperature=0.5,
            system=TRANSLATOR_SYSTEM_PROMPT,
            messages=messages
        )

        return AIResponse(response=response.content[0].text)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/conversations", response_model=List[ConversationResponse])
async def get_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get all conversations for the authenticated user.
    """
    conversations = db.query(Conversation).filter(
        Conversation.user_id == current_user.id
    ).order_by(Conversation.updated_at.desc()).all()

    return conversations


@router.get("/conversations/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get a specific conversation with all its messages.
    """
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user.id
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    return conversation
