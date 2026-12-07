import type { PgnResultToken } from './types';

const TAG_LINE = /^(?:\[\s*[A-Za-z0-9_]+\s+"(?:[^"\\]|\\.)*"\s*\]\s*)+$/;
const TAG_PAIR = /\[\s*([A-Za-z0-9_]+)\s+"((?:[^"\\]|\\.)*)"\s*\]/g;

/** "1", "1.", "1...", "..." : move numbering, never a move. */
const NUMBERING_TOKEN = /^(?:\d+\.*|\.+)$/;
/** Standalone glyphs such as "!", "??", "?!". */
const GLYPH_TOKEN = /^[!?]+$/;
/** Redundant en-passant marker: "e.p.", "ep". */
const EN_PASSANT_TOKEN = /^e\.?p\.?$/i;

export function isResultToken(token: string): token is PgnResultToken {
  return token === '1-0' || token === '0-1' || token === '1/2-1/2' || token === '*';
}

export interface PgnScan {
  tagLines: string[];
  headers: Record<string, string>;
  /** Movetext tokens with comments, variations, NAGs and glyph marks removed. */
  movetextTokens: string[];
  moveTokenCount: number;
  resultToken: PgnResultToken | null;
  /** Number of top-level variations that were removed. */
  variationCount: number;
  /** Comments removed ({ }, ; and % lines), outside variations. */
  commentCount: number;
  /** NAGs ($n) and annotation marks (! ? !! ?? !? ?!) removed. */
  nagCount: number;
  /** A tag block appeared after movetext had started. */
  hasSecondGame: boolean;
  /** Non-empty content followed the result token. */
  trailingContent: boolean;
  unterminated: 'comment' | 'variation' | null;
}

export function scanPgn(text: string): PgnScan {
  const lines = text.split(/\r\n|\n|\r/);
  const tagLines: string[] = [];
  const headerMap = new Map<string, string>();
  const kept: string[] = [];
  let inBrace = false;
  let depth = 0;
  let variationCount = 0;
  let commentCount = 0;
  let nagCount = 0;
  let movetextStarted = false;
  let hasSecondGame = false;

  for (const line of lines) {
    if (!inBrace && depth === 0) {
      const trimmed = line.trim();
      if (TAG_LINE.test(trimmed)) {
        if (movetextStarted) {
          hasSecondGame = true;
        } else {
          tagLines.push(trimmed);
          for (const match of trimmed.matchAll(TAG_PAIR)) {
            headerMap.set(match[1], match[2].replace(/\\(["\\])/g, '$1'));
          }
        }
        continue;
      }
      if (trimmed.startsWith('%')) {
        commentCount += 1;
        continue;
      }
    }

    let out = '';
    for (const ch of line) {
      if (inBrace) {
        if (ch === '}') inBrace = false;
        continue;
      }
      if (ch === '{') {
        if (depth === 0) commentCount += 1;
        inBrace = true;
        out += ' ';
        continue;
      }
      if (ch === ';') {
        if (depth === 0) commentCount += 1;
        break;
      }
      if (ch === '(') {
        if (depth === 0) variationCount += 1;
        depth += 1;
        out += ' ';
        continue;
      }
      if (ch === ')' && depth > 0) {
        depth -= 1;
        out += ' ';
        continue;
      }
      if (depth > 0) continue;
      out += ch; // a stray ')' is kept so chess.js rejects it
    }
    if (out.trim() !== '') movetextStarted = true;
    kept.push(out);
  }

  const movetext = kept
    .join('\n')
    .replace(/\$\d+/g, () => {
      nagCount += 1;
      return ' ';
    })
    .replace(/([A-Za-z0-9=+#-])[!?]+(?=\s|$)/g, (_match, previous: string) => {
      nagCount += 1;
      return previous;
    });

  const movetextTokens: string[] = [];
  for (const token of movetext.split(/\s+/)) {
    if (token === '') continue;
    if (GLYPH_TOKEN.test(token)) {
      nagCount += 1;
      continue;
    }
    if (EN_PASSANT_TOKEN.test(token)) continue; // redundant notation, carries no information
    movetextTokens.push(token);
  }

  let resultToken: PgnResultToken | null = null;
  let moveTokenCount = 0;
  let trailingContent = false;
  for (const token of movetextTokens) {
    if (resultToken !== null) {
      trailingContent = true;
      break;
    }
    if (isResultToken(token)) {
      resultToken = token;
      continue;
    }
    if (NUMBERING_TOKEN.test(token)) continue;
    // "12.Nf3" / "12...Nf6": count the move after the number prefix.
    if (token.replace(/^\d+\.+/, '') !== '') moveTokenCount += 1;
  }

  return {
    tagLines,
    headers: Object.fromEntries(headerMap),
    movetextTokens,
    moveTokenCount,
    resultToken,
    variationCount,
    commentCount,
    nagCount,
    hasSecondGame,
    trailingContent,
    unterminated: inBrace ? 'comment' : depth > 0 ? 'variation' : null,
  };
}
