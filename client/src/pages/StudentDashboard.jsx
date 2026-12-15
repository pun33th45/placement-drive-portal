import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../api/client';
import { getErrorData } from '../api/client';
import ErrorMessage from '../components/ErrorMessage';
import EligibilityBadge from '../components/EligibilityBadge';

const PROGRAMS = ['BTech', 'BCA', 'MCA', 'MTech'];
const YEARS = [1, 2, 3, 4];

function profileFormFrom(user) {
  return {
    program: user?.program || '',
    year: user?.year ?? '',
    branch: user?.branch || '',
    cgpa: user?.cgpa ?? '',
  };
}

function formatDate(value) {
  return new Date(value).toLocaleDateString();
}

function StudentDashboard() {
  const { user, setUser } = useAuth();

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState(profileFormFrom(user));
  const [profileError, setProfileError] = useState(null);
  const [profileSubmitting, setProfileSubmitting] = useState(false);

  const [drives, setDrives] = useState([]);
  const [drivesLoading, setDrivesLoading] = useState(true);
  const [drivesError, setDrivesError] = useState(null);
  const [applyingId, setApplyingId] = useState(null);

  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [applicationsError, setApplicationsError] = useState(null);

  async function fetchDrives() {
    setDrivesLoading(true);
    try {
      const { data } = await api.getDrives();
      setDrives(data.drives);
      setDrivesError(null);
    } catch (err) {
      setDrivesError(getErrorData(err));
    } finally {
      setDrivesLoading(false);
    }
  }

  async function fetchApplications() {
    setApplicationsLoading(true);
    try {
      const { data } = await api.getMyApplications();
      setApplications(data.applications);
      setApplicationsError(null);
    } catch (err) {
      setApplicationsError(getErrorData(err));
    } finally {
      setApplicationsLoading(false);
    }
  }

  useEffect(() => {
    fetchDrives();
    fetchApplications();
  }, []);

  function handleProfileChange(e) {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileError(null);
    setProfileSubmitting(true);

    const payload = {};
    if (profileForm.program) payload.program = profileForm.program;
    if (profileForm.year !== '') payload.year = Number(profileForm.year);
    if (profileForm.branch) payload.branch = profileForm.branch;
    if (profileForm.cgpa !== '') payload.cgpa = Number(profileForm.cgpa);

    try {
      const { data } = await api.updateProfile(payload);
      setUser(data.user);
      setEditingProfile(false);
      fetchDrives();
    } catch (err) {
      setProfileError(getErrorData(err));
    } finally {
      setProfileSubmitting(false);
    }
  }

  async function handleApply(driveId) {
    setApplyingId(driveId);
    setDrivesError(null);
    try {
      await api.applyToDrive(driveId);
    } catch (err) {
      setDrivesError(getErrorData(err));
    }
    setApplyingId(null);
    fetchDrives();
    fetchApplications();
  }

  return (
    <div>
      <section className="card">
        <h2>My Profile</h2>
        {!editingProfile ? (
          <>
            <p>Program: {user.program || 'not set'}</p>
            <p>Year: {user.year ?? 'not set'}</p>
            <p>Branch: {user.branch || 'not set'}</p>
            <p>CGPA: {user.cgpa ?? 'not set'}</p>
            <button
              type="button"
              className="button"
              onClick={() => {
                setProfileForm(profileFormFrom(user));
                setEditingProfile(true);
              }}
            >
              Edit profile
            </button>
          </>
        ) : (
          <form className="form" onSubmit={handleProfileSubmit}>
            <ErrorMessage error={profileError} />
            <label>
              Program
              <select name="program" value={profileForm.program} onChange={handleProfileChange}>
                <option value="">Select program</option>
                {PROGRAMS.map((program) => (
                  <option key={program} value={program}>
                    {program}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Year
              <select name="year" value={profileForm.year} onChange={handleProfileChange}>
                <option value="">Select year</option>
                {YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Branch
              <input
                type="text"
                name="branch"
                value={profileForm.branch}
                onChange={handleProfileChange}
              />
            </label>
            <label>
              CGPA
              <input
                type="number"
                name="cgpa"
                min="0"
                max="10"
                step="0.01"
                value={profileForm.cgpa}
                onChange={handleProfileChange}
              />
            </label>
            <div className="form-actions">
              <button type="submit" className="button" disabled={profileSubmitting}>
                {profileSubmitting ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setEditingProfile(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      <section>
        <h2>Drives</h2>
        <ErrorMessage error={drivesError} />
        {drivesLoading ? (
          <p className="loading">Loading drives...</p>
        ) : (
          <div className="card-grid">
            {drives.map((drive) => (
              <div className="card" key={drive._id}>
                <h3>{drive.title}</h3>
                <p>{drive.company}</p>
                <p>Stipend: {drive.stipend || 'not specified'}</p>
                <p>Location: {drive.location || 'not specified'}</p>
                <p>Mode: {drive.mode}</p>
                <p>Deadline: {formatDate(drive.deadline)}</p>
                <EligibilityBadge eligibility={drive.myEligibility} />
                <div className="form-actions">
                  <button
                    type="button"
                    className="button"
                    disabled={
                      drive.hasApplied || !drive.myEligibility?.eligible || applyingId === drive._id
                    }
                    onClick={() => handleApply(drive._id)}
                  >
                    {drive.hasApplied ? 'Applied' : applyingId === drive._id ? 'Applying...' : 'Apply'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2>My Applications</h2>
        <ErrorMessage error={applicationsError} />
        {applicationsLoading ? (
          <p className="loading">Loading applications...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Title</th>
                <th>Deadline</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application._id}>
                  <td>{application.drive.company}</td>
                  <td>{application.drive.title}</td>
                  <td>{formatDate(application.drive.deadline)}</td>
                  <td>
                    <span className={`badge badge-${application.status}`}>
                      {application.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default StudentDashboard;
