function EligibilityBadge({ eligibility }) {
  if (!eligibility) {
    return null;
  }

  const { eligible, reasons } = eligibility;

  return (
    <div className="eligibility-badge">
      <span className={`badge ${eligible ? 'badge-eligible' : 'badge-not-eligible'}`}>
        {eligible ? 'Eligible' : 'Not eligible'}
      </span>
      {!eligible && reasons?.length > 0 && (
        <div className="callout callout-danger">
          <ul>
            {reasons.map((reason, index) => (
              <li key={index}>{reason}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default EligibilityBadge;
