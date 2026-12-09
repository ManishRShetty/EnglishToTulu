export interface TuluComponent {
  char: string;
  codePoint: string;
  name: string;
  roman: string;
  kannada: string;
  role: "vowel" | "consonant" | "conjunct" | "matra" | "virama" | "anusvara" | "visarga" | "other";
  explanation: string;
}

export interface TuluToken {
  id: string;
  source: string;
  tulu: string;
  kannada: string;
  roman: string;
  kind: "akshara" | "vowel" | "consonant-cluster" | "space" | "punctuation";
  grammarTitle: string;
  grammarSummary: string;
  components: TuluComponent[];
  alternatives?: {
    label: string;
    tulu: string;
    kannada: string;
    note: string;
  }[];
}

export interface TransliterationResult {
  input: string;
  tuluText: string;
  kannadaText: string;
  tokens: TuluToken[];
}

interface VowelDef {
  keys: string[];
  indTulu: string;
  indCp: string;
  indKannada: string;
  matraTulu: string;
  matraCp: string;
  matraKannada: string;
  label: string;
  roman: string;
  note: string;
}

interface ConsonantDef {
  keys: string[];
  tulu: string;
  cp: string;
  kannada: string;
  roman: string;
  label: string;
  place: string;
}

const VIRAMA = {
  tulu: "\u{113CE}",
  cp: "U+113CE",
  kannada: "್",
  name: "Virama (Halant)",
};

const CONJOINER = {
  tulu: "\u{113D0}",
  cp: "U+113D0",
  kannada: "್",
  name: "Tulu-Tigalari Conjoiner",
};

const ANUSVARA = {
  tulu: "\u{113CC}",
  cp: "U+113CC",
  kannada: "ಂ",
  name: "Anusvara",
};

const VISARGA = {
  tulu: "\u{113CD}",
  cp: "U+113CD",
  kannada: "ಃ",
  name: "Visarga",
};

const VOWELS: VowelDef[] = [
  {
    keys: ["aa", "ā"],
    indTulu: "\u{11381}",
    indCp: "U+11381",
    indKannada: "ಆ",
    matraTulu: "\u{113B8}",
    matraCp: "U+113B8",
    matraKannada: "ಾ",
    label: "Long Ā",
    roman: "ā",
    note: "Long 'aa' sound (as in father).",
  },
  {
    keys: ["ii", "ee", "ī"],
    indTulu: "\u{11383}",
    indCp: "U+11383",
    indKannada: "ಈ",
    matraTulu: "\u{113BA}",
    matraCp: "U+113BA",
    matraKannada: "ೀ",
    label: "Long Ī",
    roman: "ī",
    note: "Long 'ee/ii' sound (as in see).",
  },
  {
    keys: ["uu", "oo", "ū"],
    indTulu: "\u{11385}",
    indCp: "U+11385",
    indKannada: "ಊ",
    matraTulu: "\u{113BC}",
    matraCp: "U+113BC",
    matraKannada: "ೂ",
    label: "Long Ū",
    roman: "ū",
    note: "Long 'oo/uu' sound (as in moon).",
  },
  {
    keys: ["ai", "ei"],
    indTulu: "\u{1138E}",
    indCp: "U+1138E",
    indKannada: "ಐ",
    matraTulu: "\u{113C5}",
    matraCp: "U+113C5",
    matraKannada: "ೈ",
    label: "Diphthong Ai",
    roman: "ai",
    note: "Diphthong 'ai' sound (as in aisle).",
  },
  {
    keys: ["au", "ou", "ow"],
    indTulu: "\u{11391}",
    indCp: "U+11391",
    indKannada: "ಔ",
    matraTulu: "\u{113C8}",
    matraCp: "U+113C8",
    matraKannada: "ೌ",
    label: "Diphthong Au",
    roman: "au",
    note: "Diphthong 'au/ou' sound (as in out).",
  },
  {
    keys: ["ae", "ea", "e"],
    indTulu: "\u{1138B}",
    indCp: "U+1138B",
    indKannada: "ಏ",
    matraTulu: "\u{113C2}",
    matraCp: "U+113C2",
    matraKannada: "ೇ",
    label: "Vowel E / Ē",
    roman: "e",
    note: "Vowel 'e' sound (Tulu-Tigalari uses the ē vowel sign).",
  },
  {
    keys: ["oa", "o"],
    indTulu: "\u{11390}",
    indCp: "U+11390",
    indKannada: "ಓ",
    matraTulu: "\u{113C7}",
    matraCp: "U+113C7",
    matraKannada: "ೋ",
    label: "Vowel O / Ō",
    roman: "o",
    note: "Vowel 'o' sound (Tulu-Tigalari uses the ō vowel sign).",
  },
  {
    keys: ["i", "y"],
    indTulu: "\u{11382}",
    indCp: "U+11382",
    indKannada: "ಇ",
    matraTulu: "\u{113B9}",
    matraCp: "U+113B9",
    matraKannada: "ಿ",
    label: "Short I",
    roman: "i",
    note: "Short 'i' sound (as in sit).",
  },
  {
    keys: ["u"],
    indTulu: "\u{11384}",
    indCp: "U+11384",
    indKannada: "ಉ",
    matraTulu: "\u{113BB}",
    matraCp: "U+113BB",
    matraKannada: "ು",
    label: "Short U",
    roman: "u",
    note: "Short 'u' sound (as in put).",
  },
  {
    keys: ["a"],
    indTulu: "\u{11380}",
    indCp: "U+11380",
    indKannada: "ಅ",
    matraTulu: "",
    matraCp: "",
    matraKannada: "",
    label: "Short A (Inherent)",
    roman: "a",
    note: "Inherent short 'a' sound — built into every consonant without a vowel sign.",
  },
];

