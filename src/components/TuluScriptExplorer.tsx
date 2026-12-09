"use client";

import React, { useMemo, useState } from "react";
import {
  KAGUNITA_VOWELS,
  ScriptCharItem,
  TULU_SCRIPT_CATEGORIES,
} from "@/lib/tuluTransliterator";

type FilterId = "all" | "vowels" | "consonants" | "matras" | "modifiers";

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All Together" },
  { id: "vowels", label: "Vowels" },
  { id: "consonants", label: "Consonants" },
  { id: "matras", label: "Vowel Signs" },
  { id: "modifiers", label: "Modifiers & Marks" },
];

export default function TuluScriptExplorer({
  showKannada,
}: {
  showKannada: boolean;
}) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [selectedItem, setSelectedItem] = useState<ScriptCharItem>(
    TULU_SCRIPT_CATEGORIES[1].items[0] // Default to KA (𑎒)
  );
  const [copiedCp, setCopiedCp] = useState<string | null>(null);

  const visibleCategories = useMemo(() => {
    if (filter === "all") return TULU_SCRIPT_CATEGORIES;
    return TULU_SCRIPT_CATEGORIES.filter((c) => c.id === filter);
  }, [filter]);

  const totalCount = useMemo(
    () =>
      visibleCategories.reduce((acc, cat) => acc + cat.items.length, 0),
    [visibleCategories]
  );

  const handleCopyChar = async (text: string, cp: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCp(cp);
      setTimeout(() => setCopiedCp(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <section className="mt-16 pt-12 border-t border-white/[0.08]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="text-xs font-medium uppercase tracking-[0.12em] text-[#64D2FF] mb-1.5">
            Complete Script Reference
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Explore the Tulu-Tigalari Alphabet
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            View all {totalCount} characters together or filter by category. Tap any glyph to inspect its sound and Kagunita forms.
          </p>
        </div>

        {/* Apple-style Segmented Control */}
        <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-white/[0.09] bg-[#111115] p-1">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-white/[0.12] text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Character Inspector */}
      <div className="mb-8 rounded-3xl border border-white/[0.09] bg-[#0E0E12] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/[0.1] bg-black/70">
              <span className="font-tulu text-4xl text-white">
                {selectedItem.displayChar ?? selectedItem.char}
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-white">
                  {selectedItem.name}
                </h3>
                <span className="rounded-md bg-[#0A84FF]/15 border border-[#0A84FF]/30 px-2 py-0.5 text-xs font-mono text-[#64D2FF]">
                  {selectedItem.roman}
                </span>
                {showKannada && (
                  <span className="rounded-md bg-white/[0.06] border border-white/[0.08] px-2 py-0.5 text-xs text-zinc-300">
                    Kannada: {selectedItem.kannada}
                  </span>
                )}
                <span className="text-[11px] font-mono text-zinc-500">
                  {selectedItem.codePoint}
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-zinc-400">
                {selectedItem.note}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              handleCopyChar(
                selectedItem.displayChar ?? selectedItem.char,
                selectedItem.codePoint
              )
            }
            className="self-start sm:self-center shrink-0 rounded-full border border-white/[0.12] bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/[0.12] transition"
          >
            {copiedCp === selectedItem.codePoint ? "Copied ✓" : "Copy Glyph"}
          </button>
        </div>

        {/* Live Kagunita Matrix when a consonant is selected */}
        {selectedItem.isConsonant && (
          <div className="mt-5 pt-4 border-t border-white/[0.07]">
            <div className="text-[11px] font-medium uppercase tracking-[0.1em] text-zinc-500 mb-2.5">
              Kagunita (Vowel Combinations for {selectedItem.name.replace("Letter ", "")})
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-13 gap-1.5">
              {KAGUNITA_VOWELS.map((kv) => {
                const comboTulu = selectedItem.char + kv.matra;
                const comboKannada = selectedItem.kannada + kv.kannadaMatra;
                const baseRoman = selectedItem.roman.slice(0, -1);
                const comboRoman =
                  kv.roman === "∅" ? baseRoman : baseRoman + kv.roman;

                return (
                  <button
                    key={kv.label}
                    type="button"
                    onClick={() =>
                      handleCopyChar(comboTulu, `${selectedItem.codePoint}-${kv.label}`)
                    }
                    title={`Click to copy ${comboTulu} (${comboRoman})`}
                    className="rounded-xl border border-white/[0.07] bg-black/50 p-2 text-center hover:border-[#0A84FF]/50 hover:bg-[#0A84FF]/10 transition"
                  >
                    <div className="font-tulu text-xl text-white leading-tight">
                      {comboTulu}
                    </div>
                    <div className="mt-1 text-[10px] font-mono text-zinc-400">
                      {comboRoman}
                    </div>
                    {showKannada && (
                      <div className="text-[10px] text-zinc-500">
                        {comboKannada}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* All Character Categories */}
      <div className="space-y-10">
        {visibleCategories.map((category) => (
          <div key={category.id}>
            <div className="mb-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <h3 className="text-base font-semibold text-white">
                {category.title}
              </h3>
              <span className="text-xs text-zinc-500">{category.subtitle}</span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-8 gap-2.5">
              {category.items.map((item) => {
                const isSelected =
                  selectedItem.codePoint === item.codePoint &&
                  selectedItem.name === item.name;
                return (
                  <button
                    key={`${category.id}-${item.codePoint}`}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className={`group rounded-2xl border p-3 text-center transition-all ${
                      isSelected
                        ? "border-[#0A84FF]/70 bg-[#0A84FF]/15 shadow-[0_0_20px_rgba(10,132,255,0.18)]"
                        : "border-white/[0.08] bg-[#0D0D10] hover:border-white/[0.2] hover:bg-[#141418]"
                    }`}
                  >
                    <div className="font-tulu text-3xl text-white leading-tight">
                      {item.displayChar ?? item.char}
                    </div>
                    <div className="mt-1.5 flex items-center justify-center gap-1.5 text-xs">
                      <span className="font-mono text-zinc-300">
                        {item.roman}
                      </span>
                      {showKannada && (
                        <span className="text-zinc-500">· {item.kannada}</span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[10px] font-mono text-zinc-600 group-hover:text-zinc-400">
                      {item.codePoint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
