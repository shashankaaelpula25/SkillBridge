import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { const user = await login(form.email, form.password); navigate(user.role === 'admin' ? '/admin' : '/dashboard'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return <AuthForm title="Welcome back" subtitle="Log in to continue building your journey." error={error}>
    <form onSubmit={submit}>
      <label>Email</label><input className="form-control" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      <label>Password</label><input className="form-control" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      <button className="btn btn-primary w-100 mt-4" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
      <p className="text-center mt-3">New to SkillBridge? <Link to="/register">Create account</Link></p>
    </form>
  </AuthForm>;
}

export function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'freelancer' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { await register(form); navigate('/dashboard'); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return <AuthForm title="Create your account" subtitle="Start with a free account. You can switch roles later." error={error}>
    <form onSubmit={submit}>
      <label>Full name</label><input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      <label>Email</label><input className="form-control" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      <label>Password</label><input className="form-control" type="password" minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      <label>I want to</label><select className="form-select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="freelancer">Work as a freelancer</option><option value="client">Hire freelancers</option></select>
      <button className="btn btn-primary w-100 mt-4" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
      <p className="text-center mt-3">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  </AuthForm>;
}

function AuthForm({ title, subtitle, error, children }) {
  return <div className="auth-page"><div className="auth-card"><div className="text-center mb-4"><h1>{title}</h1><p className="text-secondary">{subtitle}</p></div>{error && <div className="alert alert-danger">{error}</div>} {children}</div></div>;
}
