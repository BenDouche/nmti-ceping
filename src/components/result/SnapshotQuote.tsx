type Props = {
  text: string;
};

export function SnapshotQuote({ text }: Props) {
  return (
    <blockquote className="nmti-card-flat bg-warn p-5">
      <p className="nmti-label">一句话快照</p>
      <p className="mt-2 font-display text-lg font-black leading-snug sm:text-xl">
        “{text}”
      </p>
    </blockquote>
  );
}