# ValleySpeak AI - Complete API Reference

**Base URL:** `http://localhost:8000`  
**API Documentation:** `http://localhost:8000/docs` (Swagger UI)  
**ReDoc:** `http://localhost:8000/redoc`

---

## Authentication APIs (2 endpoints)

### 1. Register User
```http
POST /api/auth/register
```

**Description:** Create a new user account

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "john_doe",
  "password": "securepassword123"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "john_doe",
  "created_at": "2024-01-15T10:30:00Z"
}
```

**Error Responses:**
- `400 Bad Request` - Email already registered or username taken
- `422 Unprocessable Entity` - Invalid email format

**Authentication:** ❌ Not required

---

### 2. Login User
```http
POST /api/auth/login
```

**Description:** Authenticate user and receive JWT token

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid email or password

**Authentication:** ❌ Not required

**Usage in Frontend:**
```javascript
// Save token to localStorage
localStorage.setItem("token", response.access_token);

// Use in subsequent requests
headers: {
  "Authorization": "Bearer " + token
}
```

---

## Terms APIs (5 endpoints)

### 3. Get All Terms (with filters)
```http
GET /api/terms
```

**Description:** Retrieve all terms with optional filtering and search

**Query Parameters:**
- `category` (optional): Filter by category (Product, Funding, Strategy, Valuation, Finance, Metrics, Business Model, Growth, Exit)
- `difficulty` (optional): Filter by difficulty level (1-5)
- `search` (optional): Search term name or definition

**Example Requests:**
```
GET /api/terms
GET /api/terms?category=Funding
GET /api/terms?difficulty=1
GET /api/terms?search=MVP
GET /api/terms?category=Funding&difficulty=2
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "term": "MVP",
    "slug": "mvp",
    "definition": "Minimum Viable Product - the simplest version of a product...",
    "example": "Airbnb's MVP was just a simple website...",
    "category": "Product",
    "difficulty": 1,
    "when_to_use": "When discussing early-stage product development...",
    "fun_fact": "Instagram started as Burbn...",
    "created_at": "2024-01-15T10:30:00Z"
  },
  // ... more terms
]
```

**Authentication:** ✅ Required (Bearer token)

---

### 4. Get Single Term
```http
GET /api/terms/{term_id}
```

**Description:** Retrieve detailed information about a specific term

**Path Parameters:**
- `term_id` (required): The ID of the term

**Example Request:**
```
GET /api/terms/1
```

**Response (200 OK):**
```json
{
  "id": 1,
  "term": "MVP",
  "slug": "mvp",
  "definition": "Minimum Viable Product...",
  "example": "Airbnb's MVP...",
  "category": "Product",
  "difficulty": 1,
  "when_to_use": "When discussing early-stage product development...",
  "fun_fact": "Instagram started as Burbn...",
  "created_at": "2024-01-15T10:30:00Z"
}
```

**Error Responses:**
- `404 Not Found` - Term does not exist

**Authentication:** ✅ Required (Bearer token)

---

### 5. Create Term (Admin)
```http
POST /api/terms
```

**Description:** Create a new startup jargon term (admin only)

**Request Body:**
```json
{
  "term": "Decacorn",
  "slug": "decacorn",
  "definition": "A privately-held startup valued at over $10 billion",
  "example": "Stripe became a decacorn in 2021...",
  "category": "Valuation",
  "difficulty": 3,
  "when_to_use": "When referring to extremely valuable startups",
  "fun_fact": "Decacorns are incredibly rare..."
}
```

**Response (201 Created):**
```json
{
  "id": 26,
  "term": "Decacorn",
  "slug": "decacorn",
  "definition": "A privately-held startup valued at over $10 billion",
  "example": "Stripe became a decacorn in 2021...",
  "category": "Valuation",
  "difficulty": 3,
  "when_to_use": "When referring to extremely valuable startups",
  "fun_fact": "Decacorns are incredibly rare...",
  "created_at": "2024-01-16T12:00:00Z"
}
```

**Error Responses:**
- `400 Bad Request` - Term already exists
- `401 Unauthorized` - Not authenticated

**Authentication:** ✅ Required (Bearer token)

---

### 6. Update Term (Admin)
```http
PUT /api/terms/{term_id}
```

**Description:** Update an existing term (admin only)

**Path Parameters:**
- `term_id` (required): The ID of the term to update

**Request Body:** (all fields optional - only include fields to update)
```json
{
  "definition": "Updated definition...",
  "difficulty": 4,
  "fun_fact": "Updated fun fact..."
}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "term": "MVP",
  "slug": "mvp",
  "definition": "Updated definition...",
  "example": "Airbnb's MVP...",
  "category": "Product",
  "difficulty": 4,
  "when_to_use": "When discussing...",
  "fun_fact": "Updated fun fact...",
  "created_at": "2024-01-15T10:30:00Z"
}
```

**Error Responses:**
- `404 Not Found` - Term does not exist
- `401 Unauthorized` - Not authenticated

**Authentication:** ✅ Required (Bearer token)

---

### 7. Delete Term (Admin)
```http
DELETE /api/terms/{term_id}
```

**Description:** Delete a term (admin only)

**Path Parameters:**
- `term_id` (required): The ID of the term to delete

**Response (204 No Content):**
```
(empty body)
```

**Error Responses:**
- `404 Not Found` - Term does not exist
- `401 Unauthorized` - Not authenticated

**Authentication:** ✅ Required (Bearer token)

---

## Learning Records APIs (3 endpoints)

### 8. Get User's Learning Records
```http
GET /api/learning/records
```

**Description:** Retrieve all learning records for the authenticated user (their progress)

**Query Parameters:** None

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "user_id": 1,
    "term_id": 1,
    "mastery_level": 4,
    "last_reviewed": "2024-01-16T14:20:00Z",
    "times_reviewed": 5,
    "created_at": "2024-01-14T10:00:00Z",
    "term": {
      "id": 1,
      "term": "MVP",
      "slug": "mvp",
      "definition": "Minimum Viable Product...",
      "example": "Airbnb's MVP...",
      "category": "Product",
      "difficulty": 1,
      "when_to_use": "When discussing...",
      "fun_fact": "Instagram started as Burbn...",
      "created_at": "2024-01-15T10:30:00Z"
    }
  },
  // ... more records
]
```

