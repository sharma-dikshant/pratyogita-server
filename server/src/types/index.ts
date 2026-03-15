export interface MCQOption {
  id: string;   // "a" | "b" | "c" | "d"
  text: string;
}

export interface MCQQuestion {
  question: string;
  options: MCQOption[];
  correct_option: string;
}

export interface BotGenerateResponse {
  questions: MCQQuestion[];
}