// Ordered longest-key-first matching will be handled dynamically
const CONSONANTS: ConsonantDef[] = [
  { keys: ["kh"], tulu: "\u{11393}", cp: "U+11393", kannada: "ಖ", roman: "kha", label: "KHA", place: "Velar (aspirated)" },
  { keys: ["gh"], tulu: "\u{11395}", cp: "U+11395", kannada: "ಘ", roman: "gha", label: "GHA", place: "Velar (voiced aspirated)" },
  { keys: ["ng"], tulu: "\u{11396}", cp: "U+11396", kannada: "ಙ", roman: "ṅa", label: "NGA", place: "Velar nasal" },
  { keys: ["k", "c", "q"], tulu: "\u{11392}", cp: "U+11392", kannada: "ಕ", roman: "ka", label: "KA", place: "Velar" },
  { keys: ["g"], tulu: "\u{11394}", cp: "U+11394", kannada: "ಗ", roman: "ga", label: "GA", place: "Velar (voiced)" },

  { keys: ["chh", "ch"], tulu: "\u{11397}", cp: "U+11397", kannada: "ಚ", roman: "ca", label: "CA", place: "Palatal" },
  { keys: ["jh"], tulu: "\u{1139A}", cp: "U+1139A", kannada: "ಝ", roman: "jha", label: "JHA", place: "Palatal (voiced aspirated)" },
  { keys: ["ny", "gn"], tulu: "\u{1139B}", cp: "U+1139B", kannada: "ಞ", roman: "ña", label: "NYA", place: "Palatal nasal" },
  { keys: ["j", "z"], tulu: "\u{11399}", cp: "U+11399", kannada: "ಜ", roman: "ja", label: "JA", place: "Palatal (voiced)" },

  { keys: ["tth"], tulu: "\u{1139D}", cp: "U+1139D", kannada: "ಠ", roman: "ṭha", label: "TTHA", place: "Retroflex (aspirated)" },
  { keys: ["ddh"], tulu: "\u{1139F}", cp: "U+1139F", kannada: "ಢ", roman: "ḍha", label: "DDHA", place: "Retroflex (voiced aspirated)" },
  { keys: ["tt"], tulu: "\u{1139C}", cp: "U+1139C", kannada: "ಟ", roman: "ṭa", label: "TTA", place: "Retroflex" },
  { keys: ["dd"], tulu: "\u{1139E}", cp: "U+1139E", kannada: "ಡ", roman: "ḍa", label: "DDA", place: "Retroflex (voiced)" },
  { keys: ["nn"], tulu: "\u{113A0}", cp: "U+113A0", kannada: "ಣ", roman: "ṇa", label: "NNA", place: "Retroflex nasal" },

  { keys: ["th"], tulu: "\u{113A2}", cp: "U+113A2", kannada: "ಥ", roman: "tha", label: "THA", place: "Dental (aspirated)" },
  { keys: ["dh"], tulu: "\u{113A4}", cp: "U+113A4", kannada: "ಧ", roman: "dha", label: "DHA", place: "Dental (voiced aspirated)" },
  { keys: ["t"], tulu: "\u{113A1}", cp: "U+113A1", kannada: "ತ", roman: "ta", label: "TA", place: "Dental" },
  { keys: ["d"], tulu: "\u{113A3}", cp: "U+113A3", kannada: "ದ", roman: "da", label: "DA", place: "Dental (voiced)" },
  { keys: ["n"], tulu: "\u{113A5}", cp: "U+113A5", kannada: "ನ", roman: "na", label: "NA", place: "Dental nasal" },

  { keys: ["ph", "f"], tulu: "\u{113A7}", cp: "U+113A7", kannada: "ಫ", roman: "pha", label: "PHA", place: "Labial (aspirated)" },
  { keys: ["bh"], tulu: "\u{113A9}", cp: "U+113A9", kannada: "ಭ", roman: "bha", label: "BHA", place: "Labial (voiced aspirated)" },
  { keys: ["p"], tulu: "\u{113A6}", cp: "U+113A6", kannada: "ಪ", roman: "pa", label: "PA", place: "Labial" },
  { keys: ["b"], tulu: "\u{113A8}", cp: "U+113A8", kannada: "ಬ", roman: "ba", label: "BA", place: "Labial (voiced)" },
  { keys: ["m"], tulu: "\u{113AA}", cp: "U+113AA", kannada: "ಮ", roman: "ma", label: "MA", place: "Labial nasal" },

  { keys: ["y"], tulu: "\u{113AB}", cp: "U+113AB", kannada: "ಯ", roman: "ya", label: "YA", place: "Palatal approximant" },
  { keys: ["r"], tulu: "\u{113AC}", cp: "U+113AC", kannada: "ರ", roman: "ra", label: "RA", place: "Alveolar trill" },
  { keys: ["ll"], tulu: "\u{113B3}", cp: "U+113B3", kannada: "ಳ", roman: "ḷa", label: "LLA", place: "Retroflex lateral" },
  { keys: ["l"], tulu: "\u{113AD}", cp: "U+113AD", kannada: "ಲ", roman: "la", label: "LA", place: "Dental lateral" },
  { keys: ["v", "w"], tulu: "\u{113AE}", cp: "U+113AE", kannada: "ವ", roman: "va", label: "VA", place: "Labiodental" },

  { keys: ["shh", "ss"], tulu: "\u{113B0}", cp: "U+113B0", kannada: "ಷ", roman: "ṣa", label: "SSA", place: "Retroflex sibilant" },
  { keys: ["sh"], tulu: "\u{113AF}", cp: "U+113AF", kannada: "ಶ", roman: "śa", label: "SHA", place: "Palatal sibilant" },
  { keys: ["s"], tulu: "\u{113B1}", cp: "U+113B1", kannada: "ಸ", roman: "sa", label: "SA", place: "Dental sibilant" },
  { keys: ["h"], tulu: "\u{113B2}", cp: "U+113B2", kannada: "ಹ", roman: "ha", label: "HA", place: "Glottal" },
];

