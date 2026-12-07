import { Chess, validateFen } from 'chess.js';
import { scanPgn } from './scanPgn';
import type {
  ParsedPgnMove,
  ParsePgnOptions,
  PgnErrorCode,
  PgnParseResult,
  PgnWarning,
} from './types';

function fail(code: PgnErrorCode, message: string): PgnParseResult {
  return { ok: false, error: { code, message } };
}

function findHeader(headers: Record<string, string>, name: string): string | undefined {
  const wanted = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === wanted) return headers[key];
  }
  return undefined;
}

function toPromotion(piece: string | undefined): 'q' | 'r' | 'b' | 'n' | undefined {
  return piece === 'q' || piece === 'r' || piece === 'b' || piece === 'n' ? piece : undefined;
}

/** Piece placement, side to move, castling rights, en-passant square (counters ignored). */
function positionFields(fen: string): string {
  return fen.trim().split(/\s+/).slice(0, 4).join(' ');
}

/**
 * Parses exactly one PGN game with chess.js. Never throws.
 * Multiple games, unterminated comments/variations, invalid FEN, illegal moves and
 * partial imports are errors. Variations, comments and NAGs are removed and reported
 * as warnings.
 */
export function parsePgn(input: string, options: ParsePgnOptions = {}): PgnParseResult {
  const text = input.replace(/^\uFEFF/, '');
  if (text.trim() === '') return fail('EMPTY_INPUT', 'No PGN text was provided.');

  const scan = scanPgn(text);
  if (scan.unterminated === 'comment') {
    return fail('INVALID_PGN', 'A { } comment is never closed.');
  }
  if (scan.unterminated === 'variation') {
    return fail('INVALID_PGN', 'A ( ) variation is never closed.');
  }
  if (scan.hasSecondGame) {
    return fail('MULTIPLE_GAMES', 'This PGN contains more than one game. Import one game at a time.');
  }
  if (scan.trailingContent) {
    return fail(
      'TRAILING_CONTENT',
      'Content follows the game result. If this contains several games, import one at a time.',
    );
  }
  if (scan.moveTokenCount === 0) return fail('NO_MOVES', 'The PGN contains no moves.');

  const fenHeader = findHeader(scan.headers, 'FEN')?.trim();
  const setUpHeader = findHeader(scan.headers, 'SetUp')?.trim();
  if (fenHeader !== undefined && setUpHeader !== '1') {
    return fail('MISSING_SETUP', 'A [FEN] tag requires [SetUp "1"]. The game was not imported.');
  }
  if (fenHeader === undefined && setUpHeader === '1') {
    return fail('INVALID_FEN', '[SetUp "1"] was given without a [FEN] tag.');
  }
  if (fenHeader !== undefined) {
    const validation = validateFen(fenHeader);
    if (!validation.ok) {
      return fail('INVALID_FEN', `The [FEN] tag is invalid. ${validation.error ?? ''}`.trim());
    }
  }

  // Expected start, normalised by chess.js itself so castling/en-passant are compared
  // exactly as chess.js reports them.
  let expectedStart: string;
  try {
    expectedStart = new Chess(fenHeader).fen();
  } catch (error) {
    return fail('INVALID_FEN', error instanceof Error ? error.message : String(error));
  }

  const body = scan.movetextTokens.join(' ');
  const pgnText = scan.tagLines.length > 0 ? `${scan.tagLines.join('\n')}\n\n${body}` : body;

  const chess = new Chess();
  try {
    chess.loadPgn(pgnText, { strict: options.strict === true });
  } catch (error) {
    return fail('INVALID_PGN', error instanceof Error ? error.message : String(error));
  }

  const history = chess.history({ verbose: true });
  if (history.length !== scan.moveTokenCount) {
    return fail(
      'INCOMPLETE_IMPORT',
      `chess.js loaded ${history.length} moves but the PGN text contains ${scan.moveTokenCount}. The import was rejected.`,
    );
  }
  const first = history[0];
  if (!first) return fail('NO_MOVES', 'No moves were loaded.');

  if (positionFields(first.before) !== positionFields(expectedStart)) {
    return fail(
      'FEN_NOT_APPLIED',
      'The starting position used by chess.js does not match the PGN (pieces, side to move, castling or en passant). The game cannot be shown correctly.',
    );
  }

  const moves: ParsedPgnMove[] = history.map((move, index) => {
    const promotion = toPromotion(move.promotion);
    return {
      ply: index + 1,
      color: move.color,
      san: move.san,
      from: move.from,
      to: move.to,
      ...(promotion ? { promotion } : {}),
      fenBefore: move.before,
      fenAfter: move.after,
    };
  });

  const warnings: PgnWarning[] = [];
  if (scan.variationCount > 0) {
    warnings.push({
      code: 'VARIATIONS_IGNORED',
      message: `${scan.variationCount} variation(s) are not supported and were left out. Only the main line was imported.`,
    });
  }
  if (scan.commentCount > 0 || scan.nagCount > 0) {
    warnings.push({
      code: 'COMMENTS_OR_NAGS_IGNORED',
      message: `${scan.commentCount} comment(s) and ${scan.nagCount} NAG/annotation mark(s) were not imported.`,
    });
  }

  const headerResult = findHeader(scan.headers, 'Result')?.trim();
  if (scan.resultToken !== null && headerResult && headerResult !== scan.resultToken) {
    warnings.push({
      code: 'RESULT_MISMATCH',
      message: `The [Result] tag (${headerResult}) differs from the movetext result (${scan.resultToken}).`,
    });
  }

  const endedOnBoard = chess.isCheckmate() || chess.isStalemate();
  const hasFinalResult = scan.resultToken !== null && scan.resultToken !== '*';
  const status = hasFinalResult || endedOnBoard ? 'complete' : 'unfinished';
  if (status === 'unfinished') {
    warnings.push({
      code: 'UNFINISHED_GAME',
      message: 'The game has no final result. It may be unfinished or incomplete.',
    });
  }

  return {
    ok: true,
    game: {
      headers: scan.headers,
      startFen: first.before,
      moves,
      resultToken: scan.resultToken,
      status,
      warnings,
    },
  };
}
