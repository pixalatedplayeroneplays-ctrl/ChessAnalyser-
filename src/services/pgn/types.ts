import type { MoveRecord } from '../../types/chess';

export type PgnResultToken = '1-0' | '0-1' | '1/2-1/2' | '*';

export type PgnErrorCode =
  | 'EMPTY_INPUT'
  | 'MULTIPLE_GAMES'
  | 'TRAILING_CONTENT'
  | 'NO_MOVES'
  | 'INVALID_FEN'
  | 'MISSING_SETUP'
  | 'FEN_NOT_APPLIED'
  | 'INVALID_PGN'
  | 'INCOMPLETE_IMPORT';

export type PgnWarningCode =
  | 'UNFINISHED_GAME'
  | 'VARIATIONS_IGNORED'
  | 'COMMENTS_OR_NAGS_IGNORED'
  | 'RESULT_MISMATCH';

export interface PgnParseError {
  code: PgnErrorCode;
  message: string;
}

export interface PgnWarning {
  code: PgnWarningCode;
  message: string;
}

export interface ParsedPgnMove extends MoveRecord {
  ply: number;
  color: 'w' | 'b';
  fenBefore: string;
  fenAfter: string;
}

export interface ParsedPgnGame {
  headers: Record<string, string>;
  /** Position chess.js actually started from (default position or the [FEN] tag). */
  startFen: string;
  moves: ParsedPgnMove[];
  /** Result token found in the movetext, or null if there was none. */
  resultToken: PgnResultToken | null;
  status: 'complete' | 'unfinished';
  warnings: PgnWarning[];
}

export type PgnParseResult =
  | { ok: true; game: ParsedPgnGame }
  | { ok: false; error: PgnParseError };

export interface ParsePgnOptions {
  /** Default false (permissive chess.js parser). */
  strict?: boolean;
}