// Build fast lookup tables sorted by key length descending
const CONSONANT_KEYS = CONSONANTS.flatMap((c) =>
  c.keys.map((key) => ({ key, def: c }))
).sort((a, b) => b.key.length - a.key.length);

const VOWEL_KEYS = VOWELS.flatMap((v) =>
  v.keys.map((key) => ({ key, def: v }))
).sort((a, b) => b.key.length - a.key.length);

function matchConsonant(text: string, idx: number): { key: string; def: ConsonantDef } | null {
  const slice = text.slice(idx).toLowerCase();
  // Handle special English 'x' -> 'ks' or 'c' before e/i -> 's'
  for (const entry of CONSONANT_KEYS) {
    if (slice.startsWith(entry.key)) {
      // 'c' before 'e' or 'i' sounds like 's' unless 'ch'
      if (entry.key === "c" && (slice[1] === "e" || slice[1] === "i")) {
        const saDef = CONSONANTS.find((c) => c.label === "SA")!;
        return { key: "c", def: saDef };
      }
      return entry;
    }
  }
  return null;
}

function matchVowel(text: string, idx: number): { key: string; def: VowelDef } | null {
  const slice = text.slice(idx).toLowerCase();
  for (const entry of VOWEL_KEYS) {
    if (slice.startsWith(entry.key)) {
      // Don't treat 'y' as vowel if it's at the start of a syllable or followed by a vowel
      if (entry.key === "y" && idx === 0) continue;
      if (entry.key === "y" && slice.length > 1 && /[aeiou]/.test(slice[1])) continue;
      return entry;
    }
  }
  return null;
}

function getAlternativesForConsonant(def: ConsonantDef, vowelDef: VowelDef | null) {
  const suffixTulu = vowelDef ? vowelDef.matraTulu : VIRAMA.tulu;
  const suffixKannada = vowelDef ? vowelDef.matraKannada : VIRAMA.kannada;
  const vRoman = vowelDef ? vowelDef.roman : "";

  const alts: { label: string; tulu: string; kannada: string; note: string }[] = [];

  if (def.label === "THA" || def.label === "TA" || def.label === "TTA") {
    const dentalTa = CONSONANTS.find((c) => c.label === "TA")!;
    const dentalTha = CONSONANTS.find((c) => c.label === "THA")!;
    const retroTta = CONSONANTS.find((c) => c.label === "TTA")!;
    for (const cand of [dentalTa, dentalTha, retroTta]) {
      if (cand.label !== def.label) {
        alts.push({
          label: `${cand.roman.slice(0, -1) + vRoman} (${cand.label})`,
          tulu: cand.tulu + suffixTulu,
          kannada: cand.kannada + suffixKannada,
          note: `${cand.place} (${cand.kannada})`,
        });
      }
    }
  } else if (def.label === "DA" || def.label === "DDA" || def.label === "DHA") {
    const dentalDa = CONSONANTS.find((c) => c.label === "DA")!;
    const retroDda = CONSONANTS.find((c) => c.label === "DDA")!;
    for (const cand of [dentalDa, retroDda]) {
      if (cand.label !== def.label) {
        alts.push({
          label: `${cand.roman.slice(0, -1) + vRoman} (${cand.label})`,
          tulu: cand.tulu + suffixTulu,
          kannada: cand.kannada + suffixKannada,
          note: `${cand.place} (${cand.kannada})`,
        });
      }
    }
  } else if (def.label === "LA" || def.label === "LLA") {
    const dentalLa = CONSONANTS.find((c) => c.label === "LA")!;
    const retroLla = CONSONANTS.find((c) => c.label === "LLA")!;
    const other = def.label === "LA" ? retroLla : dentalLa;
    alts.push({
      label: `${other.roman.slice(0, -1) + vRoman} (${other.label})`,
      tulu: other.tulu + suffixTulu,
      kannada: other.kannada + suffixKannada,
      note: `${other.place} (${other.kannada})`,
    });
  } else if (def.label === "NA" || def.label === "NNA") {
    const dentalNa = CONSONANTS.find((c) => c.label === "NA")!;
    const retroNna = CONSONANTS.find((c) => c.label === "NNA")!;
    const other = def.label === "NA" ? retroNna : dentalNa;
    alts.push({
      label: `${other.roman.slice(0, -1) + vRoman} (${other.label})`,
      tulu: other.tulu + suffixTulu,
      kannada: other.kannada + suffixKannada,
      note: `${other.place} (${other.kannada})`,
    });
  } else if (def.label === "SHA" || def.label === "SSA" || def.label === "SA") {
    const sha = CONSONANTS.find((c) => c.label === "SHA")!;
    const ssa = CONSONANTS.find((c) => c.label === "SSA")!;
    const sa = CONSONANTS.find((c) => c.label === "SA")!;
    for (const cand of [sha, ssa, sa]) {
      if (cand.label !== def.label) {
        alts.push({
          label: `${cand.roman.slice(0, -1) + vRoman} (${cand.label})`,
          tulu: cand.tulu + suffixTulu,
          kannada: cand.kannada + suffixKannada,
          note: `${cand.place} (${cand.kannada})`,
        });
      }
    }
  }

  return alts.length > 0 ? alts : undefined;
}

