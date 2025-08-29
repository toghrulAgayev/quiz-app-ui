export interface Answer {
  id: number;
  text: string;
  score: number;
  questionId: number;
}

export interface Question {
  id: number;
  text: string;
  answers: Answer[];
}

export interface PersonalityTestRequest {
  email?: string;
  selectedAnswerIds: number[];
}

export interface PersonalityTestResult {
  id: number;
  email?: string;
  score: number;
  personalityTrait: string;
  answers: Answer[];
}