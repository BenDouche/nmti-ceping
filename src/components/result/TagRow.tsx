import type { TagHit } from "@/lib/quiz/result";

type Props = {
  tags: TagHit[];
};

export function TagRow({ tags }: Props) {
  if (tags.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span key={tag.id} className="nmti-tag bg-white">
          #{tag.label}
        </span>
      ))}
    </div>
  );
}