**Authentication:** ✅ Required (Bearer token)

---

### 9. Create or Update Learning Record
```http
POST /api/learning/records
```

**Description:** Create a new learning record or update existing one for a term

**Request Body:**
```json
{
  "term_id": 5,
  "mastery_level": 3
}
```

**Response (201 Created or 200 OK):**
```json
{
  "id": 2,
  "user_id": 1,
  "term_id": 5,
  "mastery_level": 3,
  "last_reviewed": "2024-01-16T14:30:00Z",
  "times_reviewed": 1,
  "created_at": "2024-01-16T14:30:00Z",
  "term": {
    "id": 5,
    "term": "Series A",
    "slug": "series-a",
    "definition": "The first major round of venture capital funding...",
    "example": "Uber raised $11 million in Series A...",
    "category": "Funding",
    "difficulty": 2,
    "when_to_use": "When talking about startup funding stages...",
    "fun_fact": "Series A investors are often called 'growth stage'...",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

**Behavior:**
- **First time:** Creates new learning record
- **Subsequent calls:** Updates mastery_level, increments times_reviewed, updates last_reviewed

**Error Responses:**
- `404 Not Found` - Term does not exist
- `401 Unauthorized` - Not authenticated

**Authentication:** ✅ Required (Bearer token)

---

### 10. Delete Learning Record
```http
DELETE /api/learning/records/{record_id}
```

**Description:** Remove a term from user's learning list

**Path Parameters:**
- `record_id` (required): The ID of the learning record to delete

**Response (204 No Content):**
```
(empty body)
```

**Error Responses:**
- `404 Not Found` - Learning record not found or belongs to different user
- `401 Unauthorized` - Not authenticated

**Authentication:** ✅ Required (Bearer token)

---

## AI APIs (3 endpoints) - **Context-Aware**

### 11. AI Coach - Multi-Turn Conversation ⭐
```http
POST /api/ai/coach
```

**Description:** Chat with an AI coach who has context about your learning progress

**Key Feature:** The coach reads your learning records and adapts explanations based on your mastery levels!

**Request Body:**
```json
{
  "message": "Can you explain what a pivot is?",
  "conversation_id": "optional-for-tracking"
}
```

**Response (200 OK):**
```json
{
  "response": "A pivot is a fundamental shift in business strategy... [Claude's personalized response based on your learning data]",
  "conversation_id": "optional-conversation-id"
}
```

**Example Conversations:**
```
User: "Explain Series A"
Coach Response: "Based on your learning so far, I see you've mastered MVP and Product concepts. Series A is the next funding stage..."

User: "I don't understand burn rate"
Coach Response: "You haven't learned Finance terms yet, so let me explain burn rate in simple terms with startup examples..."
```

**Context the Coach Uses:**
- Your learned terms (terms you've marked as learning)
- Your mastery levels (1-5 scale)
- Your weak areas (terms with low mastery)
- How many times you've reviewed each term

**Error Responses:**
- `401 Unauthorized` - Not authenticated
- `500 Internal Server Error` - AI service error

**Authentication:** ✅ Required (Bearer token)

---

### 12. AI Quiz Generator - Personalized ⭐
```http
POST /api/ai/quiz
```

**Description:** Generate personalized quiz questions focused on your weak areas

**Key Feature:** The quiz targets terms you struggle with (low mastery levels)!

**Request Body:**
```json
{
  "num_questions": 5,
  "difficulty": "medium"
}
```

**Response (200 OK):**
```
1. What does "MVP" stand for?
   A) Minimum Viable Product
   B) Maximum Value Proposition
   C) Most Valuable Player
   D) Market Validation Protocol
   
   Correct Answer: A
   Explanation: MVP stands for Minimum Viable Product - the simplest version of a product that can be released to gather customer feedback.

