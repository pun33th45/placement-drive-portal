import { useState } from 'react';
import ErrorMessage from './ErrorMessage';

const MODES = ['onsite', 'remote', 'hybrid'];
const PROGRAMS = ['BTech', 'BCA', 'MCA', 'MTech'];
const YEARS = [1, 2, 3, 4];

function formFromDrive(drive) {
  return {
    company: drive?.company || '',
    title: drive?.title || '',
    description: drive?.description || '',
    stipend: drive?.stipend || '',
    location: drive?.location || '',
    mode: drive?.mode || 'onsite',
    deadline: drive?.deadline ? drive.deadline.slice(0, 10) : '',
    programs: drive?.eligibility?.programs || [],
    years: drive?.eligibility?.years || [],
    branches: (drive?.eligibility?.branches || []).join(', '),
    minCgpa: drive?.eligibility?.minCgpa ?? '',
  };
}

function DriveForm({ initialValues, onSubmit, onCancel, submitting, error }) {
  const [form, setForm] = useState(() => formFromDrive(initialValues));

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function toggleArrayValue(field, value) {
    setForm((prev) => {
      const current = prev[field];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [field]: next };
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({
      company: form.company,
      title: form.title,
      description: form.description,
      stipend: form.stipend,
      location: form.location,
      mode: form.mode,
      deadline: form.deadline,
      eligibility: {
        programs: form.programs,
        years: form.years,
        branches: form.branches
          .split(',')
          .map((branch) => branch.trim())
          .filter(Boolean),
        minCgpa: form.minCgpa === '' ? 0 : Number(form.minCgpa),
      },
    });
  }

  return (
    <form className="form form-grid" onSubmit={handleSubmit}>
      <div className="form-span-2">
        <ErrorMessage error={error} />
      </div>

      <label>
        Company
        <input type="text" name="company" required value={form.company} onChange={handleChange} />
      </label>
      <label>
        Title
        <input type="text" name="title" required value={form.title} onChange={handleChange} />
      </label>

      <label className="form-span-2">
        Description
        <textarea name="description" value={form.description} onChange={handleChange} />
      </label>

      <label>
        Stipend
        <input type="text" name="stipend" value={form.stipend} onChange={handleChange} />
      </label>
      <label>
        Location
        <input type="text" name="location" value={form.location} onChange={handleChange} />
      </label>
      <label>
        Mode
        <select name="mode" value={form.mode} onChange={handleChange}>
          {MODES.map((mode) => (
            <option key={mode} value={mode}>
              {mode}
            </option>
          ))}
        </select>
      </label>
      <label>
        Deadline
        <input
          type="date"
          name="deadline"
          required
          value={form.deadline}
          onChange={handleChange}
        />
      </label>

      <fieldset className="form-span-2">
        <legend>Eligible programs (any, if none selected)</legend>
        <div className="form-checkbox-group">
          {PROGRAMS.map((program) => (
            <label className="chip" key={program}>
              <input
                type="checkbox"
                checked={form.programs.includes(program)}
                onChange={() => toggleArrayValue('programs', program)}
              />
              {program}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="form-span-2">
        <legend>Eligible years (any, if none selected)</legend>
        <div className="form-checkbox-group">
          {YEARS.map((year) => (
            <label className="chip" key={year}>
              <input
                type="checkbox"
                checked={form.years.includes(year)}
                onChange={() => toggleArrayValue('years', year)}
              />
              {year}
            </label>
          ))}
        </div>
      </fieldset>

      <label>
        Branches (comma-separated, any if blank)
        <input type="text" name="branches" value={form.branches} onChange={handleChange} />
      </label>
      <label>
        Minimum CGPA
        <input
          type="number"
          name="minCgpa"
          min="0"
          max="10"
          step="0.01"
          value={form.minCgpa}
          onChange={handleChange}
        />
      </label>

      <div className="form-actions form-span-2">
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save'}
        </button>
        <button type="button" className="button button-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default DriveForm;
