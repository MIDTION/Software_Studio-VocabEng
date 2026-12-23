import {useEffect,useState} from 'react';
import {Volume2} from 'lucide-react';
import {Button} from '@/components/ui';

export function Listen({word}: {word: string}) {
  const [show, reveal] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  return <div className="flex flex-wrap items-center gap-3">
    <Button onClick={() => {
      if (!window.speechSynthesis) return reveal(true);
      const voice = new SpeechSynthesisUtterance(word);
      voice.lang = 'en-US';
      voice.onerror = () => reveal(true);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(voice);
    }}><Volume2 aria-hidden /> ฟังเสียง</Button>
    {show ? <b lang="en">{word}</b> : <button className="min-h-11 underline" onClick={() => reveal(true)}>อ่านแทนเสียง</button>}
  </div>;
}
