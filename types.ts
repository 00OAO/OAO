
export enum VocabLevel {
  NEW = 'NEW',
  TO_IMPROVE = 'TO_IMPROVE',
  PROFICIENT = 'PROFICIENT',
  MASTERY = 'MASTERY'
}

export interface SynonymDetail {
  word: string;
  translation: string;
  nuance: string;
}

export interface VocabItem {
  id: string;
  word: string;
  type: 'word' | 'phrase';
  level: VocabLevel;
  correctCount: number;
  incorrectCount: number;
  lastTestedAt?: number;
  addedAt: number;
  details?: {
    translation: string;
    pos: string;
    synonyms: SynonymDetail[];
    exampleSentence: string;
    exampleTranslation: string;
  };
}

export interface QuizQuestion {
  vocabId: string;
  sentence: string; // The "The mayor has such a ______" part
  sentenceTranslation: string;
  options: {
    text: string;
    translation: string;
  }[];
  correctIndex: number;
  explanation: string;
}

export interface QuizResult {
  score: number;
  total: number;
  questions: QuizQuestion[];
  userAnswers: number[]; // Index of option chosen, -1 for "Don't know"
}
