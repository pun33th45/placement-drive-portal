import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../api/client';
import { getErrorData } from '../api/client';
import ErrorMessage from '../components/ErrorMessage';
import EligibilityBadge, { EligibilityReasons } from '../components/EligibilityBadge';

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

function DeadlineChip({ deadline }) {
  const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));

  if (days < 0) {
    return <span className="deadline-chip deadline-chip-danger">Closed</span>;
  }
  if (days <= 3) {
    return <span className="deadline-chip deadline-chip-warning">Closes in {days}d</span>;
  }
  return <span className="deadline-chip">Closes in {days}d</span>;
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

  const eligibleCount = drives.filter((drive) => drive.myEligibility?.eligible).length;
  const shortlistedCount = applications.filter((a) => a.status === 'shortlisted').length;

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <section className="card">
          <div className="page-header">
            <div className="page-header-title">
              <h2>My Profile</h2>
            </div>
            {!editingProfile && (
              <button
                type="button"
                className="button button-sm"
                onClick={() => {
                  setProfileForm(profileFormFrom(user));
                  setEditingProfile(true);
                }}
              >
                Edit
              </button>
            )}
          </div>
          {!editingProfile ? (
            <div>
              <div className="kv-row">
                <span className="kv-label">Program</span>
                <span className="kv-value">{user.program || 'not set'}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Year</span>
                <span className="kv-value">{user.year ?? 'not set'}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Branch</span>
                <span className="kv-value">{user.branch || 'not set'}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">CGPA</span>
                <span className="kv-value">{user.cgpa ?? 'not set'}</span>
              </div>
            </div>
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
      </aside>

      <div className="dashboard-main">
        <section>
          <div className="page-header">
            <div className="page-header-title">
              <h2>Drives</h2>
              <p className="page-header-subtitle">Browse open drives and apply</p>
            </div>
          </div>

          <div className="stats-row">
            <div className="stat">
              <div className="stat-value">{eligibleCount}</div>
              <div className="stat-label">Eligible drives</div>
            </div>
            <div className="stat">
              <div className="stat-value">{applications.length}</div>
              <div className="stat-label">Applied</div>
            </div>
            <div className="stat">
              <div className="stat-value">{shortlistedCount}</div>
              <div className="stat-label">Shortlisted</div>
            </div>
          </div>

          <ErrorMessage error={drivesError} />
          {drivesLoading ? (
            <p className="loading">Loading drives...</p>
          ) : drives.length === 0 ? (
            <p className="empty-state">📭 No drives yet</p>
          ) : (
            <div className="card-grid">
              {drives.map((drive) => (
                <div className="card" key={drive._id}>
                  <EligibilityBadge eligibility={drive.myEligibility} />
                  <p className="eyebrow">{drive.company}</p>
                  <h3 className="drive-title">{drive.title}</h3>
                  <dl className="detail-list">
                    <dt>Stipend</dt>
                    <dd>{drive.stipend || 'not specified'}</dd>
                    <dt>Location</dt>
                    <dd>{drive.location || 'not specified'}</dd>
                    <dt>Mode</dt>
                    <dd>{drive.mode}</dd>
                    <dt>Deadline</dt>
                    <dd>{formatDate(drive.deadline)}</dd>
                  </dl>
                  <EligibilityReasons eligibility={drive.myEligibility} />
                  <DeadlineChip deadline={drive.deadline} />
                  <div className="card-footer">
                    <button
                      type="button"
                      className={`button button-sm ${drive.hasApplied ? 'button-success' : ''}`}
                      disabled={
                        drive.hasApplied ||
                        !drive.myEligibility?.eligible ||
                        applyingId === drive._id
                      }
                      onClick={() => handleApply(drive._id)}
                    >
                      {drive.hasApplied
                        ? 'Applied'
                        : applyingId === drive._id
                          ? 'Applying...'
                          : 'Apply'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="page-header">
            <div className="page-header-title">
              <h2>My Applications</h2>
              <p className="page-header-subtitle">Track the status of drives you've applied to</p>
            </div>
          </div>
          <ErrorMessage error={applicationsError} />
          {applicationsLoading ? (
            <p className="loading">Loading applications...</p>
          ) : applications.length === 0 ? (
            <p className="empty-state">📭 No applications yet</p>
          ) : (
            <div className="card">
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
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default StudentDashboard;
