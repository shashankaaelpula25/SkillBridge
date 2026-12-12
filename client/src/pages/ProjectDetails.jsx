import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FiClock, FiDollarSign, FiUser } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProjectDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [proposal, setProposal] = useState({ coverLetter: '', proposedPrice: '', completionTime: '', relevantSkills: '' });
  const [message, setMessage] = useState('');
  useEffect(() => { api.get(`/projects/${id}`).then(({ data }) => setProject(data.project)); }, [id]);
  const apply = async (event) => {
    event.preventDefault();
    try {
      await api.post('/marketplace/proposals', { ...proposal, project: id, proposedPrice: Number(proposal.proposedPrice), relevantSkills: proposal.relevantSkills.split(',').map((x) => x.trim()) });
      setMessage('Proposal submitted successfully.');
    } catch (e) { setMessage(e.message); }
  };
  if (!project) return <div className="page-section text-center">Loading project...</div>;
  return <div className="page-section"><div className="container">
    <div className="row g-5"><div className="col-lg-8">
      <span className="badge-soft">{project.category}</span><h1 className="mt-3">{project.title}</h1>
      <p className="lead">{project.description}</p>
      <div className="detail-grid"><span><FiDollarSign /> <b>${project.budget}</b><small>Budget</small></span><span><FiClock /> <b>{project.experienceLevel}</b><small>Experience</small></span><span><FiUser /> <b>{project.freelancersNeeded}</b><small>Freelancer(s)</small></span></div>
      <h3 className="mt-5">Required skills</h3><div className="skill-list">{project.requiredSkills?.map((skill) => <span key={skill}>{skill}</span>)}</div>
    </div><div className="col-lg-4">
      {user?.role === 'freelancer' ? <div className="side-card"><h3>Submit a proposal</h3>{message && <div className="alert alert-info">{message}</div>}<form onSubmit={apply}><label>Cover letter</label><textarea className="form-control" rows="5" value={proposal.coverLetter} onChange={(e) => setProposal({ ...proposal, coverLetter: e.target.value })} required /><label>Your price</label><input className="form-control" type="number" value={proposal.proposedPrice} onChange={(e) => setProposal({ ...proposal, proposedPrice: e.target.value })} required /><label>Completion time</label><input className="form-control" value={proposal.completionTime} onChange={(e) => setProposal({ ...proposal, completionTime: e.target.value })} required /><label>Skills (comma separated)</label><input className="form-control" value={proposal.relevantSkills} onChange={(e) => setProposal({ ...proposal, relevantSkills: e.target.value })} /><button className="btn btn-primary w-100 mt-3">Submit proposal</button></form></div> : <div className="side-card"><h3>Interested?</h3><p>Log in as a freelancer to submit a proposal.</p><a className="btn btn-primary" href="/login">Log in</a></div>}
    </div></div>
  </div></div>;
}
