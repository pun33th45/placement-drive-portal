function ErrorMessage({ error }) {
  if (!error) {
    return null;
  }

  const list = error.errors || error.reasons || [];

  return (
    <div className="error-message">
      <p>{error.message}</p>
      {list.length > 0 && (
        <ul>
          {list.map((item, index) => (
            <li key={index}>{typeof item === 'string' ? item : item.message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ErrorMessage;
