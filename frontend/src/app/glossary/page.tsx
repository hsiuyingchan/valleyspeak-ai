"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getTerms, updateLearningRecord } from "@/lib/api";
import { Term } from "@/types";
import TermCard from "@/components/TermCard";
import LoadingSpinner from "@/components/LoadingSpinner";

const CATEGORIES = ["Product", "Funding", "Strategy", "Valuation", "Finance", "Metrics", "Business Model", "Growth", "Exit"];

export default function GlossaryPage() {
  const router = useRouter();
  const [terms, setTerms] = useState<Term[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }

    fetchTerms();
  }, [router, search, selectedCategory]);

  const fetchTerms = async () => {
    try {
      setLoading(true);
      const data = (await getTerms(selectedCategory || undefined, search || undefined)) as Term[];
      setTerms(data);
    } catch (error) {
      console.error("Failed to fetch terms:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold mb-8 text-center">
        Startup Jargon Glossary 📚
      </h1>

      <div className="max-w-2xl mx-auto mb-8">
        <input
          type="text"
          placeholder="Search terms..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field w-full mb-6"
        />

        <div className="flex flex-wrap gap-2 justify-center">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded ${
              selectedCategory === null
                ? "bg-primary text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded ${
                selectedCategory === cat
                  ? "bg-primary text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {terms.length === 0 ? (
        <div className="text-center text-gray-600">
          <p className="text-lg">No terms found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {terms.map((term) => (
            <TermCard
              key={term.id}
              term={term}
              onMasteryUpdate={async (level) => {
                try {
                  console.log(`Updating ${term.term} (ID: ${term.id}) to level ${level}`);
                  const result = await updateLearningRecord(term.id, level);
                  console.log(`Successfully updated ${term.term}:`, result);
                } catch (error) {
                  console.error(`Failed to update mastery level for ${term.term}:`, error);
                  throw error;
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