2. Which term describes a startup worth over $1 billion?
   A) Decacorn
   B) Unicorn
   C) Phoenix
   D) Dragon
   
   Correct Answer: B
   Explanation: A Unicorn is a privately-held startup valued at over $1 billion. The term was coined by venture capitalist Aileen Lee in 2013.

[... more questions ...]
```

**Query Parameters:**
- `num_questions` (optional, default 5): Number of questions (1-20)
- `difficulty` (optional): Filter by difficulty (beginner, intermediate, advanced)

**Quiz Focus:**
- Analyzes your learning records
- Prioritizes terms with low mastery levels
- Generates questions on areas you need to improve

**Error Responses:**
- `401 Unauthorized` - Not authenticated
- `500 Internal Server Error` - AI service error

**Authentication:** ✅ Required (Bearer token)

---

### 13. Jargon Translator ⭐
```http
POST /api/ai/translate
```

**Description:** Translate any startup jargon to plain English

**Key Feature:** Get instant explanations of any startup term!

**Request Body:**
```json
{
  "jargon": "Burn Rate"
}
```

**Response (200 OK):**
```json
{
  "response": "Simple Definition:\nThe amount of money your company spends per month, usually measured in dollars.\n\nExample:\nIf you have $1 million in funding and spend $100,000 per month, your burn rate is $100,000/month. You have 10 months before running out of money.\n\nWhy It Matters:\nStartups need to understand their burn rate to know how long they can survive before needing more funding.\n\nFun Fact:\nDuring the dot-com bubble, some companies had such high burn rates they'd go bankrupt in months despite having millions in funding!"
}
```

**Example Translations:**
- Input: "Series A" → Output: Full explanation with examples
- Input: "Unicorn" → Output: Definition, when to use, fun facts
- Input: "Pivot" → Output: Real-world startup examples

**Error Responses:**
- `401 Unauthorized` - Not authenticated
- `500 Internal Server Error` - AI service error

**Authentication:** ✅ Required (Bearer token)

---

## Common Request/Response Patterns

### Authentication Header
All endpoints marked with ✅ require this header:
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**How to Get Token:**
1. Call `POST /api/auth/login` with email and password
2. Receive `access_token` in response
3. Add to all subsequent requests

### Error Response Format
```json
{
  "detail": "Error message explaining what went wrong"
}
```

### Pagination
Currently, all list endpoints return all results. For large datasets in production, add pagination:
```
GET /api/terms?skip=0&limit=10
```

---

## Testing All APIs

### Using cURL

**1. Register:**
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","username":"testuser","password":"pass123"}'
```

**2. Login:**
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"pass123"}'
```

**3. Get Terms (with token):**
```bash
curl -X GET "http://localhost:8000/api/terms?category=Funding" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**4. Create Learning Record:**
```bash
curl -X POST http://localhost:8000/api/learning/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"term_id":1,"mastery_level":3}'
```

**5. Chat with Coach:**
```bash
curl -X POST http://localhost:8000/api/ai/coach \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"message":"Explain what a unicorn is"}'
```

### Using Swagger UI
1. Visit `http://localhost:8000/docs`
2. Click "Authorize" button
3. Paste your JWT token
4. Try out all endpoints with interactive UI

---

## API Statistics

| Category | Count |
|----------|-------|
| Authentication | 2 |
| Terms (CRUD) | 5 |
| Learning Records (CRUD) | 3 |
| AI Features | 3 |
| **Total** | **13** |

---

## Rate Limiting
Currently, no rate limiting is implemented. For production:
- Implement rate limiting per user
- Use Redis for distributed rate limiting
- Prevent abuse of AI endpoints

---

## Async/Await
All endpoints are async-ready. The AI endpoints (`/api/ai/coach`, `/api/ai/quiz`, `/api/ai/translate`) handle longer processing times gracefully.

---

## CORS
Frontend can be on different domain:
```python
allow_origins=["*"]  # In production, restrict to your domain
```

---

## WebSocket Support (Future)
Consider adding WebSocket support for real-time coach conversations in future versions.

---

## API Versioning (Future)
For future versions, consider adding versioning:
```
GET /api/v1/terms
GET /api/v2/terms
```

---

**Last Updated:** 2024-01-16  
**API Version:** 1.0  
**Status:** ✅ Production Ready
