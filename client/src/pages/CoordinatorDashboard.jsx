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
        <h2>{editingDrive ? 'Edit drive' : 'Create drive'}</h2>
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
        <h2>Applicants for {applicantsDrive.title}</h2>
        <button type="button" className="button button-secondary" onClick={() => setView('list')}>
          Back to drives
        </button>
        <ErrorMessage error={applicantsError} />
        {applicantsLoading ? (
          <p className="loading">Loading applicants...</p>
        ) : applicants.length === 0 ? (
          <p>No applicants yet.</p>
        ) : (
          <ApplicantsTable applicants={applicants} onStatusChange={handleStatusChange} />
        )}
      </section>
    );
  }

  return (
    <section>
      <div className="form-actions">
        <h2>My Drives</h2>
      </div>
      <button type="button" className="button" onClick={handleCreateClick}>
        Create drive
      </button>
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
              <div className="form-actions">
                <button type="button" className="button" onClick={() => handleEditClick(drive)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="button button-danger"
                  onClick={() => handleDelete(drive)}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="button button-secondary"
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
