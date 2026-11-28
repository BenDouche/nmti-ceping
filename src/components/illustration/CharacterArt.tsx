/**
 * 火柴人角色大图（WS1 · D4 并存方案）。
 *
 * 用途：图鉴详情页、结果页头部等「大图位」在解锁/出结果后展示角色形象；小尺寸场景
 * （图鉴列表卡片、海报内的角标位）仍用 TypeGlyph 符号，两者并存，符合 D4
 * 「符号用于小尺寸、角色图用于大图」的裁决。
 *
 * 资源：`public/characters/type-{CODE}-{ALIAS}.svg`（18 份原创 SVG，1024×1024）。
 */
export function CharacterArt({
  code,
  alias,
  nickname,
  className = "",
}: {
  code: string;
  alias: string;
  nickname: string;
  /** 外层容器附加样式（如结果页用 max-w-sm 限制大图宽度） */
  className?: string;
}) {
  const src = `/characters/type-${code.toUpperCase()}-${alias.toUpperCase()}.svg`;
  return (
    <div className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`${nickname}（${code} · ${alias}）的牛马人格形象`}
        width={1024}
        height={1024}
        loading="lazy"
        decoding="async"
        className="w-full border-2 border-ink bg-paper"
      />
    </div>
  );
}
