export interface User {
  id: number;
  username: string;
  total_xp: number;
  current_streak: number;
  hearts: number;
  gems: number;
  level: number;
}

export interface Exercise {
  type: 'fill_blank' | 'word_meaning' | 'translate';
  question: string;
  options?: string[];
  correctAnswer: string;
  translation?: string;
  grammarNote?: string;
}

export interface Unit {
  id: number;
  title: string;
  description: string;
  lessons: number;
}
