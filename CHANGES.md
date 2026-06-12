# Recent Changes to ValleySpeak AI

## 🔄 Updated AI Router (Enhanced Version)

### What Changed:
The AI router has been upgraded with better implementation and system prompts.

### New Structure:
```
backend/
├── routers/
│   ├── __init__.py (new)
│   └── ai.py (new - enhanced version)
├── app/
│   ├── main.py (updated - imports new router)
│   ├── models.py
│   └── ...
```

### Key Improvements in New `backend/routers/ai.py`:

#### 1. **Enhanced Coach System Prompt**
- Witty, encouraging personality (inspired by Silicon Valley HBO show)
- Better guidance on explaining terms with context
- Personalized teaching based on user's mastery level
- Spaced repetition strategy

#### 2. **Better Quiz Generation**
- Structured quiz format with multiple question types
- Focuses on user's weak areas (low mastery terms)
- Context-aware difficulty matching
- Real-world startup scenario questions

#### 3. **Improved Jargon Translator**
- Converts jargon to plain English and vice versa
- Breaks down each term with definition + example
- Suggests improved professional versions of sentences
- Explains why terms are used in context

#### 4. **Smart Context Awareness**
- `get_user_learning_context()` function pulls user's learning history
- Coach adapts explanations based on what they've already learned
- Quiz prioritizes weak areas
- All AI responses personalized to user's level

### System Prompts Added:

**COACH_SYSTEM_PROMPT**
- Friendly, sarcastic tone
- Definition + real-world context + example approach
- Adapts to user's mastery level
- Uses spaced repetition

**QUIZ_SYSTEM_PROMPT**
- 5 questions per request
- Mix of multiple choice and short answer
- Focus on weak areas
- Real tech/startup situations

**TRANSLATOR_SYSTEM_PROMPT**
- Identifies Valley Speak jargon
- Provides plain English translation
- Breaks down each term
- Offers polished professional versions

### API Endpoints (Unchanged):

```
POST /api/ai/coach
- Multi-turn conversation with context awareness
- Request: { message, conversation_history }
- Response: { response }

POST /api/ai/quiz
- Generate personalized quiz questions
- Request: { count } (optional, default 5)
- Response: { response }

POST /api/ai/translate
- Translate jargon to plain English
- Request: { sentence }
- Response: { response }
```

### Pydantic Models:

```python
class CoachRequest(BaseModel):
    message: str
    conversation_history: Optional[List[Dict[str, str]]] = []

class QuizRequest(BaseModel):
    count: Optional[int] = 5

class TranslateRequest(BaseModel):
    sentence: str

class AIResponse(BaseModel):
    response: str
```

### Helper Functions:

**`get_user_learning_context(db, user_id)`**
- Retrieves user's learning records from database
- Formats as readable context for Claude
- Includes mastery levels and review counts
- Limits to last 15 records for token efficiency

### Model Used:
- `claude-3-5-sonnet-20240620` (or `claude-sonnet-4-6` if available)

### Temperature Settings:
- **Coach**: 0.7 (creative, conversational)
- **Quiz**: 0.6 (balanced, consistent)
- **Translator**: 0.5 (precise, accurate)

### Max Tokens:
- **Coach**: 800 tokens
- **Quiz**: 1200 tokens
- **Translator**: 700 tokens

### How It Works:

1. **Coach Endpoint**
   ```
   User sends message → get_user_learning_context → Claude responds with context
   Claude knows user's mastery levels and adapts explanation accordingly
   Maintains conversation history for multi-turn dialogue
   ```

2. **Quiz Endpoint**
   ```
   Request quiz → get_user_learning_context → Claude generates quiz
   Quiz focuses on terms with low mastery levels
   Questions are real-world startup scenarios
   ```

3. **Translate Endpoint**
   ```
   User provides sentence → Claude translates to/from Valley Speak
   Breaks down each term
   Explains why terms are used in that context
   Offers improved professional version
   ```

### Updated Files:

#### `backend/app/main.py`
- Changed import from `from app.routes import ai` 
- To: `from routers import ai`
- Router is included via `app.include_router(ai.router)`

### Notes for Development:

1. **Authentication**: Currently hardcoded to `current_user_id = 1` as placeholder
   - TODO: Replace with real JWT authentication from `get_current_user()`

2. **Conversation History**: Stored in request (ephemeral)
   - TODO: Store in database for persistent multi-turn conversations

3. **Rate Limiting**: Not implemented
   - TODO: Add rate limiting to AI endpoints to prevent abuse

4. **Token Counting**: Not tracked
   - TODO: Count tokens used and include in response for cost tracking

### Testing the New AI Router:

#### Via Swagger UI:
1. Visit `http://localhost:8000/docs`
2. Find `/api/ai/coach`, `/api/ai/quiz`, `/api/ai/translate`
3. Click "Try it out"
4. Send requests and see enhanced responses

#### Via cURL:

**Coach:**
```bash
curl -X POST http://localhost:8000/api/ai/coach \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Explain what Series A funding is",
    "conversation_history": []
  }'
```

**Quiz:**
```bash
curl -X POST http://localhost:8000/api/ai/quiz \
  -H "Content-Type: application/json" \
  -d '{"count": 5}'
```

**Translate:**
```bash
curl -X POST http://localhost:8000/api/ai/translate \
  -H "Content-Type: application/json" \
  -d '{"sentence": "We need to pivot our MVP to find product-market fit"}'
```

### Future Enhancements:

- [ ] Persistent conversation storage in database
- [ ] Real JWT authentication integration
- [ ] Rate limiting and token tracking
- [ ] Conversation summaries and learning recommendations
- [ ] Multi-language support
- [ ] Streaming responses for long outputs
- [ ] User feedback on response quality
- [ ] Analytics on most confused terms

---

**Status**: ✅ Ready to test  
**Last Updated**: 2024-01-16
