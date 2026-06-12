"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { aiCoach, translateJargon } from "@/lib/api";
import LoadingSpinner from "@/components/LoadingSpinner";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function CoachPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! I'm your Silicon Valley jargon coach. 🚀 How can I help you today? You can ask me to explain a term, help you understand how to use startup language, or just chat about the startup ecosystem!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"coach" | "translator">("coach");
  const [jargonInput, setJargonInput] = useState("");
  const [translation, setTranslation] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
    }
  }, [router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = (await aiCoach(input)) as { response: string };
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.response,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleTranslate = async () => {
    if (!jargonInput.trim()) return;

    setLoading(true);
    try {
      const response = (await translateJargon(jargonInput)) as { response: string };
      setTranslation(response.response);
    } catch (error) {
      setTranslation("Failed to translate. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-12 flex flex-col h-screen">
      <h1 className="text-4xl font-bold mb-8 text-center">
        AI Coach 🎓
      </h1>

      <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col">
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setTab("coach")}
            className={`px-6 py-2 rounded font-semibold ${
              tab === "coach"
                ? "bg-primary text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            Coach
          </button>
          <button
            onClick={() => setTab("translator")}
            className={`px-6 py-2 rounded font-semibold ${
              tab === "translator"
                ? "bg-primary text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            Translator
          </button>
        </div>

        {tab === "coach" ? (
          <>
            <div className="flex-1 overflow-y-auto card mb-6 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.role === "user"
                        ? "bg-primary text-white"
                        : "bg-gray-200 text-gray-800"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && <LoadingSpinner />}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your coach anything..."
                className="input-field flex-1"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                className="btn-primary disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="card">
            <h2 className="text-2xl font-bold mb-6 text-primary">
              Jargon Translator 🌐
            </h2>

            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">
                Enter a startup term:
              </label>
              <input
                type="text"
                value={jargonInput}
                onChange={(e) => setJargonInput(e.target.value)}
                placeholder="e.g., 'MVP', 'Series A', 'Burn Rate'..."
                className="input-field"
              />
            </div>

            <button
              onClick={handleTranslate}
              disabled={loading}
              className="btn-primary disabled:opacity-50 w-full mb-6"
            >
              {loading ? "Translating..." : "Translate"}
            </button>

            {translation && (
              <div className="bg-blue-50 p-6 rounded border border-blue-200">
                <h3 className="text-lg font-bold mb-4 text-primary">Translation:</h3>
                <div className="prose prose-sm max-w-none text-gray-800 whitespace-pre-wrap">
                  {translation}
                </div>
                <button
                  onClick={() => setTranslation("")}
                  className="btn-secondary w-full mt-4"
                >
                  Clear
                </button>
              </div>
            )}

            {loading && <LoadingSpinner />}
          </div>
        )}
      </div>
    </div>
  );
}
