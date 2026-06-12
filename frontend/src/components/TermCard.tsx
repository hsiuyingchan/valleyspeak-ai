"use client";

import { Term } from "@/types";
import { useState } from "react";

interface TermCardProps {
  term: Term;
  onMasteryUpdate?: (masteryLevel: number) => Promise<void>;
}

export default function TermCard({ term, onMasteryUpdate }: TermCardProps) {
  const [showFull, setShowFull] = useState(false);
  const [loading, setLoading] = useState(false);

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 2) return "text-green-600";
    if (difficulty <= 3) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-xl font-bold text-primary">{term.term}</h3>
        <span className={`text-sm font-semibold ${getDifficultyColor(term.difficulty)}`}>
          Level {term.difficulty}
        </span>
      </div>

      <p className="text-gray-600 text-sm mb-2">{term.category}</p>
      <p className="text-gray-800 mb-4">{term.definition}</p>

      {showFull && (
        <div className="border-t pt-4 mt-4 space-y-3">
          <div>
            <strong className="text-gray-700">Example:</strong>
            <p className="text-gray-700 italic">{term.example}</p>
          </div>
          <div>
            <strong className="text-gray-700">When to use:</strong>
            <p className="text-gray-700">{term.when_to_use}</p>
          </div>
          {term.fun_fact && (
            <div>
              <strong className="text-gray-700">Fun fact:</strong>
              <p className="text-gray-700">💡 {term.fun_fact}</p>
            </div>
          )}
        </div>
      )}

      <div className="flex justify-between items-center mt-4">
        <button
          onClick={() => setShowFull(!showFull)}
          className="text-primary hover:text-blue-700 underline text-sm"
        >
          {showFull ? "Show less" : "Show more"}
        </button>

        {onMasteryUpdate && (
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                disabled={loading}
                onClick={async () => {
                  console.log(`[TermCard] Button ${level} clicked for ${term.term}`);
                  try {
                    setLoading(true);
                    console.log(`[TermCard] Calling onMasteryUpdate with level ${level}`);
                    await onMasteryUpdate(level);
                    console.log(`[TermCard] Successfully updated mastery level to ${level}`);
                  } catch (error) {
                    console.error("[TermCard] Error updating mastery level:", error);
                    alert(`Failed to update mastery level: ${error instanceof Error ? error.message : String(error)}`);
                  } finally {
                    setLoading(false);
                  }
                }}
                className={`px-3 py-1 rounded text-sm font-semibold transition-colors border ${
                  loading
                    ? "bg-gray-300 text-gray-600 cursor-not-allowed border-gray-300"
                    : "hover:bg-primary hover:text-white border-primary bg-white text-primary"
                }`}
              >
                {loading ? "..." : level}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
