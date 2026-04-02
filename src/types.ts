export type Category = 
  | 'addition' 
  | 'subtraction' 
  | 'comparison' 
  | 'word_problems' 
  | 'counting' 
  | 'missing_number' 
  | 'sorting';

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  illustration?: string;
}

export interface UserInfo {
  name: string;
  age: string;
  grade: string;
}

export interface QuizResult {
  score: number;
  total: number;
  timeTaken: number;
  date: string;
  category: Category;
  answers: { questionId: string; selected: string; isCorrect: boolean }[];
}
