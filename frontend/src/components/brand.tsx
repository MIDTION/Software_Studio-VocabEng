import Image from 'next/image';

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2 text-xl font-bold text-berry sm:text-2xl">
      <Image src="/images/berry-face.svg" alt="" width={44} height={37} />
      VocabEng
    </span>
  );
}
