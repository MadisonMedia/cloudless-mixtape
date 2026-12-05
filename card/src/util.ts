export const fmtTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  seconds = Math.floor(seconds);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};

export const DAY = 86400;
const WEEK = 7 * DAY;

/** The age factor of Rotation, the same formula as in the integration: 2^(-k*S). */
export function ageFactor(ageSeconds: number, settings: { steepness: number; peak_days: number; curvature: number }): number {
  const k = settings.steepness;
  if (k === 0) return 1;
  const peak = Math.max(settings.peak_days * DAY, WEEK);
  const distance = Math.abs(Math.log2(Math.max(ageSeconds, WEEK) / peak));
  const c = settings.curvature;
  let stretched = distance;
  if (Math.abs(c) >= 1e-9) {
    const growth = 1.25 ** c;
    stretched = (growth ** distance - 1) / Math.log(growth);
  }
  return 2 ** Math.max(-1000, Math.min(1000, -k * stretched));
}

/** An age in words: "3 weeks", "2 years". */
export function ageWords(days: number, language: string): string {
  const de = language.toLowerCase().startsWith("de");
  const unit = (n: number, one: string, many: string) => `${n.toLocaleString(language)} ${n === 1 ? one : many}`;
  if (days < 14) return unit(Math.max(1, Math.round(days)), de ? "Tag" : "day", de ? "Tage" : "days");
  if (days < 60) return unit(Math.round(days / 7), de ? "Woche" : "week", de ? "Wochen" : "weeks");
  if (days < 548) return unit(Math.round(days / 30.44), de ? "Monat" : "month", de ? "Monate" : "months");
  return unit(Math.round(days / 365.25), de ? "Jahr" : "year", de ? "Jahre" : "years");
}

export const clamp = (value: number, low: number, high: number): number => Math.max(low, Math.min(high, value));

export function lsGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function lsSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* private mode: the choice just is not remembered */
  }
}

/** A lively colour of a cover, bright enough to stand on a dark ground. Null if the picture has none. */
export async function accentOf(url: string): Promise<string | null> {
  try {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    image.src = url;
    await image.decode();
    const size = 24;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0, size, size);
    const { data } = context.getImageData(0, 0, size, size);
    const buckets = Array.from({ length: 12 }, () => ({ weight: 0, h: 0, s: 0 }));
    for (let i = 0; i < data.length; i += 4) {
      const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
      const weight = s * Math.max(0, 1 - Math.abs(l - 0.5) * 1.8);
      if (weight < 0.08) continue;
      const bucket = buckets[Math.min(11, Math.floor(h * 12))];
      bucket.weight += weight;
      bucket.h += h * weight;
      bucket.s += s * weight;
    }
    const best = buckets.reduce((a, b) => (b.weight > a.weight ? b : a));
    if (best.weight < 4) return null;
    const hue = Math.round((best.h / best.weight) * 360);
    const saturation = Math.round(clamp(best.s / best.weight, 0.45, 0.85) * 100);
    return `hsl(${hue} ${saturation}% 64%)`;
  } catch {
    return null;
  }
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}