/**
 * Transliterates an English/Romanized name into Unicode 16.0 Tulu-Tigalari
 * while returning a detailed, syllable-by-syllable grammar breakdown.
 */
export function transliterateToTulu(rawInput: string): TransliterationResult {
  const input = rawInput;
  const tokens: TuluToken[] = [];
  let i = 0;
  let tokenCounter = 0;

  while (i < input.length) {
    const ch = input[i];

    // Whitespace
    if (/\s/.test(ch)) {
      let spaceStr = "";
      while (i < input.length && /\s/.test(input[i])) {
        spaceStr += input[i];
        i++;
      }
      tokens.push({
        id: `tok-${tokenCounter++}`,
        source: spaceStr,
        tulu: spaceStr,
        kannada: spaceStr,
        roman: spaceStr,
        kind: "space",
        grammarTitle: "Word Space",
        grammarSummary: "Separates words.",
        components: [],
      });
      continue;
    }

    // Non-ASCII or punctuation / digits
    if (!/[a-zA-Z]/.test(ch)) {
      tokens.push({
        id: `tok-${tokenCounter++}`,
        source: ch,
        tulu: ch,
        kannada: ch,
        roman: ch,
        kind: "punctuation",
        grammarTitle: "Symbol / Punctuation",
        grammarSummary: "Preserved as-is.",
        components: [],
      });
      i++;
      continue;
    }

    // Special case: 'x' -> 'k' + 's'
    if (ch.toLowerCase() === "x") {
      const ka = CONSONANTS.find((c) => c.label === "KA")!;
      const sa = CONSONANTS.find((c) => c.label === "SA")!;
      const nextVowel = matchVowel(input, i + 1);
      const vLen = nextVowel ? nextVowel.key.length : 0;
      const source = input.slice(i, i + 1 + vLen);
      const tulu =
        ka.tulu +
        CONJOINER.tulu +
        sa.tulu +
        (nextVowel ? nextVowel.def.matraTulu : VIRAMA.tulu);
      const kannada =
        ka.kannada +
        CONJOINER.kannada +
        sa.kannada +
        (nextVowel ? nextVowel.def.matraKannada : VIRAMA.kannada);
      const roman = "ks" + (nextVowel ? nextVowel.def.roman : "");

      tokens.push({
        id: `tok-${tokenCounter++}`,
        source,
        tulu,
        kannada,
        roman,
        kind: "consonant-cluster",
        grammarTitle: `Conjunct Syllable (${roman})`,
        grammarSummary: `'x' is pronounced as 'k' + 's' and written as a conjunct (ottakshara).`,
        components: [
          {
            char: ka.tulu,
            codePoint: ka.cp,
            name: `Letter ${ka.label}`,
            roman: "k",
            kannada: ka.kannada,
            role: "consonant",
            explanation: `Base consonant ${ka.label} (${ka.kannada}).`,
          },
          {
            char: CONJOINER.tulu,
            codePoint: CONJOINER.cp,
            name: CONJOINER.name,
            roman: "+",
            kannada: CONJOINER.kannada,
            role: "conjunct",
            explanation: "Joins the next consonant into a conjunct (ottakshara).",
          },
          {
            char: sa.tulu,
            codePoint: sa.cp,
            name: `Letter ${sa.label}`,
            roman: "sa",
            kannada: sa.kannada,
            role: "consonant",
            explanation: `Subjoined consonant ${sa.label} (${sa.kannada}).`,
          },
          ...(nextVowel && nextVowel.def.matraTulu
            ? [
                {
                  char: nextVowel.def.matraTulu,
                  codePoint: nextVowel.def.matraCp,
                  name: `Vowel Sign ${nextVowel.def.label}`,
                  roman: nextVowel.def.roman,
                  kannada: nextVowel.def.matraKannada,
                  role: "matra" as const,
                  explanation: nextVowel.def.note,
                },
              ]
            : !nextVowel
            ? [
                {
                  char: VIRAMA.tulu,
                  codePoint: VIRAMA.cp,
                  name: VIRAMA.name,
                  roman: "∅",
                  kannada: VIRAMA.kannada,
                  role: "virama" as const,
                  explanation: "Silences the inherent 'a' vowel at the end of the cluster.",
                },
              ]
            : []),
        ],
      });
      i += 1 + vLen;
      continue;
    }

    // 1. Check if we start with an independent vowel (e.g., 'A' in 'Aarav', 'Ai' in 'Aishwarya')
    const vowelStart = matchVowel(input, i);
    if (vowelStart) {
      let source = input.slice(i, i + vowelStart.key.length);
      let tulu = vowelStart.def.indTulu;
      let kannada = vowelStart.def.indKannada;
      let roman = vowelStart.def.roman;
      const components: TuluComponent[] = [
        {
          char: vowelStart.def.indTulu,
          codePoint: vowelStart.def.indCp,
          name: `Independent Vowel ${vowelStart.def.label}`,
          roman: vowelStart.def.roman,
          kannada: vowelStart.def.indKannada,
          role: "vowel",
          explanation: `Standalone vowel used at the start of a word or after another vowel. ${vowelStart.def.note}`,
        },
      ];

      i += vowelStart.key.length;

      // Check for Anusvara (nasal 'n'/'m' followed by a consonant, e.g., 'Ankit', 'Amba')
      if (
        i < input.length &&
        (input[i].toLowerCase() === "n" || input[i].toLowerCase() === "m") &&
        i + 1 < input.length &&
        /[bcdfghjklmnpqrstvwxyz]/i.test(input[i + 1]) &&
        input[i + 1].toLowerCase() !== input[i].toLowerCase() &&
        !(input[i].toLowerCase() === "n" && input[i + 1].toLowerCase() === "y")
      ) {
        const nasalChar = input[i];
        source += nasalChar;
        tulu += ANUSVARA.tulu;
        kannada += ANUSVARA.kannada;
        roman += nasalChar.toLowerCase();
        components.push({
          char: ANUSVARA.tulu,
          codePoint: ANUSVARA.cp,
          name: ANUSVARA.name,
          roman: nasalChar.toLowerCase(),
          kannada: ANUSVARA.kannada,
          role: "anusvara",
          explanation: `Nasalizes the vowel before '${input[i + 1]}', just like 'ಂ' in Kannada.`,
        });
        i++;
      }

      tokens.push({
        id: `tok-${tokenCounter++}`,
        source,
        tulu,
        kannada,
        roman,
        kind: "vowel",
        grammarTitle: `Independent Vowel (${roman})`,
        grammarSummary: `Uses the standalone vowel letter ${vowelStart.def.indKannada} (${vowelStart.def.indTulu}) because it is not attached to a preceding consonant.`,
        components,
      });
      continue;
    }

    // 2. Otherwise, match a consonant (or consonant cluster) + optional vowel!
    const clusterConsonants: { key: string; def: ConsonantDef }[] = [];
    const startIdx = i;

    while (i < input.length && clusterConsonants.length < 3) {
      const cMatch = matchConsonant(input, i);
      if (!cMatch) break;

      // If we already have a consonant, check if this next consonant is actually an 'h' aspirated or part of cluster
      // Wait: matchConsonant already greedily matches 'kh', 'th', 'sh', etc.
      clusterConsonants.push(cMatch);
      i += cMatch.key.length;

      // If next char is a vowel, stop building the consonant cluster and attach that vowel
      if (i < input.length && matchVowel(input, i)) {
        break;
      }
      // If next char is non-letter, stop
      if (i >= input.length || !/[a-zA-Z]/.test(input[i])) {
        break;
      }
      // Special: if current consonant is 'n' or 'm' and we only have 1 consonant so far? No, we are already in a cluster,
      // e.g. 'Prashanth' -> 'n' + 'th' or 'Anand' -> 'n' + 'd'. If this is a consonant cluster like 'pr', 'shw', 'kr', keep looping!
      // Limit: if clusterConsonants[0] is 'n' or 'm' and next is a consonant, and it's NOT at word start, wait—usually it's handled on the previous syllable via Anusvara, OR here as a conjunct.
    }

    if (clusterConsonants.length === 0) {
      // Fallback for any unexpected letter
      const fallback = input[i];
      tokens.push({
        id: `tok-${tokenCounter++}`,
        source: fallback,
        tulu: fallback,
        kannada: fallback,
        roman: fallback,
        kind: "punctuation",
        grammarTitle: "Unmapped Character",
        grammarSummary: "Kept as-is.",
        components: [],
      });
      i++;
      continue;
    }

    // Check for vowel following the consonant/cluster
    const vowelAfter = i < input.length ? matchVowel(input, i) : null;
    if (vowelAfter) {
      i += vowelAfter.key.length;
    }

    // Check for trailing Anusvara (n/m followed by another consonant, when we have a vowel!)
    let anusvaraChar: string | null = null;
    if (
      vowelAfter &&
      i < input.length &&
      (input[i].toLowerCase() === "n" || input[i].toLowerCase() === "m") &&
      i + 1 < input.length &&
      /[bcdfghjklmnpqrstvwxyz]/i.test(input[i + 1]) &&
      !(input[i].toLowerCase() === "n" && input[i + 1].toLowerCase() === "y") &&
      !(input[i].toLowerCase() === "n" && input[i + 1].toLowerCase() === "g" && (i + 2 >= input.length || !/[a-z]/i.test(input[i + 2])))
    ) {
      anusvaraChar = input[i];
      i++;
    }

    const source = input.slice(startIdx, i);
    const components: TuluComponent[] = [];
    let tulu = "";
    let kannada = "";
    let roman = "";

    clusterConsonants.forEach((c, idx) => {
      const baseRoman = c.def.roman.slice(0, -1); // strip trailing 'a'
      if (idx > 0) {
        tulu += CONJOINER.tulu;
        kannada += CONJOINER.kannada;
        components.push({
          char: CONJOINER.tulu,
          codePoint: CONJOINER.cp,
          name: CONJOINER.name,
          roman: "+",
          kannada: CONJOINER.kannada,
          role: "conjunct",
          explanation: "Conjoiner merges the consonants into a single stacked conjunct (ottakshara), just like Kannada.",
        });
      }
      tulu += c.def.tulu;
      kannada += c.def.kannada;
      roman += baseRoman;

      const isLast = idx === clusterConsonants.length - 1;
      components.push({
        char: c.def.tulu,
        codePoint: c.def.cp,
        name: `Consonant ${c.def.label}`,
        roman: isLast && vowelAfter?.def.roman === "a" ? c.def.roman : baseRoman,
        kannada: c.def.kannada,
        role: "consonant",
        explanation:
          isLast && vowelAfter?.def.roman === "a"
            ? `${c.def.place} consonant (${c.def.kannada}). Carries the inherent 'a' vowel automatically.`
            : `${c.def.place} consonant (${c.def.kannada}).`,
      });
    });

    if (vowelAfter) {
      roman += vowelAfter.def.roman;
      if (vowelAfter.def.matraTulu) {
        tulu += vowelAfter.def.matraTulu;
        kannada += vowelAfter.def.matraKannada;
        components.push({
          char: vowelAfter.def.matraTulu,
          codePoint: vowelAfter.def.matraCp,
          name: `Vowel Sign ${vowelAfter.def.label}`,
          roman: vowelAfter.def.roman,
          kannada: vowelAfter.def.matraKannada,
          role: "matra",
          explanation: `Dependent vowel sign (kagunita/matra) attached to the consonant. ${vowelAfter.def.note}`,
        });
      }
    } else {
      // No vowel after consonant -> Virama (halant)
      tulu += VIRAMA.tulu;
      kannada += VIRAMA.kannada;
      components.push({
        char: VIRAMA.tulu,
        codePoint: VIRAMA.cp,
        name: VIRAMA.name,
        roman: "∅",
        kannada: VIRAMA.kannada,
        role: "virama",
        explanation: "Virama (halant) removes the inherent 'a' vowel so it reads as a pure consonant sound.",
      });
    }

    if (anusvaraChar) {
      tulu += ANUSVARA.tulu;
      kannada += ANUSVARA.kannada;
      roman += anusvaraChar.toLowerCase();
      components.push({
        char: ANUSVARA.tulu,
        codePoint: ANUSVARA.cp,
        name: ANUSVARA.name,
        roman: anusvaraChar.toLowerCase(),
        kannada: ANUSVARA.kannada,
        role: "anusvara",
        explanation: `Anusvara adds the nasal '${anusvaraChar.toLowerCase()}' sound before the next consonant, like 'ಂ' in Kannada.`,
      });
    }

    const isCluster = clusterConsonants.length > 1;
    const primaryConsonant = clusterConsonants[clusterConsonants.length - 1].def;
    const alternatives = !isCluster
      ? getAlternativesForConsonant(primaryConsonant, vowelAfter ? vowelAfter.def : null)
      : undefined;

    let grammarTitle = "";
    let grammarSummary = "";
    if (isCluster) {
      grammarTitle = `Conjunct Akshara (${roman})`;
      grammarSummary = `Combines ${clusterConsonants.map((c) => c.def.kannada).join(" + ")} using a conjoiner${
        vowelAfter
          ? vowelAfter.def.matraTulu
            ? ` with the '${vowelAfter.def.roman}' vowel sign.`
            : ` with inherent 'a'.`
          : ` and virama to silence 'a'.`
      }`;
    } else if (!vowelAfter) {
      grammarTitle = `Pure Consonant (${roman})`;
      grammarSummary = `Consonant ${primaryConsonant.kannada} + Virama (${VIRAMA.tulu}) removes the inherent 'a' vowel, leaving just '${roman}'.`;
    } else if (!vowelAfter.def.matraTulu) {
      grammarTitle = `Inherent Vowel (${roman})`;
      grammarSummary = `In Tulu-Tigalari (like Kannada), '${primaryConsonant.kannada}' already includes the short 'a' sound — no extra vowel mark is needed.`;
    } else {
      grammarTitle = `Consonant + Matra (${roman})`;
      grammarSummary = `Base consonant ${primaryConsonant.kannada} (${primaryConsonant.roman}) + vowel sign ${vowelAfter.def.matraKannada} (${vowelAfter.def.roman}) forms '${roman}'.`;
    }

    tokens.push({
      id: `tok-${tokenCounter++}`,
      source,
      tulu,
      kannada,
      roman,
      kind: isCluster ? "consonant-cluster" : "akshara",
      grammarTitle,
      grammarSummary,
      components,
      alternatives,
    });
  }

  return {
    input,
    tuluText: tokens.map((t) => t.tulu).join(""),
    kannadaText: tokens.map((t) => t.kannada).join(""),
    tokens,
  };
}

