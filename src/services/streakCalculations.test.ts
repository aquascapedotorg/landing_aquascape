import { describe, it, expect } from 'vitest';
import {
  computeLeaderboard,
  filterPresentOn,
  isSkipDay,
  normalizeName,
  AttendanceRow,
  KuaciRow,
} from './streakCalculations';
import holidaysText from '../../public/holidays.txt?raw';

const A = (name: string, d: string, created?: string): AttendanceRow => ({
  name,
  entry_date: d,
  created_at: created,
});
const K = (name: string, d: string, n: number): KuaciRow => ({ name, entry_date: d, kuaci_count: n });
const NO_HOLIDAYS = new Set<string>();

describe('isSkipDay', () => {
  it('treats Saturday and Sunday as skip days', () => {
    // 2026-02-14 is a Saturday, 2026-02-15 is a Sunday
    expect(isSkipDay('2026-02-14', NO_HOLIDAYS)).toBe(true);
    expect(isSkipDay('2026-02-15', NO_HOLIDAYS)).toBe(true);
    // 2026-02-13 is a Friday (working day)
    expect(isSkipDay('2026-02-13', NO_HOLIDAYS)).toBe(false);
  });

  it('treats listed holidays as skip days', () => {
    const holidays = new Set(['2026-05-01']); // a Friday holiday
    expect(isSkipDay('2026-05-01', holidays)).toBe(true);
    expect(isSkipDay('2026-05-01', NO_HOLIDAYS)).toBe(false);
  });
});

describe('computeLeaderboard with weekend/holiday skip', () => {
  it('bridges a weekend: Friday then Monday = streak 2', () => {
    // 2026-02-13 Fri, 2026-02-16 Mon (14/15 are Sat/Sun)
    const att = [A('Budi', '2026-02-13'), A('Budi', '2026-02-16')];
    const [row] = computeLeaderboard(att, [], '2026-02-16', NO_HOLIDAYS);
    expect(row.currentStreak).toBe(2);
  });

  it('bridges a holiday in the middle without breaking', () => {
    // 2026-04-30 Thu, 2026-05-01 Fri (holiday), 2026-05-04 Mon (2/3 May = Sat/Sun)
    const holidays = new Set(['2026-05-01']);
    const att = [A('Budi', '2026-04-30'), A('Budi', '2026-05-04')];
    const [row] = computeLeaderboard(att, [], '2026-05-04', holidays);
    expect(row.currentStreak).toBe(2); // Thu + Mon, Fri holiday + weekend bridged
  });

  it('breaks the streak when a working day is missed', () => {
    // 2026-02-16 Mon present, 2026-02-17 Tue MISSING (working day), 2026-02-18 Wed present
    const att = [A('Budi', '2026-02-16'), A('Budi', '2026-02-18')];
    const [row] = computeLeaderboard(att, [], '2026-02-18', NO_HOLIDAYS);
    expect(row.currentStreak).toBe(1); // Tue missed -> reset
  });

  it('keeps streak alive when today is a weekend and last Friday was present', () => {
    // today 2026-02-14 (Sat), last present 2026-02-13 (Fri)
    const att = [A('Budi', '2026-02-12'), A('Budi', '2026-02-13')];
    const [row] = computeLeaderboard(att, [], '2026-02-14', NO_HOLIDAYS);
    expect(row.currentStreak).toBe(2); // Thu + Fri, today Sat skipped
  });

  it('sums kuaci only for attended working days in the streak', () => {
    const att = [A('Budi', '2026-02-13'), A('Budi', '2026-02-16')];
    const kuaci = [K('Budi', '2026-02-13', 4), K('Budi', '2026-02-16', 6), K('Budi', '2026-02-10', 99)];
    const [row] = computeLeaderboard(att, kuaci, '2026-02-16', NO_HOLIDAYS);
    expect(row.kuaciInStreak).toBe(10);
  });
});

