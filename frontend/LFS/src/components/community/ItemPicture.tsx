import { useState, type ReactNode } from "react";
import type { LostItem } from "../../api/communityApi";

/* Drawn in the same outlined style as handoff.svg, on a 120 × 90 canvas. */
const INK = "#343a3d";
const CORAL = "#e98f78";
const TEAL = "#668b89";
const MINT = "#8fb3ad";
const GOLD = "#e5b75e";
const SAND = "#f3b46f";
const CREAM = "#fff4e9";

const drawings: Record<string, ReactNode> = {
  keys: (
    <>
      <circle cx="46" cy="30" r="13" fill="none" stroke={INK} strokeWidth="13" />
      <circle cx="46" cy="30" r="13" fill="none" stroke={GOLD} strokeWidth="6" />
      <path d="M42 45L30 74M34 64l-9-4M31 72l-8-3" stroke={INK} strokeWidth="12" />
      <path d="M42 45L30 74M34 64l-9-4M31 72l-8-3" stroke={GOLD} strokeWidth="5" />
      <g transform="rotate(-24 66 54)">
        <rect x="54" y="34" width="28" height="46" rx="11" fill={SAND} />
        <circle cx="68" cy="45" r="3.5" fill={CREAM} strokeWidth="2.5" />
        <path d="M62 58h12M62 66h8" stroke="#b86f30" strokeWidth="3" />
      </g>
    </>
  ),
  wallet: (
    <>
      <path d="M30 28L78 16Q84 15 85 21L87 30" fill={MINT} />
      <rect x="22" y="28" width="74" height="48" rx="9" fill="#c8705b" />
      <path d="M30 38H86" stroke={CORAL} strokeWidth="3" />
      <rect x="74" y="44" width="28" height="18" rx="9" fill={SAND} />
      <circle cx="84" cy="53" r="2.5" fill={INK} stroke="none" />
    </>
  ),
  phone: (
    <>
      <rect x="40" y="9" width="40" height="72" rx="9" fill={INK} />
      <rect x="46" y="16" width="28" height="56" rx="4" fill={MINT} stroke="none" />
      <path d="M46 58L56 46L64 54L74 42V68Q74 72 70 72H50Q46 72 46 68Z" fill={TEAL} stroke="none" />
      <circle cx="65" cy="28" r="4.5" fill={GOLD} stroke="none" />
    </>
  ),
  bag: (
    <>
      <path d="M46 22V17Q46 8 60 8T74 17V22" fill="none" />
      <path d="M32 42Q32 20 60 20T88 42V72Q88 80 80 80H40Q32 80 32 72Z" fill={TEAL} />
      <path d="M42 54H78V80H42Z" fill={MINT} />
      <path d="M42 62H78M60 62V68" />
      <path d="M46 38H74" stroke={CREAM} strokeWidth="4" />
    </>
  ),
  umbrella: (
    <>
      <path d="M60 44V70Q60 79 51 79T43 71" fill="none" stroke={INK} strokeWidth="6" />
      <path d="M22 46Q26 14 60 14T98 46Q88 38 79 46Q70 38 60 46Q50 38 41 46Q32 38 22 46Z" fill={CORAL} />
      <path d="M41 46Q44 24 60 14Q76 24 79 46M60 14V8" fill="none" strokeWidth="3" />
    </>
  ),
  glasses: (
    <>
      <path d="M22 44L30 26M98 44L90 26" fill="none" />
      <circle cx="38" cy="52" r="17" fill="#e0eaeb" />
      <circle cx="82" cy="52" r="17" fill="#e0eaeb" />
      <path d="M55 49Q60 43 65 49" fill="none" />
      <path d="M29 50Q31 43 38 42M73 50Q75 43 82 42" fill="none" stroke="#fff" strokeWidth="3.5" />
    </>
  ),
  headphones: (
    <>
      <path d="M30 56V46Q30 16 60 16T90 46V56" fill="none" stroke={INK} strokeWidth="13" />
      <path d="M30 56V46Q30 16 60 16T90 46V56" fill="none" stroke={TEAL} strokeWidth="6" />
      <rect x="20" y="48" width="20" height="30" rx="9" fill={CORAL} />
      <rect x="80" y="48" width="20" height="30" rx="9" fill={CORAL} />
    </>
  ),
  laptop: (
    <>
      <rect x="30" y="16" width="60" height="44" rx="6" fill={INK} />
      <rect x="36" y="22" width="48" height="32" rx="2" fill={MINT} stroke="none" />
      <path d="M43 32H64M43 40H56" stroke={CREAM} strokeWidth="3.5" />
      <path d="M20 62H100L96 72Q95 75 91 75H29Q25 75 24 72Z" fill={CREAM} />
    </>
  ),
  watch: (
    <>
      <path d="M48 26L51 8H69L72 26ZM48 62L51 82H69L72 62Z" fill={CORAL} />
      <circle cx="60" cy="45" r="24" fill={GOLD} />
      <circle cx="60" cy="45" r="16" fill={CREAM} strokeWidth="3" />
      <path d="M60 36V45L66 49" fill="none" strokeWidth="3.5" />
    </>
  ),
  bottle: (
    <>
      <rect x="51" y="8" width="18" height="12" rx="4" fill={SAND} />
      <path d="M50 20H70Q80 26 80 38V73Q80 81 72 81H48Q40 81 40 73V38Q40 26 50 20Z" fill={TEAL} />
      <rect x="40" y="44" width="40" height="18" fill={MINT} />
      <path d="M49 32V38" stroke={CREAM} strokeWidth="4" />
    </>
  ),
  card: (
    <>
      <path d="M52 22L42 6M68 22L78 6" stroke={CORAL} strokeWidth="6" />
      <rect x="24" y="22" width="72" height="50" rx="8" fill={CREAM} />
      <rect x="52" y="17" width="16" height="10" rx="4" fill={GOLD} strokeWidth="3" />
      <circle cx="42" cy="44" r="7" fill={SAND} strokeWidth="3" />
      <path d="M31 63Q42 50 53 63" fill={TEAL} strokeWidth="3" />
      <path d="M62 42H86M62 52H78" stroke={MINT} strokeWidth="4.5" />
    </>
  ),
  tag: (
    <>
      <path d="M36 26Q22 10 48 10" fill="none" />
      <path d="M32 34L44 20H90Q97 20 97 27V65Q97 72 90 72H44L32 58Q27 46 32 34Z" fill={SAND} />
      <circle cx="44" cy="46" r="5" fill={CREAM} strokeWidth="3" />
      <path d="M60 40H84M60 52H76" stroke="#b86f30" strokeWidth="4" />
    </>
  ),
};

