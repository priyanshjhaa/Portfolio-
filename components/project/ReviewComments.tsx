import Image from 'next/image';
import type { ReviewKind } from '@/lib/data';

const kindLabel: Record<ReviewKind, string> = {
  learned: 'learned',
  regret: 'regret',
  nit: 'nit',
  'would-do-again': 'would do again',
};

/** Margin notes on my own work, styled as inline code-review comments. */
export default function ReviewComments({ notes }: { notes: { kind: ReviewKind; text: string }[] }) {
  if (!notes.length) return null;
  return (
    <div className="review">
      {notes.map((note) => (
        <aside key={note.text} className="review__comment" aria-label={`Review note: ${kindLabel[note.kind]}`}>
          <header className="review__head">
            <Image src="/profile/priyansh-avatar.webp" alt="" width={20} height={20} className="review__avatar" />
            <strong>priyansh</strong>
            <span className="review__verb">reviewed</span>
            <span className={`review__kind review__kind--${note.kind}`}>{kindLabel[note.kind]}:</span>
          </header>
          <p>{note.text}</p>
        </aside>
      ))}
    </div>
  );
}
