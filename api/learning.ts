/** Supabase RPC contracts for Learning Units, Root Word Universe, and Advanced Proficiency Exams. */
export type LessonSlug =
  | 'present-simple'
  | 'campus-calls'
  | 'past-simple'
  | 'short-talks'
  | 'tenses-in-action'
  | 'past-and-future'
  | 'modals-conditionals'
  | 'clauses-voice'
  | 'thai-common-errors';
export type LessonSkill = 'grammar' | 'listening';
export type Choice = 'a' | 'b' | 'c' | 'd';
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type ExamSlug =
  | 'exit-b2-c1-mock'
  | 'advanced-c1-c2-drill'
  | 'academic-grammar-c1'
  | 'reading-inference-c1-c2'
  | 'gre-ielts-collocation-c2'
  | 'c1-advanced-grammar-2'
  | 'c2-reading-logic'
  | 'c2-gre-equivalence-2'
  | 'exit-comprehensive-b2-c1';
export type ExamSkill = 'grammar' | 'vocabulary' | 'reading';
export type ExamFormat = 'single_choice' | 'sentence_equivalence' | 'cloze_academic';

export interface SkillScore {
  correct: number;
  total: number;
}

export interface UnitSummary {
  unit: number;
  title: string;
  subtitle: string;
  completed: number;
  total: number;
}

export interface LearningOverviewResponse {
  completed: number;
  total: number;
  xp: number;
  nextLesson: LessonSlug | null;
  lessons: Array<{
    slug: LessonSlug;
    title: string;
    skill: LessonSkill;
    unit?: number;
    completed: boolean;
  }>;
  units?: UnitSummary[];
  skills: Record<LessonSkill, SkillScore>;
}

export interface LessonDetailResponse {
  slug: LessonSlug;
  title: string;
  skill: LessonSkill;
  minutes: number;
  audioPath: string | null;
  questions: Array<{
    position: number;
    prompt: string;
    choices: [string, string, string, string];
  }>;
}

export interface LessonFeedbackItem {
  position: number;
  selectedChoice: Choice;
  correctChoice: Choice;
  correct: boolean;
  explanation: string;
}

export interface SubmitLessonResponse {
  lesson: LessonSlug;
  requestKey: string;
  score: number;
  total: number;
  xpAward: number;
  feedback: LessonFeedbackItem[];
  transcript: string | null;
}

export interface MistakeItem extends LessonFeedbackItem {
  lesson: LessonSlug;
  skill: LessonSkill;
  prompt: string;
}

export interface MorphemeItem {
  slug: string;
  kind: 'prefix' | 'root' | 'suffix';
  form: string;
  meaning: string;
  origin?: string;
}

export interface VocabWordItem {
  slug: string;
  word: string;
  cefr: CEFRLevel;
  partOfSpeech: string;
  meaning: string;
  exampleSentence: string;
  saved: boolean;
  mastered: boolean;
  reviewCount: number;
  morphemes: MorphemeItem[];
}

export interface RootUniverseResponse {
  morphemes: MorphemeItem[];
  words: VocabWordItem[];
}

export interface SaveVocabCardResponse {
  wordSlug: string;
  saved: boolean;
  mastered: boolean;
  reviewCount: number;
}

export interface VocabQuizItem {
  slug: string;
  word: string;
  cefr: CEFRLevel;
  partOfSpeech: string;
  answer: string;
  distractors: string[];
}

export interface AdvancedExamSummary {
  slug: ExamSlug;
  title: string;
  targetLevel: string;
  minutes: number;
  description: string;
  questionCount: number;
  attemptCount: number;
  bestScore: number | null;
  latestCefr: Exclude<CEFRLevel, 'A1' | 'A2'> | null;
}

export interface AdvancedExamDetail {
  slug: ExamSlug;
  title: string;
  targetLevel: string;
  minutes: number;
  description: string;
  questions: Array<{
    position: number;
    skill: ExamSkill;
    format: ExamFormat;
    cefr: Extract<CEFRLevel, 'B2' | 'C1' | 'C2'>;
    prompt: string;
    options: string[];
    requiredSelections: number;
  }>;
}

