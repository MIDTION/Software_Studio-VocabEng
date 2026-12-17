import type { LessonSlug } from '@api/learning';
export type { LessonSlug } from '@api/learning';

// Public course outline only. Progress and scores must come from learning_overview.
export const catalog = [
  { slug: 'present-simple', title: 'Present simple', skill: 'Grammar', goal: 'เลือกคำกริยาให้ตรงกับประธาน' },
  { slug: 'campus-calls', title: 'Campus calls', skill: 'Listening', goal: 'ฟังบทสนทนาแล้วจับเวลานัดหมาย' },
] as const satisfies readonly { slug: LessonSlug; title: string; skill: string; goal: string }[];
