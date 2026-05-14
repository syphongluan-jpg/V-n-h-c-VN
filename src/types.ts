export enum QuestionType {
  MULTIPLE_CHOICE = 'multiple_choice',
  SHORT_ANSWER = 'short_answer',
}

export enum Difficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

export interface Question {
  id: string;
  type: QuestionType;
  content: string; // The proverb with a blank like "Có công mài sắt, có ngày ..."
  options?: string[]; // For multiple choice
  correctAnswer: string;
  difficulty: Difficulty;
  topic: string;
}

export interface UserProfile {
  name: string;
  className: string;
  totalScore: number;
}
