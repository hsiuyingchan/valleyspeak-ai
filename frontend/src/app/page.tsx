"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isAuthenticated } from "@/lib/auth";
import { getLearningStreak } from "@/lib/api";
import LoadingSpinner from "@/components/LoadingSpinner";
import Link from "next/link";

export default function Dashboard() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const auth = isAuthenticated();
    setAuthenticated(auth);
    setLoading(false);

    if (!auth) {
      router.push("/login");
    } else {
      fetchStreak();
    }
  }, [router]);

  const fetchStreak = async () => {
    try {
      const data = await getLearningStreak();
      setStreak(data.streak);
    } catch (error) {
      console.error("Failed to fetch learning streak:", error);
      setStreak(0);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!authenticated) {
    return null;
  }

  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center">
          Welcome to ValleySpeak AI 🚀
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-primary">📚 Daily Term</h2>
            <p className="text-gray-700 mb-4">
              <strong>Unicorn</strong> - A privately-held startup company valued at over $1 billion
            </p>
            <p className="text-gray-600 text-sm">Level 1 - Beginner</p>
          </div>

          <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-primary">🔥 Learning Streak</h2>
            <p className="text-5xl font-bold text-primary text-center mb-2">{streak}</p>
            <p className="text-gray-600 text-center">Days learning</p>
            <p className="text-sm text-gray-500 text-center mt-2">
              {streak > 0
                ? `Great job! Keep it up! 🚀`
                : `Come back daily to build your streak!`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/glossary">
            <div className="card cursor-pointer hover:shadow-lg transition-shadow">
              <h3 className="text-2xl font-bold mb-2 text-primary">📖</h3>
              <h4 className="text-lg font-bold mb-2">Glossary</h4>
              <p className="text-gray-600">
                Browse and search through all startup jargon terms
              </p>
            </div>
          </Link>

          <Link href="/practice">
            <div className="card cursor-pointer hover:shadow-lg transition-shadow">
              <h3 className="text-2xl font-bold mb-2 text-primary">✏️</h3>
              <h4 className="text-lg font-bold mb-2">Practice</h4>
              <p className="text-gray-600">
                Test your knowledge with AI-generated quizzes
              </p>
            </div>
          </Link>

          <Link href="/coach">
            <div className="card cursor-pointer hover:shadow-lg transition-shadow">
              <h3 className="text-2xl font-bold mb-2 text-primary">🎓</h3>
              <h4 className="text-lg font-bold mb-2">Coach</h4>
              <p className="text-gray-600">
                Chat with an AI coach for personalized guidance
              </p>
            </div>
          </Link>
        </div>

        <div className="card mt-12 bg-blue-50">
          <h3 className="text-2xl font-bold mb-4 text-primary">How It Works</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li>Start by exploring terms in the Glossary</li>
            <li>Mark your mastery level for terms you've learned</li>
            <li>Use the Coach to get AI-powered explanations and guidance</li>
            <li>Practice with quizzes focused on your weak areas</li>
            <li>Track your progress in My Learning section</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