export const SAMPLE_NAMES = [
  "Manish",
  "Karthik",
  "Aishwarya",
  "Tulu",
  "Mangaluru",
  "Prashanth",
  "Deepak",
  "Shreya",
  "Rakshith",
];

export interface ScriptCharItem {
  char: string;
  displayChar?: string;
  codePoint: string;
  name: string;
  roman: string;
  kannada: string;
  category: "vowels" | "consonants" | "matras" | "modifiers";
  group?: string;
  note: string;
  isConsonant?: boolean;
}

export const KAGUNITA_VOWELS = [
  { roman: "a", matra: "", kannadaMatra: "", label: "Inherent a" },
  { roman: "ā", matra: "\u{113B8}", kannadaMatra: "ಾ", label: "aa" },
  { roman: "i", matra: "\u{113B9}", kannadaMatra: "ಿ", label: "i" },
  { roman: "ī", matra: "\u{113BA}", kannadaMatra: "ೀ", label: "ii" },
  { roman: "u", matra: "\u{113BB}", kannadaMatra: "ು", label: "u" },
  { roman: "ū", matra: "\u{113BC}", kannadaMatra: "ೂ", label: "uu" },
  { roman: "r̥", matra: "\u{113BD}", kannadaMatra: "ೃ", label: "ru" },
  { roman: "ē", matra: "\u{113C2}", kannadaMatra: "ೇ", label: "e/ee" },
  { roman: "ai", matra: "\u{113C5}", kannadaMatra: "ೈ", label: "ai" },
  { roman: "ō", matra: "\u{113C7}", kannadaMatra: "ೋ", label: "o/oo" },
  { roman: "au", matra: "\u{113C8}", kannadaMatra: "ೌ", label: "au" },
  { roman: "aṃ", matra: "\u{113CC}", kannadaMatra: "ಂ", label: "am" },
  { roman: "∅", matra: "\u{113CE}", kannadaMatra: "್", label: "virama" },
];

