'use client';

import type {
  CEFRLevel,
  Choice,
  ExamSlug,
  LearningRpcArgs,
  LearningRpcResults,
  LessonSlug,
} from '@api/learning';
import { getBrowserClient } from '../../lib/supabase/client';

async function callRpc<K extends keyof LearningRpcArgs>(
  fn: K,
  args?: LearningRpcArgs[K],
): Promise<LearningRpcResults[K]> {
  const supabase = getBrowserClient();
  const { data, error } = await supabase.rpc(fn, args as Record<string, unknown> | undefined);
  if (error) throw error;
  return data as LearningRpcResults[K];
}

export const learningApi = {
  getOverview: () => callRpc('learning_overview'),
  getLesson: (p_lesson: LessonSlug) => callRpc('get_lesson', { p_lesson }),
  submitLesson: (p_lesson: LessonSlug, p_request_key: string, p_answers: Choice[]) =>
    callRpc('submit_lesson', { p_lesson, p_request_key, p_answers }),
  getMistakeReview: () => callRpc('mistake_review'),

  getLessonAudioUrl: async (audioPath: string, expiresInSeconds = 900): Promise<string> => {
    const supabase = getBrowserClient();
    const { data, error } = await supabase.storage
      .from('lesson-audio')
      .createSignedUrl(audioPath, expiresInSeconds);
    if (error || !data?.signedUrl) {
      throw error ?? new Error('Unable to create signed audio URL');
    }
    return data.signedUrl;
  },

  getRootUniverse: (p_cefr: CEFRLevel | null = null, p_query: string | null = null) =>
    callRpc('get_root_universe', { p_cefr, p_query }),
  saveVocabCard: (p_word_slug: string, p_saved = true, p_mastered = false) =>
    callRpc('save_vocab_card', { p_word_slug, p_saved, p_mastered }),
  getVocabQuiz: (p_limit = 5) => callRpc('get_vocab_quiz', { p_limit }),

  listAdvancedExams: () => callRpc('list_advanced_exams'),
  getAdvancedExam: (p_exam_slug: ExamSlug) => callRpc('get_advanced_exam', { p_exam_slug }),
  submitAdvancedExam: (
    p_exam_slug: ExamSlug,
    p_request_key: string,
    p_answers: number[][],
    p_duration_seconds: number | null = null,
  ) =>
    callRpc('submit_advanced_exam', {
      p_exam_slug,
      p_request_key,
      p_answers,
      p_duration_seconds,
    }),
  getAdvancedExamHistory: () => callRpc('get_advanced_exam_history'),

  getLearnerHub: () => callRpc('get_learner_hub'),
  updateProfileName: (p_display_name: string) => callRpc('update_profile_name', { p_display_name }),
  equipClosetItem: (p_item_slug: string) => callRpc('equip_closet_item', { p_item_slug }),
  buyClosetItem: (p_item_slug: string, p_request_key: string) =>
    callRpc('buy_closet_item', { p_item_slug, p_request_key }),
  claimDailyQuest: (p_quest_slug: string, p_request_key: string) =>
    callRpc('claim_daily_quest', { p_quest_slug, p_request_key }),
};
