import { useEffect, useState } from 'react';
import * as api from '../api/client';
import { getErrorData } from '../api/client';
import ErrorMessage from '../components/ErrorMessage';
import DriveForm from '../components/DriveForm';
import ApplicantsTable from '../components/ApplicantsTable';

function formatDate(value) {
  return new Date(value).toLocaleDateString();
}

function CoordinatorDashboard() {
  const [view, setView] = useState('list');
  const [editingDrive, setEditingDrive] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const [drives, setDrives] = useState([]);
  const [drivesLoading, setDrivesLoading] = useState(true);
  const [drivesError, setDrivesError] = useState(null);

  const [applicantsDrive, setApplicantsDrive] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [applicantsError, setApplicantsError] = useState(null);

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

  useEffect(() => {
    fetchDrives();
  }, []);

  function handleCreateClick() {
    setEditingDrive(null);
    setFormError(null);
    setView('form');
  }

  function handleEditClick(drive) {
    setEditingDrive(drive);
    setFormError(null);
    setView('form');
  }

  async function handleDelete(drive) {
    if (!window.confirm(`Delete "${drive.title}" at ${drive.company}?`)) {
      return;
    }
    try {
      await api.deleteDrive(drive._id);
      fetchDrives();
    } catch (err) {
      setDrivesError(getErrorData(err));
    }
  }

  async function handleFormSubmit(payload) {
    setFormSubmitting(true);
    setFormError(null);
    try {
      if (editingDrive) {
        await api.updateDrive(editingDrive._id, payload);
      } else {
        await api.createDrive(payload);
      }
      setView('list');
      fetchDrives();
    } catch (err) {
      setFormError(getErrorData(err));
    } finally {
      setFormSubmitting(false);
    }
  }

  async function handleViewApplicants(drive) {
    setApplicantsDrive(drive);
    setView('applicants');
    setApplicantsLoading(true);
    try {
      const { data } = await api.getApplicants(drive._id);
      setApplicants(data.applicants);
      setApplicantsError(null);
    } catch (err) {
      setApplicantsError(getErrorData(err));
    } finally {
      setApplicantsLoading(false);
    }
  }

  async function handleStatusChange(applicationId, status) {
    try {
      const { data } = await api.updateApplicationStatus(applicationId, status);
      setApplicants((prev) =>
        prev.map((application) =>
          application._id === data.application._id
            ? { ...application, status: data.application.status }
            : application,
        ),
      );
    } catch (err) {
      setApplicantsError(getErrorData(err));
    }
  }

  if (view === 'form') {
    return (
      <section>
        <div className="page-header">
          <div className="page-header-title">
            <h2>{editingDrive ? 'Edit drive' : 'Create drive'}</h2>
          </div>
        </div>
        <DriveForm
          initialValues={editingDrive}
          onSubmit={handleFormSubmit}
          onCancel={() => setView('list')}
          submitting={formSubmitting}
          error={formError}
        />
      </section>
    );
  }

  if (view === 'applicants') {
    return (
      <section>
        <div className="page-header">
          <div className="page-header-title">
            <h2>Applicants for {applicantsDrive.title}</h2>
            <p className="page-header-subtitle">{applicants.length} applicant(s)</p>
          </div>
          <div className="page-header-actions">
            <button
              type="button"
              className="button button-secondary button-sm"
              onClick={() => setView('list')}
            >
              Back to drives
            </button>
          </div>
        </div>
        <ErrorMessage error={applicantsError} />
        {applicantsLoading ? (
          <p className="loading">Loading applicants...</p>
        ) : applicants.length === 0 ? (
          <p className="empty-state">📭 No applicants yet</p>
        ) : (
          <div className="card">
            <ApplicantsTable applicants={applicants} onStatusChange={handleStatusChange} />
          </div>
        )}
      </section>
    );
  }

  return (
    <section>
      <div className="page-header">
        <div className="page-header-title">
          <h2>My Drives</h2>
          <p className="page-header-subtitle">Drives you've posted</p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="button" onClick={handleCreateClick}>
            Create drive
          </button>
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
              <div className="card-footer">
                <button
                  type="button"
                  className="button button-sm"
                  onClick={() => handleEditClick(drive)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="button button-danger button-sm"
                  onClick={() => handleDelete(drive)}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="button button-secondary button-sm"
                  onClick={() => handleViewApplicants(drive)}
                >
                  View applicants
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default CoordinatorDashboard;