export const TULU_SCRIPT_CATEGORIES: {
  id: "vowels" | "consonants" | "matras" | "modifiers";
  title: string;
  subtitle: string;
  items: ScriptCharItem[];
}[] = [
  {
    id: "vowels",
    title: "Independent Vowels (Swaras)",
    subtitle: "Used at the beginning of a word or when a vowel stands alone.",
    items: [
      { char: "\u{11380}", codePoint: "U+11380", name: "Letter A", roman: "a", kannada: "ಅ", category: "vowels", note: "Short 'a' as in America." },
      { char: "\u{11381}", codePoint: "U+11381", name: "Letter AA", roman: "ā", kannada: "ಆ", category: "vowels", note: "Long 'aa' as in father." },
      { char: "\u{11382}", codePoint: "U+11382", name: "Letter I", roman: "i", kannada: "ಇ", category: "vowels", note: "Short 'i' as in sit." },
      { char: "\u{11383}", codePoint: "U+11383", name: "Letter II", roman: "ī", kannada: "ಈ", category: "vowels", note: "Long 'ee' as in see." },
      { char: "\u{11384}", codePoint: "U+11384", name: "Letter U", roman: "u", kannada: "ಉ", category: "vowels", note: "Short 'u' as in put." },
      { char: "\u{11385}", codePoint: "U+11385", name: "Letter UU", roman: "ū", kannada: "ಊ", category: "vowels", note: "Long 'oo' as in moon." },
      { char: "\u{11386}", codePoint: "U+11386", name: "Vocalic R", roman: "r̥", kannada: "ಋ", category: "vowels", note: "Vocalic 'ru' (as in Rishi)." },
      { char: "\u{11387}", codePoint: "U+11387", name: "Vocalic RR", roman: "r̥̄", kannada: "ೠ", category: "vowels", note: "Long vocalic 'rū'." },
      { char: "\u{11388}", codePoint: "U+11388", name: "Vocalic L", roman: "l̥", kannada: "ಌ", category: "vowels", note: "Vocalic 'lu' (rare/Sanskrit)." },
      { char: "\u{11389}", codePoint: "U+11389", name: "Vocalic LL", roman: "l̥̄", kannada: "ೡ", category: "vowels", note: "Long vocalic 'lū'." },
      { char: "\u{1138B}", codePoint: "U+1138B", name: "Letter EE", roman: "ē", kannada: "ಏ", category: "vowels", note: "Long 'e' sound (used for e/ē)." },
      { char: "\u{1138E}", codePoint: "U+1138E", name: "Letter AI", roman: "ai", kannada: "ಐ", category: "vowels", note: "Diphthong 'ai' as in aisle." },
      { char: "\u{11390}", codePoint: "U+11390", name: "Letter OO", roman: "ō", kannada: "ಓ", category: "vowels", note: "Long 'o' sound (used for o/ō)." },
      { char: "\u{11391}", codePoint: "U+11391", name: "Letter AU", roman: "au", kannada: "ಔ", category: "vowels", note: "Diphthong 'au' as in out." },
    ],
  },
  {
    id: "consonants",
    title: "Consonants (Vyanjanas)",
    subtitle: "Each consonant carries an inherent 'a' vowel. Click any consonant to see its full 13-form Kagunita.",
    items: [
      ...CONSONANTS.map((c) => ({
        char: c.tulu,
        codePoint: c.cp,
        name: `Letter ${c.label}`,
        roman: c.roman,
        kannada: c.kannada,
        category: "consonants" as const,
        group: c.place,
        note: `${c.place} consonant. Equivalent to Kannada '${c.kannada}'.`,
        isConsonant: true,
      })),
      {
        char: "\u{113B4}",
        codePoint: "U+113B4",
        name: "Letter RRA",
        roman: "ṟa",
        kannada: "ಱ",
        category: "consonants",
        group: "Dravidian alveolar",
        note: "Hard alveolar trill 'ṟa' used in classical Dravidian words.",
        isConsonant: true,
      },
      {
        char: "\u{113B5}",
        codePoint: "U+113B5",
        name: "Letter LLLA",
        roman: "ḻa",
        kannada: "ೞ",
        category: "consonants",
        group: "Dravidian retroflex",
        note: "Retroflex approximant 'ḻa' (zh sound in Tamil/Malayalam/Old Tulu).",
        isConsonant: true,
      },
    ],
  },
  {
    id: "matras",
    title: "Dependent Vowel Signs (Matras / Kagunita)",
    subtitle: "Attached to consonants to change the inherent 'a' vowel (shown here on base consonant 𑎒 'ka').",
    items: [
      { char: "\u{113B8}", displayChar: "\u{11392}\u{113B8}", codePoint: "U+113B8", name: "Vowel Sign AA", roman: "kā", kannada: "ಕಾ", category: "matras", note: "Adds long 'aa' sound to a consonant." },
      { char: "\u{113B9}", displayChar: "\u{11392}\u{113B9}", codePoint: "U+113B9", name: "Vowel Sign I", roman: "ki", kannada: "ಕಿ", category: "matras", note: "Adds short 'i' sound to a consonant." },
      { char: "\u{113BA}", displayChar: "\u{11392}\u{113BA}", codePoint: "U+113BA", name: "Vowel Sign II", roman: "kī", kannada: "ಕೀ", category: "matras", note: "Adds long 'ee/ii' sound to a consonant." },
      { char: "\u{113BB}", displayChar: "\u{11392}\u{113BB}", codePoint: "U+113BB", name: "Vowel Sign U", roman: "ku", kannada: "ಕು", category: "matras", note: "Adds short 'u' sound to a consonant." },
      { char: "\u{113BC}", displayChar: "\u{11392}\u{113BC}", codePoint: "U+113BC", name: "Vowel Sign UU", roman: "kū", kannada: "ಕೂ", category: "matras", note: "Adds long 'oo/uu' sound to a consonant." },
      { char: "\u{113BD}", displayChar: "\u{11392}\u{113BD}", codePoint: "U+113BD", name: "Vowel Sign Vocalic R", roman: "kr̥", kannada: "ಕೃ", category: "matras", note: "Adds vocalic 'ru' sound (e.g. Krishna)." },
      { char: "\u{113BE}", displayChar: "\u{11392}\u{113BE}", codePoint: "U+113BE", name: "Vowel Sign Vocalic RR", roman: "kr̥̄", kannada: "ಕೄ", category: "matras", note: "Adds long vocalic 'rū' sound." },
      { char: "\u{113C2}", displayChar: "\u{11392}\u{113C2}", codePoint: "U+113C2", name: "Vowel Sign EE", roman: "kē", kannada: "ಕೇ", category: "matras", note: "Adds 'e/ē' sound to a consonant." },
      { char: "\u{113C5}", displayChar: "\u{11392}\u{113C5}", codePoint: "U+113C5", name: "Vowel Sign AI", roman: "kai", kannada: "ಕೈ", category: "matras", note: "Adds 'ai' diphthong to a consonant." },
      { char: "\u{113C7}", displayChar: "\u{11392}\u{113C7}", codePoint: "U+113C7", name: "Vowel Sign OO", roman: "kō", kannada: "ಕೋ", category: "matras", note: "Adds 'o/ō' sound to a consonant." },
      { char: "\u{113C8}", displayChar: "\u{11392}\u{113C8}", codePoint: "U+113C8", name: "Vowel Sign AU", roman: "kau", kannada: "ಕೌ", category: "matras", note: "Adds 'au' diphthong to a consonant." },
    ],
  },
  {
    id: "modifiers",
    title: "Modifiers, Virama & Punctuation",
    subtitle: "Special signs that silence vowels, nasalize sounds, form conjuncts (ottaksharas), or mark punctuation.",
    items: [
      { char: ANUSVARA.tulu, displayChar: `\u{11392}${ANUSVARA.tulu}`, codePoint: ANUSVARA.cp, name: ANUSVARA.name, roman: "kaṃ", kannada: "ಕಂ", category: "modifiers", note: "Adds a nasal 'm/n' resonance after a vowel." },
      { char: VISARGA.tulu, displayChar: `\u{11392}${VISARGA.tulu}`, codePoint: VISARGA.cp, name: VISARGA.name, roman: "kaḥ", kannada: "ಕಃ", category: "modifiers", note: "Adds a soft breathy 'h' echo after a vowel." },
      { char: VIRAMA.tulu, displayChar: `\u{11392}${VIRAMA.tulu}`, codePoint: VIRAMA.cp, name: VIRAMA.name, roman: "k", kannada: "ಕ್", category: "modifiers", note: "Silences the inherent 'a' vowel (halant)." },
      { char: "\u{113CF}", displayChar: "\u{11392}\u{113CF}", codePoint: "U+113CF", name: "Looped Virama", roman: "k", kannada: "ಕ್", category: "modifiers", note: "Traditional looped variant of the virama." },
      { char: CONJOINER.tulu, displayChar: `\u{11392}${CONJOINER.tulu}\u{113B0}`, codePoint: CONJOINER.cp, name: "Conjoiner (Ottakshara)", roman: "kṣa", kannada: "ಕ್ಷ", category: "modifiers", note: "Joins two consonants into a stacked conjunct." },
      { char: "\u{113D1}", displayChar: "\u{113D1}\u{11392}", codePoint: "U+113D1", name: "Repha", roman: "rka", kannada: "ರ್ಕ", category: "modifiers", note: "Preceding 'r' mark placed above the following consonant." },
      { char: "\u{113B7}", codePoint: "U+113B7", name: "Avagraha", roman: "'", kannada: "ಽ", category: "modifiers", note: "Marks an elided 'a' vowel in Sanskrit/Tulu sandhi." },
      { char: "\u{113D4}", codePoint: "U+113D4", name: "Danda", roman: ".", kannada: "।", category: "modifiers", note: "Traditional single vertical bar sentence stop." },
      { char: "\u{113D5}", codePoint: "U+113D5", name: "Double Danda", roman: "||", kannada: "॥", category: "modifiers", note: "Marks the end of a verse or paragraph." },
      { char: "\u{113D7}", codePoint: "U+113D7", name: "Om Pushpika", roman: "ॐ", kannada: "ಓಂ", category: "modifiers", note: "Sacred Om / auspicious invocation mark." },
    ],
  },
];