const keywords: [string, RegExp][] = [
  ["card", /\b(id|id card|card|licen[cs]e|passport|badge)\b/],
  ["headphones", /\b(headphones?|earphones?|earbuds?|airpods?|headset)\b/],
  ["laptop", /\b(laptop|notebook|macbook|tablet|ipad|computer)\b/],
  ["phone", /\b(phone|iphone|mobile|smartphone)\b/],
  ["keys", /\b(keys?|keyring|keychain)\b/],
  ["wallet", /\b(wallet|purse)\b/],
  ["bag", /\b(bag|backpack|handbag|rucksack|suitcase|luggage)\b/],
  ["umbrella", /\b(umbrella)\b/],
  ["glasses", /\b(glasses|sunglasses|spectacles)\b/],
  ["watch", /\b(watch|smartwatch)\b/],
  ["bottle", /\b(bottle|flask|tumbler)\b/],
];

/** The earliest word in the name wins: "Keys in a blue bag" shows keys. */
function drawingFor(name: string): string {
  let best = "tag";
  let position = Infinity;
  for (const [key, pattern] of keywords) {
    const at = name.toLowerCase().search(pattern);
    if (at >= 0 && at < position) [best, position] = [key, at];
  }
  return best;
}

const tints: Record<string, string> = {
  keys: "sage", wallet: "sage", phone: "peach", bag: "peach", umbrella: "sage", glasses: "sand",
  headphones: "sand", laptop: "peach", watch: "sage", bottle: "sand", card: "sage", tag: "peach",
};

/** The item's photo when there is one, otherwise a drawing that fits its name. */
export function ItemPicture({ item, className = "" }: { item: LostItem; className?: string }) {
  const [broken, setBroken] = useState(false);
  if (item.imageUrl && !broken) {
    return (
      <span className={`lf-cm-pic lf-cm-pic--photo ${className}`}>
        <img src={item.imageUrl} alt="" loading="lazy" onError={() => setBroken(true)} />
      </span>
    );
  }
  const key = drawingFor(item.name);
  return (
    <span className={`lf-cm-pic lf-cm-pic--${tints[key]} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 90" fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" focusable="false">
        {drawings[key]}
      </svg>
    </span>
  );
}
