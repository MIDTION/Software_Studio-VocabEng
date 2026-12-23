import { RotateCw, Sparkles } from 'lucide-react';
import styles from './flip-card.module.css';

type Props = {
  word: string; meaning: string; example: string; label: string;
  flipped: boolean; flip: (next: boolean) => void; hint?: string;
};

export function FlipCard({ word, meaning, example, label, flipped, flip, hint }: Props) {
  return <div className={styles.stage}>
    <div aria-live="polite" className={styles.rotor} data-flipped={flipped}>
      <div className={styles.face} aria-hidden={flipped}>
        <span className={styles.tag}><Sparkles size={16} aria-hidden />{label}</span>
        <h2 lang="en">{word}</h2>
        {hint && <p>{hint}</p>}
        <span className={styles.tip}><RotateCw size={16} aria-hidden /> แตะเพื่อพลิกบัตร</span>
      </div>
      <div className={styles.face + ' ' + styles.back} aria-hidden={!flipped}>
        <b lang="en">{word}</b>
        <strong>{meaning}</strong>
        <p>{example}</p>
        <span className={styles.tip}><RotateCw size={16} aria-hidden /> แตะเพื่อดูคำศัพท์</span>
      </div>
    </div>
    <button type="button" aria-label={flipped ? 'ดูคำศัพท์อีกครั้ง' : 'พลิกบัตร'}
      onClick={() => flip(!flipped)} />

  </div>;
}
