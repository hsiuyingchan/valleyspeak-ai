"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { generateQuiz } from "@/lib/api";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function PracticePage() {
  const router = useRouter();
  const [quiz, setQuiz] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [numQuestions, setNumQuestions] = useState(5);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
    }
  }, [router]);

  const handleGenerateQuiz = async () => {
    try {
      setLoading(true);
      const response = await generateQuiz(numQuestions);
      setQuiz(response.response);
    } catch (error) {
      console.error("Failed to generate quiz:", error);
      setQuiz("Failed to generate quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold mb-8 text-center">
        AI-Powered Quiz Practice ✏️
      </h1>

      <div className="max-w-3xl mx-auto card mb-8">
        <h2 className="text-2xl font-bold mb-6 text-primary">Generate New Quiz</h2>

        <div className="mb-6">
          <label className="block text-gray-700 font-semibold mb-2">
            Number of Questions:
          </label>
          <input
            type="number"
            min="1"
            max="20"
            value={numQuestions}
            onChange={(e) => setNumQuestions(parseInt(e.target.value))}
            className="input-field"
          />
        </div>

        <button
          onClick={handleGenerateQuiz}
          disabled={loading}
          className="w-full btn-primary disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate Quiz"}
        </button>
      </div>

      {quiz && (
        <div className="max-w-3xl mx-auto card bg-blue-50">
          <h2 className="text-2xl font-bold mb-6 text-primary">Your Quiz</h2>
          <div className="prose prose-sm max-w-none text-gray-800 whitespace-pre-wrap">
            {quiz}
          </div>
          <button
            onClick={() => setQuiz("")}
            className="mt-6 btn-secondary w-full"
          >
            Clear Quiz
          </button>
        </div>
      )}

      {loading && <LoadingSpinner />}
    </div>
  );
}
