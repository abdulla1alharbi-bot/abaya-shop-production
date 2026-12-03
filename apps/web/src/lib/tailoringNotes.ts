/**
 * The POS writes a "standard size" line of its own into the customer's
 * measurement notes. It is not a seller's note, and it must never travel back
 * into the next piece's notes: it used to, and grew by one line per piece.
 */
const AUTO_OPEN = "[مقاس قياسي:";
const LEGACY_PREFIX = "مقاس قياسي:";
const SEP = " — ";

export function autoSizeLine(size: string, label: string): string {
  return `${AUTO_OPEN} ${size}${SEP}${label}]`;
}

/**
 * One old-style chunk: "مقاس قياسي: 56 — Walter / ولف" or
 * "مقاس قياسي: 56 — Model / موديل — 721 — 721 — <seller's note>".
 * Drops only what is certainly automatic; anything doubtful is kept.
 */
function cleanLegacyChunk(chunk: string): string {
  if (!chunk.startsWith(LEGACY_PREFIX)) return chunk;
  const parts = chunk.split("—").map((p) => p.trim());
  const rest = parts.slice(2);
  if (rest.length === 0) return "";
  if (rest.length >= 2 && rest[0] === rest[1]) return rest.slice(2).join(SEP);
  return chunk;
}

/** The seller's own notes, without the automatic lines and without repeats. */
export function sellerNotes(raw?: string | null): string {
  if (!raw) return "";
  const out: string[] = [];
  for (const line of raw.split("\n")) {
    if (line.trim().startsWith(AUTO_OPEN)) continue;
    // Lines the app did not write itself pass through untouched.
    const chunks = line.split(new RegExp(`(?=${LEGACY_PREFIX})`));
    for (const c of chunks) {
      const trimmed = chunks.length > 1 ? c.replace(/\s*—\s*$/, "").trim() : c.trim();
      const text = cleanLegacyChunk(trimmed);
      if (text && !out.includes(text)) out.push(text);
    }
  }
  return out.join("\n");
}