export interface AdvancedExamFeedbackItem {
  position: number;
  skill: ExamSkill;
  format: ExamFormat;
  cefr: Extract<CEFRLevel, 'B2' | 'C1' | 'C2'>;
  selectedIndices: number[];
  correctIndices: number[];
  correct: boolean;
  explanation: string;
  distractorRationales: Record<string, string>;
}

export interface SubmitAdvancedExamResponse {
  examSlug: ExamSlug;
  requestKey: string;
  score: number;
  total: number;
  accuracyPercent: number;
  estimatedCefr: Exclude<CEFRLevel, 'A1' | 'A2'>;
  skills: Partial<Record<ExamSkill, SkillScore>>;
  durationSeconds: number | null;
  feedback: AdvancedExamFeedbackItem[];
}

export interface AdvancedExamHistoryItem {
  examSlug: ExamSlug;
  requestKey: string;
  score: number;
  total: number;
  accuracyPercent: number;
  estimatedCefr: Exclude<CEFRLevel, 'A1' | 'A2'>;
  durationSeconds: number | null;
  submittedAt: string;
}


export interface ClosetItem {
  slug: string;
  name: string;
  category: 'hat' | 'glasses' | 'outfit';
  price: number;
  isStarter: boolean;
  owned: boolean;
  equipped: boolean;
}

export interface DailyQuestItem {
  slug: string;
  title: string;
  rewardCoins: number;
  requiredLessons: number;
  completedToday: number;
  canClaim: boolean;
  claimedToday: boolean;
  questDate: string;
}

export interface LearnerHubResponse {
  displayName: string;
  equippedItem: string;
  coins: number;
  items: ClosetItem[];
  quests: DailyQuestItem[];
}

export interface BuyClosetItemResponse {
  itemSlug: string;
  price: number;
  coins: number;
  owned: boolean;
}

export interface ClaimDailyQuestResponse {
  questSlug: string;
  questDate: string;
  rewardCoins: number;
  coins: number;
  claimed: boolean;
}

export interface LearningRpcArgs {
  learning_overview: undefined;
  get_lesson: { p_lesson: LessonSlug };
  submit_lesson: {
    p_lesson: LessonSlug;
    p_request_key: string;
    p_answers: Choice[];
  };
  mistake_review: undefined;
  get_root_universe: {
    p_cefr?: CEFRLevel | null;
    p_query?: string | null;
  };
  save_vocab_card: {
    p_word_slug: string;
    p_saved?: boolean;
    p_mastered?: boolean;
  };
  get_vocab_quiz: {
    p_limit?: number;
  };
  list_advanced_exams: undefined;
  get_advanced_exam: {
    p_exam_slug: ExamSlug;
  };
  submit_advanced_exam: {
    p_exam_slug: ExamSlug;
    p_request_key: string;
    p_answers: number[][];
    p_duration_seconds?: number | null;
  };
  get_advanced_exam_history: undefined;
  get_learner_hub: undefined;
  update_profile_name: { p_display_name: string };
  equip_closet_item: { p_item_slug: string };
  buy_closet_item: { p_item_slug: string; p_request_key: string };
  claim_daily_quest: { p_quest_slug: string; p_request_key: string };
}

export interface LearningRpcResults {
  learning_overview: LearningOverviewResponse;
  get_lesson: LessonDetailResponse;
  submit_lesson: SubmitLessonResponse;
  mistake_review: MistakeItem[];
  get_root_universe: RootUniverseResponse;
  save_vocab_card: SaveVocabCardResponse;
  get_vocab_quiz: VocabQuizItem[];
  list_advanced_exams: AdvancedExamSummary[];
  get_advanced_exam: AdvancedExamDetail;
  submit_advanced_exam: SubmitAdvancedExamResponse;
  get_advanced_exam_history: AdvancedExamHistoryItem[];
  get_learner_hub: LearnerHubResponse;
  update_profile_name: LearnerHubResponse;
  equip_closet_item: LearnerHubResponse;
  buy_closet_item: BuyClosetItemResponse;
  claim_daily_quest: ClaimDailyQuestResponse;
}
