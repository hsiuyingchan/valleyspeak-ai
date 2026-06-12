export interface User {
  id: number;
  email: string;
  username: string;
  created_at: string;
}

export interface Term {
  id: number;
  term: string;
  slug: string;
  definition: string;
  example: string;
  category: string;
  difficulty: number;
  when_to_use: string;
  fun_fact?: string;
  created_at: string;
}

export interface UserLearningRecord {
  id: number;
  user_id: number;
  term_id: number;
  mastery_level: number;
  last_reviewed: string;
  times_reviewed: number;
  created_at: string;
  term?: Term;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface UserResponse {
  id: number;
  email: string;
  username: string;
  created_at: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: string;
  explanation: string;
}
