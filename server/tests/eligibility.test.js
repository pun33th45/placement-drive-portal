const checkEligibility = require('../src/utils/eligibility');

const NOW = new Date('2026-01-01T00:00:00.000Z');

function makeStudent(overrides = {}) {
  return {
    program: 'BTech',
    year: 3,
    branch: 'CSE',
    cgpa: 8,
    ...overrides,
  };
}

function makeDrive(overrides = {}) {
  return {
    eligibility: {
      programs: [],
      years: [],
      branches: [],
      minCgpa: 0,
    },
    deadline: new Date('2026-06-01T00:00:00.000Z'),
    ...overrides,
  };
}

describe('checkEligibility', () => {
  it('is eligible when every rule passes', () => {
    const result = checkEligibility(makeStudent(), makeDrive(), NOW);
    expect(result).toEqual({ eligible: true, reasons: [] });
  });

  it('fails on program mismatch', () => {
    const drive = makeDrive({ eligibility: { ...makeDrive().eligibility, programs: ['BTech', 'MCA'] } });
    const result = checkEligibility(makeStudent({ program: 'BCA' }), drive, NOW);
    expect(result.eligible).toBe(false);
    expect(result.reasons).toEqual(['Open to programs: BTech, MCA']);
  });

  it('fails on year mismatch', () => {
    const drive = makeDrive({ eligibility: { ...makeDrive().eligibility, years: [3, 4] } });
    const result = checkEligibility(makeStudent({ year: 2 }), drive, NOW);
    expect(result.eligible).toBe(false);
    expect(result.reasons).toEqual(['Open to years: 3, 4']);
  });

  it('fails on branch mismatch', () => {
    const drive = makeDrive({ eligibility: { ...makeDrive().eligibility, branches: ['CSE', 'ECE'] } });
    const result = checkEligibility(makeStudent({ branch: 'Mech' }), drive, NOW);
    expect(result.eligible).toBe(false);
    expect(result.reasons).toEqual(['Open to branches: CSE, ECE']);
  });

  it('fails when CGPA is below the minimum', () => {
    const drive = makeDrive({ eligibility: { ...makeDrive().eligibility, minCgpa: 7 } });
    const result = checkEligibility(makeStudent({ cgpa: 6.5 }), drive, NOW);
    expect(result.eligible).toBe(false);
    expect(result.reasons).toEqual(['Requires CGPA of at least 7 (yours: 6.5)']);
  });

  it('fails when the deadline has passed', () => {
    const drive = makeDrive({ deadline: new Date('2025-12-01T00:00:00.000Z') });
    const result = checkEligibility(makeStudent(), drive, NOW);
    expect(result.eligible).toBe(false);
    expect(result.reasons).toEqual(['Application deadline has passed']);
  });

  it('collects every failing reason at once', () => {
    const drive = makeDrive({
      eligibility: { programs: ['MCA'], years: [4], branches: ['ECE'], minCgpa: 9 },
      deadline: new Date('2025-12-01T00:00:00.000Z'),
    });
    const result = checkEligibility(makeStudent(), drive, NOW);
    expect(result.eligible).toBe(false);
    expect(result.reasons).toEqual([
      'Open to programs: MCA',
      'Open to years: 4',
      'Open to branches: ECE',
      'Requires CGPA of at least 9 (yours: 8)',
      'Application deadline has passed',
    ]);
  });

  it('treats empty arrays as open to anyone', () => {
    const result = checkEligibility(makeStudent(), makeDrive(), NOW);
    expect(result).toEqual({ eligible: true, reasons: [] });
  });

  it('treats a missing eligibility object as no restrictions', () => {
    const drive = { deadline: new Date('2026-06-01T00:00:00.000Z') };
    const result = checkEligibility(makeStudent(), drive, NOW);
    expect(result).toEqual({ eligible: true, reasons: [] });
  });

  it('matches branch case-insensitively and ignoring surrounding spaces', () => {
    const drive = makeDrive({ eligibility: { ...makeDrive().eligibility, branches: ['CSE'] } });
    const result = checkEligibility(makeStudent({ branch: 'cse ' }), drive, NOW);
    expect(result).toEqual({ eligible: true, reasons: [] });
  });

  it('is eligible when CGPA exactly equals the minimum', () => {
    const drive = makeDrive({ eligibility: { ...makeDrive().eligibility, minCgpa: 7 } });
    const result = checkEligibility(makeStudent({ cgpa: 7 }), drive, NOW);
    expect(result).toEqual({ eligible: true, reasons: [] });
  });

  it('short-circuits on an incomplete profile and skips other checks', () => {
    const drive = makeDrive({ deadline: new Date('2025-12-01T00:00:00.000Z') });
    const result = checkEligibility(makeStudent({ cgpa: undefined }), drive, NOW);
    expect(result).toEqual({
      eligible: false,
      reasons: ['Complete your profile (program, year, branch, CGPA) to check eligibility'],
    });
  });
});
