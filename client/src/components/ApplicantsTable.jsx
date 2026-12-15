const STATUSES = ['applied', 'shortlisted', 'rejected'];

function ApplicantsTable({ applicants, onStatusChange }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Program</th>
          <th>Year</th>
          <th>Branch</th>
          <th>CGPA</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {applicants.map((application) => (
          <tr key={application._id}>
            <td>{application.student.name}</td>
            <td>{application.student.email}</td>
            <td>{application.student.program || '—'}</td>
            <td>{application.student.year ?? '—'}</td>
            <td>{application.student.branch || '—'}</td>
            <td>{application.student.cgpa ?? '—'}</td>
            <td>
              <select
                value={application.status}
                onChange={(e) => onStatusChange(application._id, e.target.value)}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default ApplicantsTable;
