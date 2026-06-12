# ValleySpeak AI - Step-by-Step Testing Guide

## Prerequisites

Before testing, make sure you have:
- ✅ Docker and Docker Compose installed
- ✅ Valid `ANTHROPIC_API_KEY` in `.env` file
- ✅ Ports 3000, 8000, and 5432 available (not in use)

---

## Step 1: Start the Application

### 1.1 Navigate to project directory
```bash
cd ~/fullstack-course/ValleySpeak_AI
```

### 1.2 Verify your .env file has the API key
```bash
cat .env | grep ANTHROPIC_API_KEY
```
Expected output: `ANTHROPIC_API_KEY=sk-ant-...` (your real key)

### 1.3 Start the full stack
```bash
docker compose up --build
```

**Wait for all services to start.** You should see:
```
postgres_1  | database system is ready to accept connections
backend_1   | INFO:     Uvicorn running on http://0.0.0.0:8000
frontend_1  | ready - started server on 0.0.0.0:3000
```

Takes ~30-60 seconds on first run.

### 1.4 Verify all services are healthy
Open a new terminal and run:
```bash
docker ps
```

You should see 3 containers running:
- `valleyspeak_ai-postgres-1` (PORT 5432)
- `valleyspeak_ai-backend-1` (PORT 8000)
- `valleyspeak_ai-frontend-1` (PORT 3000)

---

## Step 2: Test Backend (API Endpoints)

### 2.1 Check Backend Health
```bash
curl http://localhost:8000/health
```

Expected response:
```json
{"status": "healthy"}
```

### 2.2 View API Documentation
Open in browser: **http://localhost:8000/docs**

You should see:
- ✅ All 13 endpoints listed
- ✅ Swagger UI for interactive testing
- ✅ Models schema definitions

### 2.3 Test Registration Endpoint
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "username": "testuser",
    "password": "testpass123"
  }'
```

Expected response:
```json
{
  "id": 1,
  "email": "testuser@example.com",
  "username": "testuser"
}
```

### 2.4 Test Login Endpoint
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "testpass123"
  }'
```

Expected response:
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer"
}
```

**Save the access_token** - you'll need it for authenticated requests.

### 2.5 Test Terms Endpoint (with token)
```bash
TOKEN="<paste-your-access_token-here>"

curl -X GET http://localhost:8000/api/terms \
  -H "Authorization: Bearer $TOKEN"
```

Expected response: Array of startup terms (pre-seeded)
```json
[
  {
    "id": 1,
    "term": "Unicorn",
    "definition": "A privately-held startup company valued at over $1 billion",
    ...
  },
  ...
]
```

### 2.6 Test Learning Records Endpoint
```bash
curl -X POST http://localhost:8000/api/learning/records \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "term_id": 1,
    "mastery_level": 3
  }'
```

Expected response: Learning record created
```json
{
  "id": 1,
  "user_id": 1,
  "term_id": 1,
  "mastery_level": 3,
  "times_reviewed": 0,
  ...
}
```

### 2.7 Test AI Coach Endpoint
```bash
curl -X POST http://localhost:8000/api/ai/coach \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What does unicorn mean in startup context?"
  }'
```

Expected response: AI-generated coaching message
```json
{
  "response": "A unicorn in the startup world refers to a privately-held company valued at over $1 billion. It's a rare achievement...",
  "conversation_id": null
}
```

### 2.8 Test Quiz Generation Endpoint
```bash
curl -X POST http://localhost:8000/api/ai/quiz \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "num_questions": 3,
    "difficulty": "beginner"
  }'
