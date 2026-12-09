"use client";

import React, { useMemo, useState } from "react";
import {
  SAMPLE_NAMES,
  transliterateToTulu,
  TuluToken,
} from "@/lib/tuluTransliterator";
import TuluScriptExplorer from "@/components/TuluScriptExplorer";

const ROLE_COLORS: Record<string, string> = {
  consonant: "bg-sky-500/15 text-sky-300 border-sky-400/25",
  vowel: "bg-indigo-500/15 text-indigo-300 border-indigo-400/25",
  matra: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
  virama: "bg-amber-500/15 text-amber-300 border-amber-400/25",
  conjunct: "bg-purple-500/15 text-purple-300 border-purple-400/25",
  anusvara: "bg-pink-500/15 text-pink-300 border-pink-400/25",
  visarga: "bg-rose-500/15 text-rose-300 border-rose-400/25",
  other: "bg-white/10 text-zinc-300 border-white/15",
};

export default function TuluTranslator() {
  const [input, setInput] = useState("Manish");
  const [activeTokenId, setActiveTokenId] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<
    Record<string, { tulu: string; kannada: string }>
  >({});
  const [showKannada, setShowKannada] = useState(true);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => transliterateToTulu(input), [input]);

  // Apply any user-selected phonetic overrides per token index
  const tokens: TuluToken[] = useMemo(() => {
    return result.tokens.map((tok) => {
      const ov = overrides[tok.id];
      if (!ov) return tok;
      return {
        ...tok,
        tulu: ov.tulu,
        kannada: ov.kannada,
      };
    });
  }, [result.tokens, overrides]);

  const interactiveTokens = useMemo(
    () => tokens.filter((t) => t.kind !== "space" && t.kind !== "punctuation"),
    [tokens]
  );

  const selectedToken = useMemo(() => {
    if (interactiveTokens.length === 0) return null;
    if (activeTokenId) {
      const found = interactiveTokens.find((t) => t.id === activeTokenId);
      if (found) return found;
    }
    return interactiveTokens[0];
  }, [interactiveTokens, activeTokenId]);

  const fullTuluOutput = useMemo(
    () => tokens.map((t) => t.tulu).join(""),
    [tokens]
  );

  const fullKannadaOutput = useMemo(
    () => tokens.map((t) => t.kannada).join(""),
    [tokens]
  );

  const handleInputChange = (val: string) => {
    setInput(val);
    setOverrides({});
    setActiveTokenId(null);
  };

  const handleCopy = async () => {
    if (!fullTuluOutput) return;
    try {
      await navigator.clipboard.writeText(fullTuluOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="relative min-h-screen bg-black text-[#F5F5F7] overflow-hidden">
      {/* Subtle Apple-style ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 h-[420px] w-[820px] rounded-full bg-gradient-to-b from-[#0A84FF]/14 via-[#5E5CE6]/8 to-transparent blur-3xl"
      />

      <main className="relative mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Header */}
        <header className="text-center space-y-4 mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 text-[11px] font-medium tracking-[0.12em] uppercase text-zinc-400 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0A84FF]" />
            Tulu Kalpuga · Unicode 16.0
          </div>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white">
            Tulu Kalpuga{" "}
            <span className="bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
              Name & Script Studio
            </span>
          </h1>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-zinc-400 leading-relaxed">
            Type any name in English to convert it into the Tulu-Tigalari script, inspect how each letter works, or explore the complete alphabet below.
          </p>
        </header>

        {/* Input Section */}
        <section className="mb-8">
          <div className="relative flex items-center rounded-2xl border border-white/[0.12] bg-[#0D0D10]/90 p-2 shadow-[0_0_0_1px_rgba(255,255,255,0.02),0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl transition focus-within:border-[#0A84FF]/60 focus-within:ring-2 focus-within:ring-[#0A84FF]/20">
            <input
              type="text"
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="Type your name (e.g. Karthik, Aishwarya, Tulu)..."
              aria-label="Enter your name in English"
              className="w-full bg-transparent px-4 py-3 text-base sm:text-lg text-white placeholder-zinc-500 outline-none"
            />
            {input && (
              <button
                type="button"
                onClick={() => handleInputChange("")}
                className="mr-1 rounded-xl px-3 py-1.5 text-xs font-medium text-zinc-400 hover:bg-white/[0.08] hover:text-white transition"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sample Pills */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-zinc-500 mr-1">Try:</span>
            {SAMPLE_NAMES.map((name) => {
              const isActive = input.toLowerCase() === name.toLowerCase();
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleInputChange(name)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition border ${
                    isActive
                      ? "border-[#0A84FF]/50 bg-[#0A84FF]/15 text-[#64D2FF]"
                      : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-white/[0.18] hover:text-zinc-200"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Hero Tulu Script Output */}
        <section className="mb-8 rounded-3xl border border-white/[0.09] bg-[#0B0B0E]/95 p-6 sm:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
              Tulu-Tigalari Output
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowKannada((prev) => !prev)}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                  showKannada
                    ? "border-white/[0.18] bg-white/[0.08] text-zinc-200"
                    : "border-white/[0.08] bg-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Kannada Parallel: {showKannada ? "On" : "Off"}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!fullTuluOutput}
                className="rounded-full border border-white/[0.12] bg-white/[0.06] px-3.5 py-1 text-xs font-medium text-white hover:bg-white/[0.12] disabled:opacity-40 transition"
              >
                {copied ? "Copied ✓" : "Copy Script"}
              </button>
            </div>
          </div>

          {tokens.length === 0 ? (
            <div className="py-12 text-center text-zinc-600 text-sm">
              Start typing a name above to generate the Tulu script.
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-4">
              {/* Interactive Tulu Glyphs */}
              <div className="flex flex-wrap items-baseline justify-center gap-x-1 gap-y-3 text-center">
                {tokens.map((tok) => {
                  if (tok.kind === "space") {
                    return <span key={tok.id} className="w-4 sm:w-6" />;
                  }
                  if (tok.kind === "punctuation") {
                    return (
                      <span
                        key={tok.id}
                        className="text-3xl sm:text-5xl text-zinc-500 px-1"
                      >
                        {tok.tulu}
                      </span>
                    );
                  }
                  const isSelected = selectedToken?.id === tok.id;
                  return (
                    <button
                      key={tok.id}
                      type="button"
                      onClick={() => setActiveTokenId(tok.id)}
                      onMouseEnter={() => setActiveTokenId(tok.id)}
                      className={`group relative rounded-2xl px-2.5 py-1.5 transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? "bg-[#0A84FF]/15 ring-1 ring-[#0A84FF]/60 shadow-[0_0_24px_rgba(10,132,255,0.2)]"
                          : "hover:bg-white/[0.05]"
                      }`}
                    >
                      <span className="font-tulu block text-5xl sm:text-7xl leading-tight text-white">
                        {tok.tulu}
                      </span>
                      <span
                        className={`mt-1 block text-[11px] font-mono tracking-wide transition ${
                          isSelected ? "text-[#64D2FF]" : "text-zinc-500"
                        }`}
                      >
                        {tok.source}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Optional Kannada Parallel */}
              {showKannada && fullKannadaOutput && (
                <div className="mt-6 flex items-center gap-2.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-4 py-1.5 text-sm text-zinc-400">
                  <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                    Kannada Grammar Parallel
                  </span>
                  <span className="text-zinc-200 font-medium tracking-wide">
                    {fullKannadaOutput}
                  </span>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Syllable & Grammar Breakdown */}
        {interactiveTokens.length > 0 && selectedToken && (
          <section className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
                Syllable & Grammar Breakdown
              </h2>
              <span className="text-xs text-zinc-500">
                Click or hover any syllable to inspect
              </span>
            </div>

            {/* Syllable Selector Strip */}
            <div className="flex flex-wrap gap-2">
              {interactiveTokens.map((tok) => {
                const isSelected = selectedToken.id === tok.id;
                return (
                  <button
                    key={tok.id}
                    type="button"
                    onClick={() => setActiveTokenId(tok.id)}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-2.5 text-left transition-all ${
                      isSelected
                        ? "border-[#0A84FF]/60 bg-[#0A84FF]/12 shadow-[0_0_20px_rgba(10,132,255,0.12)]"
                        : "border-white/[0.08] bg-[#111115] hover:border-white/[0.18] hover:bg-[#16161B]"
                    }`}
                  >
                    <span className="font-tulu text-2xl text-white leading-none">
                      {tok.tulu}
                    </span>
                    <div className="leading-tight">
                      <div className="text-xs font-medium text-white">
                        {tok.source}{" "}
                        <span className="text-zinc-500 font-normal">
                          → {tok.roman}
                        </span>
                      </div>
                      {showKannada && (
                        <div className="text-[11px] text-zinc-400 mt-0.5">
                          Kannada: {tok.kannada}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Akshara Deep-Dive Card */}
            <div className="rounded-3xl border border-white/[0.09] bg-[#0E0E12] p-6 sm:p-8 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-white/[0.07]">
                <div className="flex items-center gap-5">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/[0.1] bg-black/60">
                    <span className="font-tulu text-5xl text-white">
                      {selectedToken.tulu}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-lg font-semibold text-white">
                        {selectedToken.grammarTitle}
                      </h3>
                      {showKannada && (
                        <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs text-zinc-300 border border-white/[0.08]">
                          Kannada: {selectedToken.kannada}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed max-w-2xl">
                      {selectedToken.grammarSummary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Component Equation: What each mark is doing */}
              <div className="pt-6">
                <div className="text-xs font-medium uppercase tracking-[0.1em] text-zinc-500 mb-3">
                  How this Akshara is built
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {selectedToken.components.map((comp, idx) => (
                    <div
                      key={`${selectedToken.id}-comp-${idx}`}
                      className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2.5">
                            <span className="font-tulu flex h-10 w-10 items-center justify-center rounded-xl bg-black/70 border border-white/[0.08] text-2xl text-white">
                              {comp.char}
                            </span>
                            <div>
                              <div className="text-sm font-medium text-white">
                                {comp.name}
                              </div>
                              <div className="text-[11px] font-mono text-zinc-500">
                                {comp.codePoint} · Sound: &ldquo;{comp.roman}&rdquo;
                              </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                          {comp.explanation}
                        </p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-white/[0.05] flex items-center justify-between">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                            ROLE_COLORS[comp.role] || ROLE_COLORS.other
                          }`}
                        >
                          {comp.role}
                        </span>
                        {showKannada && (
                          <span className="text-xs text-zinc-500">
                            Kannada: <span className="text-zinc-300">{comp.kannada}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Phonetic Alternatives (e.g., dental vs retroflex) */}
              {selectedToken.alternatives && selectedToken.alternatives.length > 0 && (
                <div className="mt-6 pt-5 border-t border-white/[0.07]">
                  <div className="text-xs font-medium uppercase tracking-[0.1em] text-zinc-500 mb-2.5">
                    Alternative Phonetic Spellings for &ldquo;{selectedToken.source}&rdquo;
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOverrides((prev) => {
                          const next = { ...prev };
                          delete next[selectedToken.id];
                          return next;
                        });
                      }}
                      className={`rounded-xl border px-3 py-1.5 text-xs transition flex items-center gap-2 ${
                        !overrides[selectedToken.id]
                          ? "border-[#0A84FF]/60 bg-[#0A84FF]/15 text-white"
                          : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span className="font-tulu text-lg leading-none">
                        {
                          result.tokens.find((t) => t.id === selectedToken.id)
                            ?.tulu
                        }
                      </span>
                      <span>Default</span>
                    </button>
                    {selectedToken.alternatives.map((alt) => {
                      const isPicked =
                        overrides[selectedToken.id]?.tulu === alt.tulu;
                      return (
                        <button
                          key={alt.label}
                          type="button"
                          onClick={() =>
                            setOverrides((prev) => ({
                              ...prev,
                              [selectedToken.id]: {
                                tulu: alt.tulu,
                                kannada: alt.kannada,
                              },
                            }))
                          }
                          className={`rounded-xl border px-3 py-1.5 text-xs transition flex items-center gap-2 ${
                            isPicked
                              ? "border-[#0A84FF]/60 bg-[#0A84FF]/15 text-white"
                              : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-white/[0.18] hover:text-white"
                          }`}
                        >
                          <span className="font-tulu text-lg leading-none">
                            {alt.tulu}
                          </span>
                          <span>{alt.label}</span>
                          <span className="text-zinc-500">· {alt.note}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Complete Tulu-Tigalari Script Explorer */}
        <TuluScriptExplorer showKannada={showKannada} />
      </main>
    </div>
  );
}
