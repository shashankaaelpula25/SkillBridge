import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function PostProject() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: 'Web Development', requiredSkills: '', budget: '', paymentType: 'fixed', experienceLevel: 'Beginner', deadline: '', isBeginnerFriendly: true });
  const [error, setError] = useState('');
  const submit = async (event) => {
    event.preventDefault(); setError('');
    try {
      const payload = { ...form, budget: Number(form.budget), requiredSkills: form.requiredSkills.split(',').map((x) => x.trim()).filter(Boolean) };
      const { data } = await api.post('/projects', payload);
      navigate(`/projects/${data.project._id}`);
    } catch (e) { setError(e.message); }
  };
  const update = (key, value) => setForm({ ...form, [key]: value });
  return <div className="page-section"><div className="container form-container"><div className="page-heading"><span>Client workspace</span><h1>Post a project</h1><p>Describe the outcome you need and find a capable beginner freelancer.</p></div>
    {error && <div className="alert alert-danger">{error}</div>}
    <form className="panel" onSubmit={submit}>
      <label>Project title</label><input className="form-control" value={form.title} onChange={(e) => update('title', e.target.value)} required />
      <label>Description</label><textarea className="form-control" rows="7" value={form.description} onChange={(e) => update('description', e.target.value)} required />
      <div className="row"><div className="col-md-6"><label>Category</label><select className="form-select" value={form.category} onChange={(e) => update('category', e.target.value)}>{['Web Development','Graphic Design','UI/UX Design','Content Writing','Digital Marketing','Python Automation'].map((x) => <option key={x}>{x}</option>)}</select></div><div className="col-md-6"><label>Experience level</label><select className="form-select" value={form.experienceLevel} onChange={(e) => update('experienceLevel', e.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div></div>
      <label>Required skills (comma separated)</label><input className="form-control" value={form.requiredSkills} onChange={(e) => update('requiredSkills', e.target.value)} required />
      <div className="row"><div className="col-md-6"><label>Budget ($)</label><input className="form-control" type="number" min="1" value={form.budget} onChange={(e) => update('budget', e.target.value)} required /></div><div className="col-md-6"><label>Deadline</label><input className="form-control" type="date" value={form.deadline} onChange={(e) => update('deadline', e.target.value)} /></div></div>
      <div className="form-check mt-3"><input className="form-check-input" type="checkbox" checked={form.isBeginnerFriendly} onChange={(e) => update('isBeginnerFriendly', e.target.checked)} /><label className="form-check-label">Mark as beginner-friendly</label></div>
      <button className="btn btn-primary mt-4">Publish project</button>
    </form>
  </div></div>;
}
