from anthropic import Anthropic
from sqlalchemy.orm import Session
from app.config import settings
from app.models import UserLearningRecord, Term
import os

class AICoach:
    def __init__(self):
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise ValueError("ANTHROPIC_API_KEY environment variable not set")
        self.client = Anthropic(api_key=api_key)
        self.model = "claude-sonnet-4-6"
        # Store conversation history per user (in production, use a real database)
        self.conversations = {}

    async def get_user_learning_context(self, user_id: int, db: Session) -> str:
        records = db.query(UserLearningRecord).filter(
            UserLearningRecord.user_id == user_id
        ).options(
            db.joinedload(UserLearningRecord.term)
        ).all()

        if not records:
            return "The user hasn't started learning any terms yet."

        learned_terms = []
        for record in records:
            if record.mastery_level > 0:
                learned_terms.append(
                    f"- {record.term.term} (mastery: {record.mastery_level}/5, reviewed {record.times_reviewed} times)"
                )

        weak_areas = []
        for record in records:
            if record.mastery_level <= 2:
                weak_areas.append(f"- {record.term.term} (current mastery: {record.mastery_level}/5)")

        context = "User's Learning Progress:\n"
        if learned_terms:
            context += f"\nStrong Areas:\n" + "\n".join(learned_terms)
        if weak_areas:
            context += f"\nWeak Areas to Focus On:\n" + "\n".join(weak_areas)

        return context

    async def coach_message(self, user_id: int, message: str, db: Session) -> str:
        learning_context = await self.get_user_learning_context(user_id, db)

        conversation_id = str(user_id)
        if conversation_id not in self.conversations:
            self.conversations[conversation_id] = []

        system_prompt = f"""You are an expert coach helping someone learn Silicon Valley startup jargon and terminology. Your role is to:
1. Explain startup terms in an engaging and accessible way
2. Use real-world examples from famous startups
3. Connect terms to the user's current learning level
4. Provide personalized guidance based on their progress
5. Ask clarifying questions to deepen understanding
6. Share interesting facts about how terms are used in the startup world

{learning_context}

Be conversational, encouraging, and adapt your explanations to the user's demonstrated mastery level."""

        self.conversations[conversation_id].append({
            "role": "user",
            "content": message
        })

        response = self.client.messages.create(
            model=self.model,
            max_tokens=1024,
            system=system_prompt,
            messages=self.conversations[conversation_id]
        )

        assistant_message = response.content[0].text
        self.conversations[conversation_id].append({
            "role": "assistant",
            "content": assistant_message
        })

        return assistant_message

    async def generate_quiz(self, user_id: int, num_questions: int, difficulty: str, db: Session) -> str:
        records = db.query(UserLearningRecord).filter(
            UserLearningRecord.user_id == user_id
        ).options(
            db.joinedload(UserLearningRecord.term)
        ).all()

        if not records:
            return "No terms to quiz on yet. Please learn some terms first from the glossary!"

        weak_terms = [r for r in records if r.mastery_level <= 2]
        if not weak_terms:
            weak_terms = records

        term_list = ", ".join([t.term.term for t in weak_terms[:10]])

        prompt = f"""Generate {num_questions} engaging quiz questions about these startup terms: {term_list}

For each question, provide:
1. The question itself
2. 4 multiple choice options (A, B, C, D)
3. The correct answer
4. A brief explanation

Format as a numbered list. Make the questions progressively harder and test real understanding, not just memorization."""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=2000,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )

        return response.content[0].text

    async def translate_jargon(self, jargon: str) -> str:
        prompt = f"""Explain this startup jargon term in simple, everyday language:

"{jargon}"

Provide:
1. A simple definition (1-2 sentences)
2. An example of how it's used in context
3. Why it matters in the startup world
4. A fun fact or interesting note"""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=500,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )

        return response.content[0].text