```

Expected response: AI-generated quiz questions

---

## Step 3: Test Frontend (Web Interface)

### 3.1 Access the Application
Open browser: **http://localhost:3000**

You should see the login page with ValleySpeak AI branding.

### 3.2 Test User Registration
1. Click **"Sign Up"** button
2. Fill form:
   - Email: `frontend-test@example.com`
   - Username: `frontendtest`
   - Password: `testpass123`
3. Click **Register**
4. ✅ Should redirect to dashboard

### 3.3 Test Dashboard Page
After login, you should see:
- ✅ "Welcome to ValleySpeak AI" heading
- ✅ Daily Term card (shows "Unicorn")
- ✅ Learning Streak card (shows 0)
- ✅ Three navigation cards: Glossary, Practice, Coach

### 3.4 Test Navigation
Click on each navigation item in the top menu:
- ✅ **Glossary** - Shows list of terms
- ✅ **Practice** - Shows quiz generator
- ✅ **Coach** - Shows chat interface
- ✅ **My Learning** - Shows learning records

### 3.5 Test Glossary Page
1. Click **Glossary** in nav
2. ✅ See list of startup terms in cards
3. Click **"Show more"** on any term card
   - ✅ See full details: definition, example, when to use, fun fact
4. Test search functionality:
   - Type "unicorn" in search box
   - ✅ Results filter in real-time
5. Test category filters:
   - Click **"Funding"** button
   - ✅ Shows only funding-related terms

### 3.6 Test Learning Records (CRUD)
1. Go to **Glossary**
2. On any term card, click mastery level buttons (1-5)
   - ✅ Button should be highlighted
   - Record created in backend
3. Go to **My Learning**
   - ✅ Your marked term appears in list
4. Test Update: Click a higher mastery level
   - ✅ Display updates
5. Test Delete: Click trash icon
   - ✅ Confirmation dialog appears
   - Click confirm
   - ✅ Record removed from list

### 3.7 Test Coach Page
1. Click **Coach** in nav
2. See AI Coach greeting message
3. Type a message: "Explain what a Series A round is"
4. Click **Send**
   - ✅ Loading spinner appears
   - ✅ After ~2-3 seconds, AI response appears
   - Response should be context-aware to your learned terms
5. Send another message (multi-turn conversation):
   - Type: "Can you give me an example?"
   - ✅ AI response references previous message
6. Test Translator tab:
   - Click **Translator** tab
   - Type: "EBITDA"
   - Click **Translate**
   - ✅ AI explains what EBITDA means

### 3.8 Test Practice Page
1. Click **Practice** in nav
2. Set number of questions to 5
3. Click **Generate Quiz**
   - ✅ Loading spinner appears
   - ✅ Quiz questions appear (focuses on your weak areas)
4. Read questions and verify they make sense
5. Click **Clear Quiz**
   - ✅ Quiz disappears

### 3.9 Test Responsive Design
1. Open browser DevTools (F12)
2. Click device toolbar (phone icon)
3. Test different screen sizes:
   - Mobile (375px)
   - Tablet (768px)
   - Desktop (1024px)
4. ✅ Layout should adjust smoothly
5. ✅ Text should be readable on all sizes
6. ✅ Cards should stack on mobile

### 3.10 Test Loading & Error States
1. Open Network tab in DevTools (F12)
2. Set throttling to "Slow 3G"
3. Generate a quiz
   - ✅ Loading spinner appears while waiting
4. Test error handling:
   - Stop the backend: `docker stop valleyspeak_ai-backend-1`
   - Try to send a coach message
   - ✅ Error message displays gracefully
   - Restart backend: `docker start valleyspeak_ai-backend-1`

---

## Step 4: Test Database & Persistence

### 4.1 Verify Database Seeding
```bash
docker exec valleyspeak_ai-postgres-1 psql -U postgres -d valleyspeak_db -c "SELECT COUNT(*) FROM terms;"
```

Expected output: Should show a number > 0 (number of pre-seeded terms)

### 4.2 Test Data Persistence
1. Create a learning record via UI (go to Glossary, mark a term)
2. Stop all containers: `docker compose down`
3. Restart: `docker compose up`
4. Login again with same credentials
5. Go to **My Learning**
   - ✅ Your learning record still exists!

### 4.3 Check Database Tables
```bash
docker exec valleyspeak_ai-postgres-1 psql -U postgres -d valleyspeak_db -c "\dt"
```

You should see tables:
- users
- terms
- user_learning_records
- conversations
- conversation_messages

---

## Step 5: Test Authentication & Security

### 5.1 Test Invalid Credentials
1. Go to login page
2. Try email/password that don't exist
   - ✅ Error message appears

### 5.2 Test Protected Routes
1. Clear cookies/logout
2. Try to access: `http://localhost:3000/glossary` directly
   - ✅ Redirected to `/login`

### 5.3 Test Token Validity
1. Login and copy the JWT token from Network tab
2. Test with invalid token:
```bash
curl -X GET http://localhost:8000/api/learning/records \
  -H "Authorization: Bearer invalid-token-here"
```
Expected: 401 Unauthorized error

---

## Step 6: Full Integration Test (Complete User Journey)

