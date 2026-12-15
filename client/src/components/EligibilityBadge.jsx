export function EligibilityBadge({ eligibility }) {
  if (!eligibility) {
    return null;
  }

  const { eligible } = eligibility;

  return (
    <span
      className={`badge eligibility-badge ${eligible ? 'badge-eligible' : 'badge-not-eligible'}`}
    >
      {eligible ? 'Eligible' : 'Not eligible'}
    </span>
  );
}

export function EligibilityReasons({ eligibility }) {
  if (!eligibility || eligibility.eligible || !eligibility.reasons?.length) {
    return null;
  }

  return (
    <div className="callout callout-danger">
      <ul>
        {eligibility.reasons.map((reason, index) => (
          <li key={index}>{reason}</li>
        ))}
      </ul>
    </div>
  );
}

export default EligibilityBadge;
