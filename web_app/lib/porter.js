// NLTK-compatible Porter stemmer (default NLTK_EXTENSIONS mode).
// The project notebooks use nltk.stem.PorterStemmer. This is a JavaScript
// translation of that algorithm so query preprocessing matches Phase 1.

"use strict";

const VOWELS = new Set(["a", "e", "i", "o", "u"]);

// NLTK_EXTENSIONS irregular forms.
const IRREGULAR_FORMS = {
  sky: "sky",
  skies: "sky",
  dying: "die",
  lying: "lie",
  tying: "tie",
  news: "news",
  innings: "inning",
  inning: "inning",
  outings: "outing",
  outing: "outing",
  cannings: "canning",
  canning: "canning",
  howe: "howe",
  proceed: "proceed",
  exceed: "exceed",
  succeed: "succeed"
};

function isConsonant(word, i) {
  if (VOWELS.has(word[i])) {
    return false;
  }
  if (word[i] === "y") {
    let negate = false;
    while (i > 0 && word[i] === "y") {
      negate = !negate;
      i -= 1;
    }
    return (i < 0 || !VOWELS.has(word[i])) !== negate;
  }
  return true;
}

function consonantFlags(word) {
  const flags = [];
  for (let i = 0; i < word.length; i += 1) {
    const ch = word[i];
    if (VOWELS.has(ch)) {
      flags.push(false);
    } else if (ch === "y") {
      flags.push(i === 0 ? true : !flags[i - 1]);
    } else {
      flags.push(true);
    }
  }
  return flags;
}

function measure(stem) {
  const flags = consonantFlags(stem);
  let count = 0;
  for (let i = 1; i < flags.length; i += 1) {
    if (!flags[i - 1] && flags[i]) {
      count += 1;
    }
  }
  return count;
}

function hasPositiveMeasure(stem) {
  return measure(stem) > 0;
}

function containsVowel(stem) {
  return consonantFlags(stem).some((flag) => !flag);
}

function endsDoubleConsonant(word) {
  return (
    word.length >= 2 &&
    word[word.length - 1] === word[word.length - 2] &&
    isConsonant(word, word.length - 1)
  );
}

function endsCvc(word) {
  const len = word.length;
  const normal =
    len >= 3 &&
    isConsonant(word, len - 3) &&
    !isConsonant(word, len - 2) &&
    isConsonant(word, len - 1) &&
    !["w", "x", "y"].includes(word[len - 1]);
  const short =
    len === 2 && !isConsonant(word, 0) && isConsonant(word, 1);
  return normal || short;
}

function replaceSuffix(word, suffix, replacement) {
  if (suffix === "") {
    return word + replacement;
  }
  return word.slice(0, word.length - suffix.length) + replacement;
}

function applyRuleList(word, rules) {
  for (const [suffix, replacement, condition] of rules) {
    if (suffix === "*d" && endsDoubleConsonant(word)) {
      const stem = word.slice(0, -2);
      if (condition === null || condition(stem)) {
        return stem + replacement;
      }
      return word;
    }
    if (word.endsWith(suffix)) {
      const stem = replaceSuffix(word, suffix, "");
      if (condition === null || condition(stem)) {
        return stem + replacement;
      }
      return word;
    }
  }
  return word;
}

function step1a(word) {
  if (word.endsWith("ies") && word.length === 4) {
    return replaceSuffix(word, "ies", "ie");
  }
  return applyRuleList(word, [
    ["sses", "ss", null],
    ["ies", "i", null],
    ["ss", "ss", null],
    ["s", "", null]
  ]);
}

function step1b(word) {
  if (word.endsWith("ied")) {
    return word.length === 4
      ? replaceSuffix(word, "ied", "ie")
      : replaceSuffix(word, "ied", "i");
  }

  if (word.endsWith("eed")) {
    const stem = replaceSuffix(word, "eed", "");
    return measure(stem) > 0 ? stem + "ee" : word;
  }

  let intermediateStem = null;
  for (const suffix of ["ed", "ing"]) {
    if (word.endsWith(suffix)) {
      const candidate = replaceSuffix(word, suffix, "");
      if (containsVowel(candidate)) {
        intermediateStem = candidate;
        break;
      }
    }
  }
  if (intermediateStem === null) {
    return word;
  }

  const lastChar = intermediateStem[intermediateStem.length - 1];
  return applyRuleList(intermediateStem, [
    ["at", "ate", null],
    ["bl", "ble", null],
    ["iz", "ize", null],
    ["*d", lastChar, () => !["l", "s", "z"].includes(lastChar)],
    ["", "e", (stem) => measure(stem) === 1 && endsCvc(stem)]
  ]);
}

