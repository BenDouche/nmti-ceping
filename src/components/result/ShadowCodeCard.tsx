type Props = {
  code: string;
  alias?: string;
  nickname?: string;
};

export function ShadowCodeCard({ code, alias, nickname }: Props) {
  return (
    <div className="nmti-card bg-ink p-6 text-paper">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-warn">
        压力拉满时，你会变成
      </p>
      <p className="mt-2 font-display text-3xl font-black text-warn sm:text-4xl">
        {code}
      </p>
      <p className="mt-1 font-bold">
        {nickname ?? "隐藏形态"}
        {alias ? ` · ${alias}` : ""}
      </p>
      <p className="mt-2 text-sm text-paper/70">
        你和它之间，只差几个正在摇摆的维度。
      </p>
    </div>
  );
}