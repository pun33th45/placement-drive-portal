import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorData } from '../api/client';
import ErrorMessage from '../components/ErrorMessage';

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await register(form);
      navigate(user.role === 'student' ? '/student' : '/coordinator', { replace: true });
    } catch (err) {
      setError(getErrorData(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="card form" onSubmit={handleSubmit}>
        <h2>Register</h2>
        <p className="auth-tagline">Find drives you're eligible for, apply in one click.</p>
        <ErrorMessage error={error} />
        <label>
          Name
          <input type="text" name="name" required value={form.name} onChange={handleChange} />
        </label>
        <label>
          Email
          <input type="email" name="email" required value={form.email} onChange={handleChange} />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            required
            minLength={6}
            value={form.password}
            onChange={handleChange}
          />
        </label>
        <label>
          Role
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="student">Student</option>
            <option value="coordinator">Coordinator</option>
          </select>
        </label>
        <div className="form-actions">
          <button type="submit" className="button button-block" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </div>
        <p>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
