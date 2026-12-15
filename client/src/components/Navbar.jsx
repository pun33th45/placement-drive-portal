import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <span className="navbar-brand">Placement Drive Portal</span>
      {user && (
        <div className="navbar-user">
          <span>
            {user.name} <span className="navbar-role">({user.role})</span>
          </span>
          <button type="button" className="button button-secondary" onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}

export default Navbar;
