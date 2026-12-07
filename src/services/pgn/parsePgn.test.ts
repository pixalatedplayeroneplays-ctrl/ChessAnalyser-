import { describe, expect, it } from 'vitest';
import { parsePgn } from './parsePgn';
import type { ParsedPgnGame, ParsePgnOptions, PgnErrorCode } from './types';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

function parseOk(pgn: string, options?: ParsePgnOptions): ParsedPgnGame {
  const result = parsePgn(pgn, options);
  if (!result.ok) {
    throw new Error(`Expected success, got ${result.error.code}: ${result.error.message}`);
  }
  return result.game;
}

function parseErr(pgn: string, options?: ParsePgnOptions): PgnErrorCode {
  const result = parsePgn(pgn, options);
  if (result.ok) throw new Error('Expected an error but parsing succeeded.');
  return result.error.code;
}

function position(fen: string): string {
  return fen.split(' ').slice(0, 2).join(' ');
}

const ANDERSSEN = [
  '[Event "Casual Game"]',
  '[Site "Berlin GER"]',
  '[Date "1852.??.??"]',
  '[Round "?"]',
  '[Result "1-0"]',
  '[White "Adolf Anderssen"]',
  '[Black "Jean Dufresne"]',
  '',
  '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O',
  'd3 8.Qb3 Qf6 9.e5 Qg6 10.Re1 Nge7 11.Ba3 b5 12.Qxb5 Rb8 13.Qa4',
  'Bb6 14.Nbd2 Bb7 15.Ne4 Qf5 16.Bxd3 Qh5 17.Nf6+ gxf6 18.exf6',
  'Rg8 19.Rad1 Qxf3 20.Rxe7+ Nxe7 21.Qxd7+ Kxd7 22.Bf5+ Ke8',
  '23.Bd7+ Kf8 24.Bxe7# 1-0',
];

