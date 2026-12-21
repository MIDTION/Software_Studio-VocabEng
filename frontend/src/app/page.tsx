import type { Metadata } from 'next';
import Home from './home';

// Only the public sign-in page overrides the layout's noindex default.
// Account data is rendered on the client after session resolution.
export const metadata: Metadata = {
  description: 'ฝึกไวยากรณ์และการฟังภาษาอังกฤษสำหรับ Exit Exam กับ VocabEng ลองบทเรียน Campus life ผ่าน Demo Login โดยไม่ต้องสมัครสมาชิก',
  robots: { index: true, follow: true },
};

export default Home;
