/**
 * 废案库登记资产（见《NMTI-下一步规划与资源框架》附录 A #5）。
 *
 * 旧版类型码印章，已被 TypeGlyph 取代，当前无任何引用。保留在 git 版本管理下作为
 * 复用参考，不作为活跃资产；下个大版本评估清理。
 */
type Props = {
  code: string;
  accent?: string;
};

export function CodeStamp({ code, accent = "#0B0B0B" }: Props) {
  return (
    <div className="inline-flex items-stretch border-2 border-ink shadow-brutal">
      <div className="w-3" style={{ backgroundColor: accent }} />
      {code.split("").map((letter, index) => (
        <span
          key={`${letter}-${index}`}
          className="flex h-14 w-14 items-center justify-center border-l-2 border-ink bg-white font-display text-3xl font-black sm:h-16 sm:w-16 sm:text-4xl"
        >
          {letter}
        </span>
      ))}
    </div>
  );
}