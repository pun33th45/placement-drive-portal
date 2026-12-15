function checkEligibility(student, drive, now = new Date()) {
  const reasons = [];

  const profileIncomplete =
    !student.program || !student.year || !student.branch || student.cgpa === undefined || student.cgpa === null;

  if (profileIncomplete) {
    return {
      eligible: false,
      reasons: ['Complete your profile (program, year, branch, CGPA) to check eligibility'],
    };
  }

  const eligibility = drive.eligibility || {};
  const programs = eligibility.programs || [];
  const years = eligibility.years || [];
  const branches = eligibility.branches || [];
  const minCgpa = eligibility.minCgpa || 0;

  if (programs.length > 0 && !programs.includes(student.program)) {
    reasons.push(`Open to programs: ${programs.join(', ')}`);
  }

  if (years.length > 0 && !years.includes(student.year)) {
    reasons.push(`Open to years: ${years.join(', ')}`);
  }

  if (branches.length > 0) {
    const studentBranch = student.branch.trim().toLowerCase();
    const matches = branches.some((branch) => branch.trim().toLowerCase() === studentBranch);
    if (!matches) {
      reasons.push(`Open to branches: ${branches.join(', ')}`);
    }
  }

  if (student.cgpa < minCgpa) {
    reasons.push(`Requires CGPA of at least ${minCgpa} (yours: ${student.cgpa})`);
  }

  if (drive.deadline < now) {
    reasons.push('Application deadline has passed');
  }

  return { eligible: reasons.length === 0, reasons };
}

module.exports = checkEligibility;
