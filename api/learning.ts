/** Supabase RPC inputs for Unit 01. Responses and retry rules are in docs/backend-handoff.md. */
export type LessonSlug = 'present-simple' | 'campus-calls' | 'past-simple' | 'short-talks';
export type Choice = 'a' | 'b' | 'c' | 'd';

export interface LearningRpcArgs {
  learning_overview: undefined;
  get_lesson: { p_lesson: LessonSlug };
  submit_lesson: {
    p_lesson: LessonSlug;
    p_request_key: string;
    p_answers: Choice[];
  };
  mistake_review: undefined;
}
