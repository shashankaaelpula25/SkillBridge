import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiBriefcase, FiGrid, FiLogOut, FiMoon, FiSearch, FiSun } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(localStorage.getItem('skillbridge_theme') === 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('skillbridge_theme', dark ? 'dark' : 'light');
  }, [dark]);

  const signOut = () => { logout(); navigate('/'); };
  return (
    <>
      <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/"><span className="brand-mark"><FiBriefcase /></span> SkillBridge</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav"><span className="navbar-toggler-icon" /></button>
          <div className="collapse navbar-collapse" id="nav">
            <div className="navbar-nav mx-auto">
              <NavLink className="nav-link" to="/projects">Explore projects</NavLink>
              <NavLink className="nav-link" to="/how-it-works">How it works</NavLink>
              <NavLink className="nav-link" to="/about">About</NavLink>
            </div>
            <div className="d-flex align-items-center gap-2">
              <button className="btn btn-icon" onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <FiSun /> : <FiMoon />}</button>
              {user ? (
                <>
                  <Link className="btn btn-outline-primary" to={user.role === 'admin' ? '/admin' : '/dashboard'}><FiGrid /> Dashboard</Link>
                  <button className="btn btn-link text-secondary" onClick={signOut} aria-label="Log out"><FiLogOut /></button>
                </>
              ) : (
                <>
                  <Link className="btn btn-link" to="/login">Log in</Link>
                  <Link className="btn btn-primary" to="/register">Get started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
      <main>{children}</main>
      <footer className="footer border-top">
        <div className="container py-5">
          <div className="row g-4">
            <div className="col-md-5"><h5><FiBriefcase /> SkillBridge</h5><p className="text-secondary">From skills to first experience. A trusted marketplace for beginners and growing businesses.</p></div>
            <div className="col-md-2"><b>Platform</b><Link to="/projects">Projects</Link><Link to="/how-it-works">How it works</Link></div>
            <div className="col-md-2"><b>Company</b><Link to="/about">About</Link><Link to="/privacy">Privacy</Link></div>
            <div className="col-md-3"><b>Trust</b><p className="small text-secondary">Verified experience is generated only after client approval.</p></div>
          </div>
          <div className="small text-secondary mt-4">© {new Date().getFullYear()} SkillBridge. Demo platform.</div>
        </div>
      </footer>
    </>
  );
}
