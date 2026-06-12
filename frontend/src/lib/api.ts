import { Term, UserLearningRecord } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: any = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `API error: ${response.status}`);
  }

  return response.json();
}

export async function register(email: string, username: string, password: string): Promise<any> {
  return apiCall("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, username, password }),
  });
}

export async function login(email: string, password: string): Promise<any> {
  return apiCall("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function getTerms(category?: string, search?: string): Promise<Term[]> {
  let url = "/api/terms";
  const params = new URLSearchParams();
  if (category) params.append("category", category);
  if (search) params.append("search", search);
  if (params.toString()) url += `?${params.toString()}`;
  return apiCall<Term[]>(url);
}

export async function getTerm(id: number): Promise<Term> {
  return apiCall<Term>(`/api/terms/${id}`);
}

export async function getLearningStreak(): Promise<{ streak: number }> {
  return apiCall<{ streak: number }>("/api/learning/streak");
}

export async function getLearningRecords(): Promise<UserLearningRecord[]> {
  return apiCall<UserLearningRecord[]>("/api/learning/records");
}

export async function updateLearningRecord(termId: number, masteryLevel: number): Promise<UserLearningRecord> {
  return apiCall<UserLearningRecord>("/api/learning/records", {
    method: "POST",
    body: JSON.stringify({ term_id: termId, mastery_level: masteryLevel }),
  });
}

export async function deleteLearningRecord(recordId: number): Promise<void> {
  return apiCall<void>(`/api/learning/records/${recordId}`, {
    method: "DELETE",
  });
}

export async function aiCoach(message: string): Promise<{ response: string }> {
  return apiCall<{ response: string }>("/api/ai/coach", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

export async function generateQuiz(numQuestions: number = 5): Promise<{ response: string }> {
  return apiCall<{ response: string }>("/api/ai/quiz", {
    method: "POST",
    body: JSON.stringify({ num_questions: numQuestions }),
  });
}

export async function translateJargon(jargon: string): Promise<{ response: string }> {
  return apiCall<{ response: string }>("/api/ai/translate", {
    method: "POST",
    body: JSON.stringify({ jargon }),
  });
}
