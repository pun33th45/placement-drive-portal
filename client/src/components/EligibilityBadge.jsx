function EligibilityBadge({ eligibility }) {
  if (!eligibility) {
    return null;
  }

  const { eligible, reasons } = eligibility;

  return (
    <div>
      <span className={`badge ${eligible ? 'badge-eligible' : 'badge-not-eligible'}`}>
        {eligible ? 'Eligible' : 'Not eligible'}
      </span>
      {!eligible && reasons?.length > 0 && (
        <ul className="reasons-list">
          {reasons.map((reason, index) => (
            <li key={index}>{reason}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default EligibilityBadge;
