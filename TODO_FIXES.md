# TODO Fixes for AI Router

## 1️⃣ Authentication TODO

### Problem:
```python
async def ai_coach(request: CoachRequest, db: Session = Depends(get_db), current_user_id: int = 1):
```
- Hardcoded `current_user_id = 1` 
- Doesn't use real JWT authentication
- All requests appear to be from same user
- No user isolation/security

### Solution:
Replace hardcoded ID with dependency injection:
```python
from app.utils.auth import get_current_user
from app.models import User

async def ai_coach(
    request: CoachRequest, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    user_id = current_user.id  # Get from authenticated user
```

### What it does:
- ✅ Validates JWT token from request header
- ✅ Gets actual authenticated user from database
- ✅ Ensures data isolation (user only sees their own learning records)
- ✅ Secure per-user AI coaching

### Implementation:
- Uses existing `get_current_user()` from `app/utils/auth.py`
- Requires `Authorization: Bearer <token>` header
- Returns 401 if token invalid/missing

---

## 2️⃣ Conversation Persistence TODO

### Problem:
```python
conversation_history: Optional[List[Dict[str, str]]] = []
```
- History stored only in request (ephemeral)
- Lost after API response
- No multi-turn conversations across sessions
- Can't retrieve past conversations
- User can't resume conversations later

### Solution:
Create database model to store conversations:

```python
# New model in models.py
class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    messages = relationship("ConversationMessage", cascade="all, delete-orphan")
    user = relationship("User")

class ConversationMessage(Base):
    __tablename__ = "conversation_messages"
    
    id = Column(Integer, primary_key=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False)
    role = Column(String)  # "user" or "assistant"
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    
    conversation = relationship("Conversation", back_populates="messages")
```

### What it does:
- ✅ Store all conversation messages in database
- ✅ Retrieve conversation history by ID
- ✅ Multi-turn conversations across sessions
- ✅ Users can resume conversations later
- ✅ Analytics: track most discussed topics
- ✅ Conversation list/search functionality

### Implementation Steps:
1. Add `Conversation` and `ConversationMessage` models
2. Add schemas for API requests/responses
3. Create CRUD functions for conversations
4. Update AI endpoints to use database

---

## 3️⃣ Summary of Changes Needed:

| Item | Current | Fixed |
|------|---------|-------|
| **User ID** | Hardcoded `1` | From `get_current_user()` |
| **History Storage** | In request only | In database |
| **Persistence** | Lost after response | Saved permanently |
| **Multi-turn** | Limited | Full multi-turn support |
| **Data Isolation** | All users = ID 1 | Each user separate |
| **Resume Convos** | Not possible | Yes, by conversation_id |

---

## Files to Modify:

1. **`backend/app/models.py`** - Add Conversation + ConversationMessage models
2. **`backend/app/schemas.py`** - Add conversation schemas
3. **`backend/routers/ai.py`** - Use authentication + database for history

---

## Migration Path:

```
Old:
User Request → AI Router (hardcoded ID 1) → Claude API → Response (history lost)

New:
User Request → AI Router → Verify JWT → Get user_id → Query conversation from DB 
→ Add to history → Call Claude API → Save response to DB → Return to user
```

---

**Estimated Time to Fix**: 30-40 minutes  
**Complexity**: Medium (database + schema changes)  
**Testing**: Via Swagger UI with authentication
