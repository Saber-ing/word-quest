"""Generate three difficulty pools from the original Wordle answer list.

Difficulty is relative to this project: English frequency is the main signal,
with small spelling penalties for rare letters, repeated letters, and words
without a conventional vowel. The output is deterministic and is validated
before it is written.
"""

import json
from pathlib import Path

from wordfreq import zipf_frequency

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "targetWords.json"
OUTPUT = ROOT / "wordLevels.json"
RARE_LETTERS = frozenset("qjxz")


def difficulty_score(word: str) -> float:
    """Return a larger score for an easier, more familiar word."""
    frequency = zipf_frequency(word, "en")
    rare_letter_penalty = sum(letter in RARE_LETTERS for letter in word) * 0.18
    repeated_letter_penalty = (len(word) - len(set(word))) * 0.12
    no_regular_vowel_penalty = 0.20 if not set(word) & set("aeiou") else 0
    return frequency - rare_letter_penalty - repeated_letter_penalty - no_regular_vowel_penalty


def main() -> None:
    words = json.loads(SOURCE.read_text(encoding="utf-8"))

    if not isinstance(words, list):
        raise TypeError("targetWords.json must contain a JSON array")
    if len(words) != len(set(words)):
        raise ValueError("targetWords.json contains duplicate answers")
    if any(not isinstance(word, str) or len(word) != 5 or not word.isalpha() or word.lower() != word for word in words):
        raise ValueError("Every answer must be a lowercase five-letter word")

    ranked = sorted(words, key=lambda word: (-difficulty_score(word), word))
    first_cut = len(ranked) // 3
    second_cut = first_cut * 2
    levels = {
        "easy": ranked[:first_cut],
        "medium": ranked[first_cut:second_cut],
        "hard": ranked[second_cut:],
    }

    flattened = levels["easy"] + levels["medium"] + levels["hard"]
    if len(flattened) != len(words) or set(flattened) != set(words):
        raise RuntimeError("Generated pools do not preserve the original answer set")


    output = json.dumps(levels, ensure_ascii=False, indent=2) + "\n"
    OUTPUT.write_text(output, encoding="utf-8")

    print(f"Generated {OUTPUT.name}")
    for name, pool in levels.items():
        scores = [difficulty_score(word) for word in pool]
        print(
            f"{name:>6}: {len(pool):4d} words | "
            f"score {min(scores):.2f}..{max(scores):.2f} | "
            f"sample: {', '.join(pool[:8])}"
        )


if __name__ == "__main__":
    main()