function step1c(word) {
  return applyRuleList(word, [
    [
      "y",
      "i",
      (stem) => stem.length > 1 && isConsonant(stem, stem.length - 1)
    ]
  ]);
}

function step2(word) {
  if (
    word.endsWith("alli") &&
    hasPositiveMeasure(replaceSuffix(word, "alli", ""))
  ) {
    return step2(replaceSuffix(word, "alli", "al"));
  }

  return applyRuleList(word, [
    ["ational", "ate", hasPositiveMeasure],
    ["tional", "tion", hasPositiveMeasure],
    ["enci", "ence", hasPositiveMeasure],
    ["anci", "ance", hasPositiveMeasure],
    ["izer", "ize", hasPositiveMeasure],
    ["bli", "ble", hasPositiveMeasure],
    ["alli", "al", hasPositiveMeasure],
    ["entli", "ent", hasPositiveMeasure],
    ["eli", "e", hasPositiveMeasure],
    ["ousli", "ous", hasPositiveMeasure],
    ["ization", "ize", hasPositiveMeasure],
    ["ation", "ate", hasPositiveMeasure],
    ["ator", "ate", hasPositiveMeasure],
    ["alism", "al", hasPositiveMeasure],
    ["iveness", "ive", hasPositiveMeasure],
    ["fulness", "ful", hasPositiveMeasure],
    ["ousness", "ous", hasPositiveMeasure],
    ["aliti", "al", hasPositiveMeasure],
    ["iviti", "ive", hasPositiveMeasure],
    ["biliti", "ble", hasPositiveMeasure],
    ["fulli", "ful", hasPositiveMeasure],
    ["logi", "log", () => hasPositiveMeasure(word.slice(0, -3))]
  ]);
}

function step3(word) {
  return applyRuleList(word, [
    ["icate", "ic", hasPositiveMeasure],
    ["ative", "", hasPositiveMeasure],
    ["alize", "al", hasPositiveMeasure],
    ["iciti", "ic", hasPositiveMeasure],
    ["ical", "ic", hasPositiveMeasure],
    ["ful", "", hasPositiveMeasure],
    ["ness", "", hasPositiveMeasure]
  ]);
}

function step4(word) {
  const gt1 = (stem) => measure(stem) > 1;
  return applyRuleList(word, [
    ["al", "", gt1],
    ["ance", "", gt1],
    ["ence", "", gt1],
    ["er", "", gt1],
    ["ic", "", gt1],
    ["able", "", gt1],
    ["ible", "", gt1],
    ["ant", "", gt1],
    ["ement", "", gt1],
    ["ment", "", gt1],
    ["ent", "", gt1],
    [
      "ion",
      "",
      (stem) =>
        measure(stem) > 1 &&
        (stem.endsWith("s") || stem.endsWith("t"))
    ],
    ["ou", "", gt1],
    ["ism", "", gt1],
    ["ate", "", gt1],
    ["iti", "", gt1],
    ["ous", "", gt1],
    ["ive", "", gt1],
    ["ize", "", gt1]
  ]);
}

function step5a(word) {
  if (word.endsWith("e")) {
    const stem = replaceSuffix(word, "e", "");
    if (measure(stem) > 1) {
      return stem;
    }
    if (measure(stem) === 1 && !endsCvc(stem)) {
      return stem;
    }
  }
  return word;
}

function step5b(word) {
  return applyRuleList(word, [
    ["ll", "l", () => measure(word.slice(0, -1)) > 1]
  ]);
}

function stem(word) {
  let result = String(word).toLowerCase();
  if (Object.hasOwn(IRREGULAR_FORMS, result)) {
    return IRREGULAR_FORMS[result];
  }
  if (result.length <= 2) {
    return result;
  }

  result = step1a(result);
  result = step1b(result);
  result = step1c(result);
  result = step2(result);
  result = step3(result);
  result = step4(result);
  result = step5a(result);
  result = step5b(result);
  return result;
}

module.exports = { stem };