describe('valid single games', () => {
  it('parses a complete game with headers', () => {
    const game = parseOk(ANDERSSEN.join('\n'));
    expect(game.headers.White).toBe('Adolf Anderssen');
    expect(game.moves).toHaveLength(47);
    expect(game.startFen).toBe(START_FEN);
    expect(game.moves[0]).toMatchObject({ ply: 1, color: 'w', san: 'e4', from: 'e2', to: 'e4' });
    expect(game.moves[0].fenBefore).toBe(START_FEN);
    expect(position(game.moves[0].fenAfter)).toBe('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b');
    expect(game.moves[46]).toMatchObject({ ply: 47, color: 'w', san: 'Bxe7#' });
    expect(game.resultToken).toBe('1-0');
    expect(game.status).toBe('complete');
    expect(game.warnings).toEqual([]);
  });

  it('parses movetext without headers and with CRLF line endings', () => {
    const game = parseOk('1. e4 e5\r\n2. Nf3 Nc6\r\n*');
    expect(game.moves.map((m) => m.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(Object.keys(game.headers)).toHaveLength(0);
  });

  it('records the promotion piece', () => {
    const game = parseOk('[SetUp "1"]\n[FEN "8/P6k/8/8/8/8/8/K7 w - - 0 1"]\n\n1. a8=Q *');
    expect(game.moves[0]).toMatchObject({ san: 'a8=Q', from: 'a7', to: 'a8', promotion: 'q' });
  });
});

describe('comments, NAGs and annotation notation', () => {
  it('imports the moves and warns with counts when comments and NAGs are discarded', () => {
    const game = parseOk('1. e4 {king pawn} e5 $1 2. Nf3! Nc6?! ; rest of line\n3. Bb5 *');
    expect(game.moves.map((m) => m.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']);
    const warning = game.warnings.find((w) => w.code === 'COMMENTS_OR_NAGS_IGNORED');
    expect(warning?.message).toContain('2 comment(s)');
    expect(warning?.message).toContain('3 NAG');
  });

  it('does not count standalone glyphs as moves', () => {
    const game = parseOk('1. e4 ! e5 ?? 2. Nf3 Nc6 *');
    expect(game.moves.map((m) => m.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(game.warnings.map((w) => w.code)).toContain('COMMENTS_OR_NAGS_IGNORED');
  });

  it('does not count an e.p. marker as a move', () => {
    const game = parseOk('1. e4 a6 2. e5 d5 3. exd6 e.p. *');
    expect(game.moves.map((m) => m.san)).toEqual(['e4', 'a6', 'e5', 'd5', 'exd6']);
  });

  it('gives no comment warning for a clean game', () => {
    const game = parseOk('1. e4 e5 *');
    expect(game.warnings.map((w) => w.code)).not.toContain('COMMENTS_OR_NAGS_IGNORED');
  });
});

describe('results and unfinished games', () => {
  it('treats a decisive result token as complete', () => {
    const game = parseOk('1. f3 e5 2. g4 Qh4# 0-1');
    expect(game.resultToken).toBe('0-1');
    expect(game.status).toBe('complete');
  });

  it('treats a drawn result token as complete', () => {
    const game = parseOk('1. e4 e5 1/2-1/2');
    expect(game.resultToken).toBe('1/2-1/2');
    expect(game.status).toBe('complete');
  });

  it('marks "*" as unfinished with a warning', () => {
    const game = parseOk('1. e4 e5 2. Nf3 *');
    expect(game.status).toBe('unfinished');
    expect(game.warnings.map((w) => w.code)).toContain('UNFINISHED_GAME');
  });

  it('marks a game with no result token as unfinished (verifies chess.js accepts it)', () => {
    const game = parseOk('1. e4 e5');
    expect(game.resultToken).toBeNull();
    expect(game.status).toBe('unfinished');
  });

  it('warns when the [Result] tag disagrees with the movetext', () => {
    const game = parseOk('[Result "1-0"]\n\n1. f3 e5 2. g4 Qh4# 0-1');
    expect(game.warnings.map((w) => w.code)).toContain('RESULT_MISMATCH');
  });
});

describe('custom FEN (verifies chess.js SetUp/FEN behaviour)', () => {
  it('starts from a Black-to-move position', () => {
    const game = parseOk(
      [
        '[SetUp "1"]',
        '[FEN "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1"]',
        '',
        '1... e5 2. Nf3 *',
      ].join('\n'),
    );
    expect(position(game.startFen)).toBe('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b');
    expect(game.moves[0]).toMatchObject({ ply: 1, color: 'b', san: 'e5' });
    expect(game.moves[1]).toMatchObject({ ply: 2, color: 'w', san: 'Nf3' });
  });

  it('preserves partial castling rights and accepts an en-passant square', () => {
    const game = parseOk(
      [
        '[SetUp "1"]',
        '[FEN "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b Kq e3 0 1"]',
        '',
        '1... e5 *',
      ].join('\n'),
    );
    expect(game.startFen.split(' ')[2]).toBe('Kq');
    expect(game.moves[0]).toMatchObject({ color: 'b', san: 'e5' });
  });

  it('starts from a custom White-to-move endgame', () => {
    const game = parseOk('[SetUp "1"]\n[FEN "8/8/8/4k3/8/4K3/4P3/8 w - - 0 1"]\n\n1. Kd3 *');
    expect(position(game.startFen)).toBe('8/8/8/4k3/8/4K3/4P3/8 w');
    expect(game.moves[0]).toMatchObject({ color: 'w', san: 'Kd3' });
  });

  it('rejects an invalid FEN', () => {
    expect(parseErr('[SetUp "1"]\n[FEN "not a fen"]\n\n1. e4 *')).toBe('INVALID_FEN');
  });

  it('rejects SetUp 1 without a FEN tag', () => {
    expect(parseErr('[SetUp "1"]\n\n1. e4 *')).toBe('INVALID_FEN');
  });

  it('rejects a FEN tag without SetUp', () => {
    expect(parseErr('[FEN "8/8/8/4k3/8/4K3/4P3/8 w - - 0 1"]\n\n1. Kd3 *')).toBe('MISSING_SETUP');
  });

  it('rejects a FEN tag with SetUp 0', () => {
    expect(
      parseErr('[SetUp "0"]\n[FEN "8/8/8/4k3/8/4K3/4P3/8 w - - 0 1"]\n\n1. Kd3 *'),
    ).toBe('MISSING_SETUP');
  });
});

describe('invalid PGN', () => {
  it('rejects empty and whitespace-only input', () => {
    expect(parseErr('')).toBe('EMPTY_INPUT');
    expect(parseErr(' \n\t ')).toBe('EMPTY_INPUT');
  });

  it('rejects headers without moves', () => {
    expect(parseErr('[White "A"]\n\n*')).toBe('NO_MOVES');
  });

  it('rejects an illegal first move', () => {
    expect(parseErr('1. e5 *')).toBe('INVALID_PGN');
  });

  it('rejects an illegal later move', () => {
    expect(parseErr('1. e4 e5 2. Ke3 *')).toBe('INVALID_PGN');
  });

  it('rejects non-PGN text', () => {
    expect(parsePgn('hello world').ok).toBe(false);
  });

  it('rejects unterminated comments and variations', () => {
    expect(parseErr('1. e4 {oops e5')).toBe('INVALID_PGN');
    expect(parseErr('1. e4 e5 (1... c5 2. Nf3')).toBe('INVALID_PGN');
  });

  it('honours strict mode (verifies permissive default)', () => {
    expect(parseOk('1. e2e4 e7e5 *').moves[0].san).toBe('e4');
    expect(parseErr('1. e2e4 e7e5 *', { strict: true })).toBe('INVALID_PGN');
  });

  it('never throws on junk input', () => {
    const junk = ['{', '(', ')', '}', '[[[', '[Event "', '%escape', '\u0000', '1.', '$$$', '!!', 'x'.repeat(10000)];
    for (const text of junk) {
      expect(() => parsePgn(text)).not.toThrow();
      expect(typeof parsePgn(text).ok).toBe('boolean');
    }
  });
});

describe('multiple games and trailing content', () => {
  it('rejects two games with tag blocks', () => {
    const pgn = '[Event "A"]\n\n1. e4 e5 *\n\n[Event "B"]\n\n1. d4 d5 *';
    expect(parseErr(pgn)).toBe('MULTIPLE_GAMES');
  });

  it('rejects two games without headers', () => {
    expect(parseErr('1. e4 e5 1-0\n\n1. d4 d5 0-1')).toBe('TRAILING_CONTENT');
  });

  it('rejects content after the result', () => {
    expect(parseErr('1. e4 e5 * foo')).toBe('TRAILING_CONTENT');
  });
});

describe('unsupported variations', () => {
  it('imports the main line and reports the removed variation', () => {
    const game = parseOk('1. e4 e5 (1... c5 2. Nf3) 2. Nf3 Nc6 *');
    expect(game.moves.map((m) => m.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    const warning = game.warnings.find((w) => w.code === 'VARIATIONS_IGNORED');
    expect(warning?.message).toContain('1 variation');
  });

  it('counts only top-level variations when nested', () => {
    const game = parseOk('1. e4 e5 (1... c5 (1... e6 2. d4) 2. Nf3) 2. Nf3 Nc6 *');
    expect(game.moves).toHaveLength(4);
    expect(game.warnings.find((w) => w.code === 'VARIATIONS_IGNORED')?.message).toContain('1 variation');
  });
});
