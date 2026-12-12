import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiAward, FiCheckCircle, FiCode, FiDollarSign, FiSearch, FiShield, FiTrendingUp, FiUsers } from 'react-icons/fi';
import api from '../services/api';

export default function Home() {
  const [projects, setProjects] = useState([]);
  useEffect(() => { api.get('/projects?limit=3').then(({ data }) => setProjects(data.items)).catch(() => {}); }, []);
  return (
    <>
      <section className="hero">
        <div className="container py-5">
          <div className="row align-items-center min-vh-60">
            <div className="col-lg-7">
              <span className="eyebrow"><FiAward /> Built for first-time freelancers</span>
              <h1>Turn your skills into <span>opportunities.</span></h1>
              <p className="lead">Connect with clients, complete real projects, earn reviews and build a verified professional portfolio.</p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <Link className="btn btn-primary btn-lg" to="/register">Start your journey <FiArrowRight /></Link>
                <Link className="btn btn-outline-primary btn-lg" to="/projects">Explore projects</Link>
              </div>
              <div className="hero-proof mt-5"><span><FiCheckCircle /> Free to join</span><span><FiShield /> Verified experience</span><span><FiUsers /> Beginner-friendly</span></div>
            </div>
            <div className="col-lg-5 d-none d-lg-block">
              <div className="hero-card">
                <div className="d-flex justify-content-between"><span className="badge bg-success">Verified project</span><span>★ 5.0</span></div>
                <h3>Website design for local café</h3><p>Completed and approved through SkillBridge.</p>
                <div className="progress"><div className="progress-bar" style={{ width: '100%' }} /></div>
                <div className="d-flex justify-content-between small mt-2"><span>Project complete</span><b>$450</b></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-heading"><span>Beginner opportunities</span><h2>Real work. Real experience.</h2><p>Find manageable projects designed to help you earn your first review.</p></div>
          <div className="row g-4">
            {projects.map((project) => <div className="col-md-4" key={project._id}><ProjectCard project={project} /></div>)}
            {!projects.length && [1, 2, 3].map((i) => <div className="col-md-4" key={i}><div className="card skeleton-card"><div className="skeleton" /><div className="skeleton short" /></div></div>)}
          </div>
        </div>
      </section>
      <section className="section bg-soft">
        <div className="container">
          <div className="section-heading"><span>Why SkillBridge</span><h2>Designed for the first step</h2></div>
          <div className="row g-4">
            {[['Verified experience', <FiAward />, 'Approved work becomes a verified portfolio entry automatically.'], ['Affordable talent', <FiDollarSign />, 'Small businesses can hire capable beginners at fair rates.'], ['Clear milestones', <FiTrendingUp />, 'Track work, revisions and approvals in one place.']].map(([title, icon, text]) => <div className="col-md-4" key={title}><div className="feature-card">{icon}<h3>{title}</h3><p>{text}</p></div></div>)}
          </div>
        </div>
      </section>
      <section className="cta-section"><div className="container text-center"><h2>Ready to bridge the gap?</h2><p>Join SkillBridge and build experience that speaks for itself.</p><Link className="btn btn-light btn-lg" to="/register">Create a free account</Link></div></section>
    </>
  );
}

export function ProjectCard({ project }) {
  return <Link className="project-card card h-100" to={`/projects/${project._id}`}><div className="card-body">
    <div className="d-flex justify-content-between"><span className="badge-soft">{project.category}</span><span className="small text-secondary">{project.experienceLevel}</span></div>
    <h3>{project.title}</h3><p>{project.description?.slice(0, 130)}...</p>
    <div className="d-flex justify-content-between align-items-end"><div><span className="small text-secondary">Budget</span><b>${project.budget}</b></div><span className="text-primary">View project <FiArrowRight /></span></div>
  </div></Link>;
}
