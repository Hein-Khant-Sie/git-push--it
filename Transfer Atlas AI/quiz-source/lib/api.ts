import { browserQuiz } from "./browserQuiz";

export interface Major {
  id: string;
  name: string;
  link: string;
  probability: number;
}

export interface StartQuizResponse {
  session_id: string;
  question_id: string;
  question_text: string;
  question_number: string;
  top_majors: Major[];
}

export interface AnswerRequest {
  session_id: string;
  question_id: string;
  answer: number;
}

export interface AnswerResponse {
  question_id: string | null;
  question_text: string | null;
  question_number: string | null;
  top_majors: Major[];
  entropy: number;
  top_probability: number;
  questions_asked: number;
  is_complete: boolean;
}

export interface ResultsResponse {
  session_id: string;
  majors: Major[];
  major_order: string[];
  entropy: number;
  top_probability: number;
  questions_asked: number;
  entropy_history: number[];
  info_gain_history: number[];
  posterior_history: number[][];
  question_number_history: string[];
}

export const api = browserQuiz;