### 6.1 New User Flow
1. **Register** new account
2. **Login** with credentials
3. Go to **Glossary**, search for "unicorn"
4. Click mastery buttons to mark as "learned" (level 3)
5. Go to **Coach**
6. Ask: "What's the difference between a unicorn and a decacorn?"
   - ✅ AI provides context-aware response
7. Go to **Practice**
8. Generate a 5-question quiz
9. Go to **My Learning**
   - ✅ See your marked term with mastery level
10. Update mastery to level 5
11. Delete the record
    - ✅ Record disappears

---

## Step 7: Performance Testing

### 7.1 Test Response Times
Use DevTools Network tab or curl with timing:
```bash
curl -w "\nTime: %{time_total}s\n" -X GET http://localhost:8000/api/terms
```

Expected: < 1 second for API responses

### 7.2 Test with Multiple Terms
1. Go to Glossary
2. Mark 10+ different terms with various mastery levels
3. Go to Practice and generate quiz
   - ✅ Should take 2-3 seconds (AI processing time)
4. Go to Coach and send message
   - ✅ Should take 2-3 seconds, AI has full context

---

## Step 8: Cleanup

### 8.1 Stop Services
```bash
docker compose down
```

### 8.2 Remove Volumes (clean database)
```bash
docker compose down -v
```

### 8.3 Restart Fresh
```bash
docker compose up --build
```

---

## Troubleshooting

### Issue: Ports already in use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 8000
lsof -ti:8000 | xargs kill -9

# Kill process on port 5432
lsof -ti:5432 | xargs kill -9
```

### Issue: API Key not found error
```bash
# Check if .env exists in project root
cat ~/fullstack-course/ValleySpeak_AI/.env

# Verify ANTHROPIC_API_KEY is set
echo $ANTHROPIC_API_KEY
```

### Issue: Database connection error
```bash
# Check postgres logs
docker logs valleyspeak_ai-postgres-1

# Restart postgres
docker restart valleyspeak_ai-postgres-1
```

### Issue: Frontend shows "Failed to fetch"
```bash
# Check backend is running
curl http://localhost:8000/health

# Check NEXT_PUBLIC_API_URL in .env
cat ~/fullstack-course/ValleySpeak_AI/.env | grep NEXT_PUBLIC_API_URL
```

### Issue: AI responses are empty
- Verify ANTHROPIC_API_KEY is valid and has credits
- Check backend logs: `docker logs valleyspeak_ai-backend-1`
- Look for Anthropic API error messages

---

## Testing Checklist

Use this to track your testing progress:

```
Backend Tests:
  [ ] Health endpoint returns healthy
  [ ] Register creates new user
  [ ] Login returns JWT token
  [ ] Get terms returns list
  [ ] Create learning record works
  [ ] AI coach endpoint returns response
  [ ] Quiz generation returns questions
  [ ] Translation endpoint works

Frontend Tests:
  [ ] Login page loads
  [ ] Register flow works
  [ ] Dashboard displays
  [ ] Glossary shows terms
  [ ] Search filters terms
  [ ] Category filters work
  [ ] Can mark mastery levels
  [ ] My Learning shows records
  [ ] Can update mastery level
  [ ] Can delete record
  [ ] Coach chat works
  [ ] Quiz generation works
  [ ] Translator works
  [ ] Responsive design works
  [ ] Loading spinners appear
  [ ] Error messages display

Database Tests:
  [ ] Data persists across restart
  [ ] All tables created
  [ ] Terms are seeded

Security Tests:
  [ ] Invalid credentials rejected
  [ ] Protected routes redirect
  [ ] Invalid token rejected
```

---

## Performance Benchmarks (Expected)

| Operation | Expected Time |
|-----------|---|
| Load glossary | < 500ms |
| Search terms | < 200ms |
| AI Coach response | 2-3 seconds |
| Quiz generation | 2-3 seconds |
| Database query | < 100ms |

---

## Demo Scenario (5 minutes)

If presenting to instructors:

1. **Start app** (10 sec): `docker compose up`
2. **Register** (20 sec): Create test account
3. **Show glossary** (20 sec): Search and filter
4. **Mark a term** (10 sec): Select mastery level
5. **Ask coach a question** (30 sec): Show AI response with context
6. **Generate quiz** (30 sec): Show personalized questions
7. **Show My Learning** (10 sec): Display progress tracking
8. **Total: ~2 minutes** with explanations

---

Done! You now have a complete testing guide. Start with Step 1 and work through each section.
