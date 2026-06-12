"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getLearningRecords, deleteLearningRecord, updateLearningRecord, getLearningStreak } from "@/lib/api";
import { UserLearningRecord } from "@/types";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function LearningPage() {
  const router = useRouter();
  const [records, setRecords] = useState<UserLearningRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }

    fetchRecords();
  }, [router]);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      setError("");
      console.log("Fetching learning records...");
      const [recordsData, streakData] = await Promise.all([
        getLearningRecords(),
        getLearningStreak()
      ]);
      console.log("Received learning records:", recordsData);
      console.log("Received streak:", streakData.streak);
      setRecords(recordsData);
      setStreak(streakData.streak);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(`Failed to load learning records: ${errorMsg}`);
      console.error("Error fetching learning records:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (recordId: number) => {
    if (!window.confirm("Are you sure you want to remove this term?")) return;

    try {
      await deleteLearningRecord(recordId);
      setRecords((prev) => prev.filter((r) => r.id !== recordId));
    } catch (err) {
      setError("Failed to delete record");
    }
  };

  const handleMasteryUpdate = async (recordId: number, termId: number, newLevel: number) => {
    try {
      await updateLearningRecord(termId, newLevel);
      setRecords((prev) =>
        prev.map((r) =>
          r.id === recordId ? { ...r, mastery_level: newLevel } : r
        )
      );
    } catch (err) {
      setError("Failed to update mastery level");
    }
  };

  const getMasteryColor = (level: number) => {
    if (level === 0) return "bg-gray-200";
    if (level <= 2) return "bg-yellow-200";
    if (level <= 4) return "bg-blue-200";
    return "bg-green-200";
  };

  const getMasteryLabel = (level: number) => {
    const labels = ["Not Started", "Beginner", "Intermediate", "Advanced", "Expert", "Mastered"];
    return labels[level] || "Unknown";
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-center flex-1">
          My Learning Progress 📈
        </h1>
        <button
          onClick={fetchRecords}
          disabled={loading}
          className="btn-primary disabled:opacity-50"
          title="Refresh learning records"
        >
          🔄 Refresh
        </button>
      </div>

      {error && (
        <div className="max-w-4xl mx-auto bg-red-100 text-red-700 p-4 rounded mb-6">
          {error}
        </div>
      )}

      {records.length === 0 ? (
        <div className="max-w-4xl mx-auto card text-center">
          <p className="text-lg text-gray-600 mb-4">
            You haven't started learning any terms yet.
          </p>
          <button
            onClick={() => router.push("/glossary")}
            className="btn-primary"
          >
            Start Learning
          </button>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="card text-center">
              <p className="text-4xl font-bold text-primary">{records.length}</p>
              <p className="text-gray-600">Terms Learning</p>
            </div>
            <div className="card text-center">
              <p className="text-4xl font-bold text-primary">
                {records.filter((r) => r.mastery_level >= 4).length}
              </p>
              <p className="text-gray-600">Mastered</p>
            </div>
            <div className="card text-center">
              <p className="text-4xl font-bold text-primary">
                {records.reduce((sum, r) => sum + r.times_reviewed, 0)}
              </p>
              <p className="text-gray-600">Total Reviews</p>
            </div>
            <div className="card text-center">
              <p className="text-4xl font-bold text-primary">🔥 {streak}</p>
              <p className="text-gray-600">Day Streak</p>
            </div>
          </div>

          <div className="space-y-4">
            {records.map((record) => (
              <div key={record.id} className="card">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-primary">
                      {record.term?.term}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {record.term?.category} • Level {record.term?.difficulty}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(record.id)}
                    className="text-red-600 hover:text-red-800 font-semibold"
                  >
                    Remove
                  </button>
                </div>

                <p className="text-gray-700 mb-4">{record.term?.definition}</p>

                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-gray-700">
                      Mastery Level: {getMasteryLabel(record.mastery_level)}
                    </span>
                    <span className="text-sm text-gray-600">
                      {record.mastery_level}/5
                    </span>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <button
                        key={level}
                        onClick={() =>
                          handleMasteryUpdate(record.id, record.term_id, level)
                        }
                        className={`flex-1 py-2 rounded text-sm font-semibold transition-colors ${
                          record.mastery_level >= level
                            ? "bg-primary text-white"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-sm text-gray-600">
                  Reviewed {record.times_reviewed} times • Last reviewed:{" "}
                  {new Date(record.last_reviewed).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
