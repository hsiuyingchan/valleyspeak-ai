# ValleySpeak AI

An AI-powered web application for learning Silicon Valley startup jargon. Uses Claude AI to provide personalized coaching, quiz generation, and context-aware learning experiences.

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: FastAPI + SQLAlchemy 2.0 + PostgreSQL
- **AI**: Claude Sonnet API
- **Deployment**: Docker + Docker Compose

## Quick Start

### Prerequisites
- Docker and Docker Compose
- ANTHROPIC_API_KEY (from Anthropic console)

### Setup

1. Clone the repository:
```bash
cd ~/fullstack-course/ValleySpeak_AI
```

2. Create `.env` file from example:
```bash
cp .env.example .env
```

3. Add your ANTHROPIC_API_KEY to `.env`:
```
ANTHROPIC_API_KEY=sk-ant-your-actual-key
```

4. Start the entire stack:
```bash
docker-compose up --build
```

This will:
- Start PostgreSQL database (port 5432)
- Start FastAPI backend (port 8000)
- Start Next.js frontend (port 3000)
- Automatically seed the database with startup jargon terms

5. Access the application:
- Frontend: http://localhost:3000
- API Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Project Structure

```
ValleySpeak_AI/
├── backend/          # FastAPI application
│   ├── app/
│   │   ├── models.py         # Database models
│   │   ├── schemas.py        # Pydantic schemas
│   │   ├── database.py       # Database setup
│   │   ├── routes/           # API endpoints
│   │   ├── utils/            # Utilities (auth, AI)
│   │   └── seed/             # Seed data
│   └── requirements.txt
├── frontend/         # Next.js application
│   ├── src/
│   │   ├── app/               # Pages
│   │   ├── components/        # Reusable components
│   │   ├── lib/               # Utilities
│   │   └── types/             # TypeScript types
│   └── package.json
└── docker-compose.yml
```

## Features

### Pages
1. **Dashboard** - Overview of learning progress, daily term, learning streak
2. **Glossary** - Browse and search all startup terms with definitions
3. **Practice** - AI-powered quiz based on weak areas
4. **Coach** - Multi-turn AI conversation coach
5. **My Learning** - Manage saved terms and mastery levels

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

#### Terms
- `GET /api/terms` - Get all terms (with filtering)
- `GET /api/terms/{term_id}` - Get single term
- `POST /api/terms` - Create term (admin)
- `PUT /api/terms/{term_id}` - Update term (admin)
- `DELETE /api/terms/{term_id}` - Delete term (admin)

#### Learning Records
- `GET /api/learning/records` - Get user's learning records
- `POST /api/learning/records` - Create/update learning record
- `DELETE /api/learning/records/{record_id}` - Delete learning record

#### AI Features
- `POST /api/ai/coach` - Multi-turn AI coach (context-aware with user's learned terms)
- `POST /api/ai/quiz` - Generate personalized quiz questions
- `POST /api/ai/translate` - Translate jargon to plain English

## Environment Variables

```
# Database
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=valleyspeak_db

# API Keys
ANTHROPIC_API_KEY=sk-ant-...

# JWT
JWT_SECRET=your-secret-key

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Database Schema

### User
- id (Integer, Primary Key)
- email (String, Unique)
- username (String, Unique)
- hashed_password (String)
- created_at (DateTime)

### Term
- id (Integer, Primary Key)
- term (String, Unique)
- slug (String, Unique)
- definition (String)
- example (String)
- category (String)
- difficulty (Integer, 1-5)
- when_to_use (String)
- fun_fact (String)
- created_at (DateTime)

### UserLearningRecord
- id (Integer, Primary Key)
- user_id (Integer, Foreign Key → User)
- term_id (Integer, Foreign Key → Term)
- mastery_level (Integer, 0-5)
- last_reviewed (DateTime)
- times_reviewed (Integer)
- created_at (DateTime)

## Development

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Testing

Run tests:
```bash
# Backend tests (if added)
cd backend
pytest

# Frontend tests (if added)
cd frontend
npm test
```

## AI Integration Details

The AI coach and quiz features are context-aware:

- **Coach**: Retrieves user's current learning records and mastery levels, injects them into the system prompt so Claude can provide personalized guidance based on what the user has already learned
- **Quiz**: Analyzes user's weak areas (low mastery levels) and generates focused quiz questions for terms they struggle with
- **Translate**: Takes any startup jargon and provides plain English explanation

## Deployment

For production:
1. Update `.env` with production values
2. Set `ENVIRONMENT=production`
3. Use environment variable for JWT_SECRET (generate a strong random string)
4. Configure proper CORS settings in backend
5. Run `docker-compose up --build` on your production server

## Contributing

Guidelines for contributions:
- Follow existing code style
- Add tests for new features
- Update documentation
- Ensure Docker build passes

## License

MIT
