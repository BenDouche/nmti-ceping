"use client";

import type { ManualSection } from "@/lib/quiz/result";

function RichText({ text }: { text: string }) {
  const parts = text.split("**");
  return (
    <p className="mb-3 leading-relaxed last:mb-0">
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <strong key={index} className="font-black">
            {part}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </p>
  );
}

const EDIT_CLASS =
  "w-full border-2 border-ink bg-paper px-3 py-2 text-sm leading-relaxed";

type Props = {
  sections: ManualSection[];
  /** 打开后每条内容变为可改写，配合 onChange 落库 */
  editable?: boolean;
  onChange?: (next: ManualSection[]) => void;
};

export function ManualView({ sections, editable = false, onChange }: Props) {
  function patchSection(id: string, patch: Partial<ManualSection>) {
    onChange?.(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function setParagraph(section: ManualSection, index: number, value: string) {
    const paragraphs = (section.paragraphs ?? []).map((p, i) =>
      i === index ? value : p,
    );
    patchSection(section.id, { paragraphs });
  }

  function setItem(section: ManualSection, index: number, value: string) {
    const items = (section.items ?? []).map((it, i) =>
      i === index ? value : it,
    );
    patchSection(section.id, { items });
  }

  function removeItem(section: ManualSection, index: number) {
    const items = (section.items ?? []).filter((_, i) => i !== index);
    patchSection(section.id, { items });
  }

  function addItem(section: ManualSection) {
    patchSection(section.id, { items: [...(section.items ?? []), ""] });
  }

  return (
    <div className="grid gap-5">
      {sections.map((section, index) => (
        <section key={section.id} className="nmti-card p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink bg-warn font-mono text-xs font-black">
              {index + 1}
            </span>
            <h3 className="font-display text-xl font-black">{section.title}</h3>
          </div>

          {section.kind === "text" ? (
            <div className="mt-3">
              {editable
                ? (section.paragraphs ?? []).map((paragraph, i) => (
                    <textarea
                      key={i}
                      value={paragraph}
                      rows={3}
                      onChange={(e) => setParagraph(section, i, e.target.value)}
                      className={`${EDIT_CLASS} mb-2`}
                    />
                  ))
                : (section.paragraphs ?? []).map((paragraph, i) => (
                    <RichText key={i} text={paragraph} />
                  ))}
            </div>
          ) : editable ? (
            <ul className="mt-3 grid gap-2">
              {(section.items ?? []).map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 font-black text-alert">▸</span>
                  <textarea
                    value={item}
                    rows={2}
                    onChange={(e) => setItem(section, i, e.target.value)}
                    className={EDIT_CLASS}
                  />
                  <button
                    type="button"
                    aria-label="删除这一条"
                    onClick={() => removeItem(section, i)}
                    className="mt-1 border-2 border-ink bg-white px-2 py-1 text-xs font-black hover:bg-paper"
                  >
                    ✕
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => addItem(section)}
                  className="border-2 border-dashed border-ink px-3 py-1 text-xs font-bold text-cattle hover:bg-white"
                >
                  ＋ 添加一条
                </button>
              </li>
            </ul>
          ) : (
            <ul className="mt-3 grid gap-2">
              {(section.items ?? []).map((item, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-black text-alert">▸</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}