import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <span className="navbar-brand">
        <span className="navbar-logo" aria-hidden="true" />
        Placement Drive Portal
      </span>
      {user && (
        <div className="navbar-user">
          <span className="pill">
            {user.name} <span className="pill-muted">({user.role})</span>
          </span>
          <button type="button" className="button button-secondary button-sm" onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}

export default Navbar;
