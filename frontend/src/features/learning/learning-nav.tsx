import { BookOpen, ChartColumn, ClipboardList, House, PencilLine } from 'lucide-react';

const items = [
  ['home', 'หน้าหลัก', House],
  ['learn', 'ห้องเรียน', BookOpen],
  ['practice', 'ฝึกฝน', PencilLine],
  ['exam', 'ห้องสอบ', ClipboardList],
  ['progress', 'ผลเรียน', ChartColumn],
] as const;
type Section = typeof items[number][0];
type Action = () => void;
type Props = { active: Section } & Record<Section, Action>;

export function LearningNav(props: Props) {
  return (
    <nav aria-label="เมนูหลัก">
      {items.map(([key, label, Icon]) => (
        <button key={key} type="button" aria-current={props.active === key ? 'page' : undefined}
          onClick={props[key]}>
          <Icon size={19} aria-hidden />{label}
        </button>
      ))}
    </nav>
  );
}