describe('computeLeaderboard tie-break by firstSeen', () => {
  it('ranks equal streaks by earliest created_at, then name', () => {
    const att = [
      A('Budi', '2026-02-16', '2026-02-16T09:00:00Z'),
      A('Ali', '2026-02-16', '2026-02-16T08:00:00Z'), // joined earlier
      A('Cici', '2026-02-16'), // no created_at
    ];
    const board = computeLeaderboard(att, [], '2026-02-16', NO_HOLIDAYS);
    // Ali (earliest) first, then Budi, then Cici (no created_at sorts last)
    expect(board.map((r) => r.name)).toEqual(['Ali', 'Budi', 'Cici']);
    expect(board.map((r) => r.rank)).toEqual([1, 2, 3]);
  });

  it('is stable: same input yields the same order twice', () => {
    const att = [
      A('Budi', '2026-02-16', '2026-02-16T09:00:00Z'),
      A('Ali', '2026-02-16', '2026-02-16T08:00:00Z'),
    ];
    const first = computeLeaderboard(att, [], '2026-02-16', NO_HOLIDAYS).map((r) => r.name);
    const second = computeLeaderboard(att, [], '2026-02-16', NO_HOLIDAYS).map((r) => r.name);
    expect(first).toEqual(second);
  });

  it('exposes firstSeen on each entry', () => {
    const att = [A('Ali', '2026-02-16', '2026-02-16T08:00:00Z')];
    const [row] = computeLeaderboard(att, [], '2026-02-16', NO_HOLIDAYS);
    expect(row.firstSeen).toBe('2026-02-16T08:00:00Z');
  });
});

describe('normalizeName', () => {
  it('trims ends and squashes internal whitespace, preserving case', () => {
    expect(normalizeName('Piki Rahmadi ')).toBe('Piki Rahmadi');
    expect(normalizeName('  Piki Rahmadi')).toBe('Piki Rahmadi');
    expect(normalizeName('Piki  Rahmadi')).toBe('Piki Rahmadi');
    expect(normalizeName('piki rahmadi')).toBe('piki rahmadi'); // case preserved
  });
});

describe('computeLeaderboard whitespace-variant merging', () => {
  it('merges attendance from whitespace-variant names into one participant', () => {
    // Same person wrote a trailing space on the 2nd day (02-13 Fri, 02-16 Mon bridge weekend)
    const att = [A('Piki Rahmadi', '2026-02-13'), A('Piki Rahmadi ', '2026-02-16')];
    const board = computeLeaderboard(att, [], '2026-02-16', NO_HOLIDAYS);
    expect(board).toHaveLength(1); // one entry, not two
    expect(board[0].name).toBe('Piki Rahmadi'); // normalized display
    expect(board[0].currentStreak).toBe(2); // streak joined across variants
  });

  it('sums kuaci across whitespace-variant names for the same date', () => {
    const att = [A('Budi', '2026-02-16'), A('Budi ', '2026-02-16')];
    const kuaci = [K('Budi', '2026-02-16', 3), K('Budi ', '2026-02-16', 4)];
    const [row] = computeLeaderboard(att, kuaci, '2026-02-16', NO_HOLIDAYS);
    expect(row.kuaciInStreak).toBe(7);
  });
});

describe('computeLeaderboard species', () => {
  it('uses the species from the latest-created_at attendance row', () => {
    const att = [
      { name: 'Budi', entry_date: '2026-02-16', created_at: '2026-02-16T08:00:00Z', species: 'shark' },
      { name: 'Budi', entry_date: '2026-02-17', created_at: '2026-02-17T08:00:00Z', species: 'whale' },
    ];
    const [row] = computeLeaderboard(att, [], '2026-02-17', new Set());
    expect(row.species).toBe('whale'); // latest created_at wins
  });

  it('defaults species to neonTetra when missing or unknown', () => {
    const att = [
      { name: 'Ali', entry_date: '2026-02-16', created_at: '2026-02-16T08:00:00Z' },
      { name: 'Cici', entry_date: '2026-02-16', created_at: '2026-02-16T08:00:00Z', species: '' },
      { name: 'Dedi', entry_date: '2026-02-16', created_at: '2026-02-16T08:00:00Z', species: 'zzz-unknown' },
    ];
    const board = computeLeaderboard(att, [], '2026-02-16', new Set());
    const byName = Object.fromEntries(board.map((r) => [r.name, r.species]));
    expect(byName['Ali']).toBe('neonTetra');
    expect(byName['Cici']).toBe('neonTetra');
    expect(byName['Dedi']).toBe('neonTetra');
  });

  it('maps Indonesian alias species via normalizeFishSpecies', () => {
    const att = [{ name: 'Eka', entry_date: '2026-02-16', created_at: '2026-02-16T08:00:00Z', species: 'hiu' }];
    const [row] = computeLeaderboard(att, [], '2026-02-16', new Set());
    expect(row.species).toBe('shark');
  });
});

