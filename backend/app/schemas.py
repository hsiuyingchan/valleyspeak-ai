from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

# Term Schemas
class TermBase(BaseModel):
    term: str
    slug: str
    definition: str
    example: str
    category: str
    difficulty: int
    when_to_use: str
    fun_fact: Optional[str] = None

class TermCreate(TermBase):
    pass

class TermUpdate(BaseModel):
    term: Optional[str] = None
    definition: Optional[str] = None
    example: Optional[str] = None
    category: Optional[str] = None
    difficulty: Optional[int] = None
    when_to_use: Optional[str] = None
    fun_fact: Optional[str] = None

class TermResponse(TermBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# User Learning Record Schemas
class UserLearningRecordBase(BaseModel):
    term_id: int
    mastery_level: int = 0

class UserLearningRecordCreate(UserLearningRecordBase):
    pass

class UserLearningRecordUpdate(BaseModel):
    mastery_level: int
    times_reviewed: Optional[int] = None

class UserLearningRecordResponse(BaseModel):
    id: int
    user_id: int
    term_id: int
    mastery_level: int
    last_reviewed: datetime
    times_reviewed: int
    created_at: datetime
    term: Optional[TermResponse] = None

    class Config:
        from_attributes = True

# AI Endpoints
class MessageInput(BaseModel):
    message: str
    conversation_id: Optional[int] = None

class QuizRequest(BaseModel):
    num_questions: int = 5
    difficulty: Optional[str] = None

class TranslateRequest(BaseModel):
    jargon: str

class AIResponse(BaseModel):
    response: str
    conversation_id: Optional[int] = None

# Conversation Schemas
class ConversationMessageBase(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class ConversationMessageResponse(ConversationMessageBase):
    id: int
    conversation_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class ConversationResponse(BaseModel):
    id: int
    user_id: int
    title: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    messages: List[ConversationMessageResponse] = []

    class Config:
        from_attributes = True

class ConversationCreateRequest(BaseModel):
    title: Optional[str] = None

class CoachRequestWithConversation(BaseModel):
    message: str
    conversation_id: Optional[int] = None  # If None, create new conversation