describe('computeLeaderboard: today not yet attended', () => {
  it('keeps the streak when today is a working day not attended yet', () => {
    // 2026-02-16 Mon, 2026-02-17 Tue present; today 2026-02-18 Wed, not checked in yet
    const att = [A('Budi', '2026-02-16'), A('Budi', '2026-02-17')];
    const [row] = computeLeaderboard(att, [], '2026-02-18', NO_HOLIDAYS);
    expect(row.currentStreak).toBe(2);
  });

  it('counts today once it is attended', () => {
    const att = [A('Budi', '2026-02-16'), A('Budi', '2026-02-17'), A('Budi', '2026-02-18')];
    const [row] = computeLeaderboard(att, [], '2026-02-18', NO_HOLIDAYS);
    expect(row.currentStreak).toBe(3);
  });

  it('still breaks when the previous working day was missed', () => {
    // Mon present, Tue MISSED, today Wed not checked in yet -> streak broken
    const att = [A('Budi', '2026-02-16')];
    const [row] = computeLeaderboard(att, [], '2026-02-18', NO_HOLIDAYS);
    expect(row.currentStreak).toBe(0);
  });

  it('bridges a weekend before an unattended Monday', () => {
    // Fri 2026-02-13 present; today Mon 2026-02-16 not checked in yet
    const att = [A('Budi', '2026-02-12'), A('Budi', '2026-02-13')];
    const [row] = computeLeaderboard(att, [], '2026-02-16', NO_HOLIDAYS);
    expect(row.currentStreak).toBe(2);
  });

  it('sums kuaci over the kept streak days', () => {
    const att = [A('Budi', '2026-02-16'), A('Budi', '2026-02-17')];
    const kuaci = [K('Budi', '2026-02-16', 5), K('Budi', '2026-02-17', 7)];
    const [row] = computeLeaderboard(att, kuaci, '2026-02-18', NO_HOLIDAYS);
    expect(row.kuaciInStreak).toBe(12);
  });
});

describe('public/holidays.txt', () => {
  const holidays = new Set(holidaysText.match(/\d{4}-\d{2}-\d{2}/g) ?? []);

  it('keeps the streak across the 1 January 2027 holiday', () => {
    // 2026-12-31 Thu, 2027-01-01 Fri (New Year), 2027-01-04 Mon (2/3 Jan = Sat/Sun)
    const att = [A('Budi', '2026-12-31'), A('Budi', '2027-01-04')];
    const [row] = computeLeaderboard(att, [], '2027-01-04', holidays);
    expect(row.currentStreak).toBe(2);
    expect(row.bestStreak).toBe(2);
  });

  it('keeps the streak across the 15-17 December 2026 attendance data outage', () => {
    // 2026-12-14 Mon, 15-17 Dec Tue-Thu (no reliable data), 2026-12-18 Fri
    const att = [A('Budi', '2026-12-14'), A('Budi', '2026-12-18')];
    const [row] = computeLeaderboard(att, [], '2026-12-18', holidays);
    expect(row.currentStreak).toBe(2);
  });
});

describe('filterPresentOn', () => {
  // 2026-02-16 Mon, 17 Tue, 18 Wed. Budi has the longest streak but is not in yet on Wed.
  const before = [
    A('Budi', '2026-02-16', '2026-02-16T01:00:00Z'),
    A('Budi', '2026-02-17', '2026-02-17T01:00:00Z'),
    A('Sari', '2026-02-17', '2026-02-17T02:00:00Z'),
    A('Sari', '2026-02-18', '2026-02-18T02:00:00Z'),
    A('Tono', '2026-02-18', '2026-02-18T03:00:00Z'),
  ];
  const today = '2026-02-18';

  it('hides people who have not checked in today and ranks the rest from 1', () => {
    const board = filterPresentOn(computeLeaderboard(before, [], today, NO_HOLIDAYS), today);
    expect(board.map((e) => [e.name, e.currentStreak, e.rank])).toEqual([
      ['Sari', 2, 1],
      ['Tono', 1, 2],
    ]);
  });

  it('puts a person back at the rank of their full streak once they check in', () => {
    const after = [...before, A('Budi', today, '2026-02-18T04:00:00Z')];
    const board = filterPresentOn(computeLeaderboard(after, [], today, NO_HOLIDAYS), today);
    expect(board.map((e) => [e.name, e.currentStreak, e.rank])).toEqual([
      ['Budi', 3, 1],
      ['Sari', 2, 2],
      ['Tono', 1, 3],
    ]);
  });

  it('does not change the full list, which the streak snapshot still needs', () => {
    const full = computeLeaderboard(before, [], today, NO_HOLIDAYS);
    filterPresentOn(full, today);
    expect(full.map((e) => [e.name, e.rank])).toEqual([
      ['Budi', 1],
      ['Sari', 2],
      ['Tono', 3],
    ]);
  });

  it('is empty when the date has moved on and nobody has checked in', () => {
    const full = computeLeaderboard(before, [], today, NO_HOLIDAYS);
    expect(filterPresentOn(full, '2026-02-19')).toEqual([]);
  });
});
