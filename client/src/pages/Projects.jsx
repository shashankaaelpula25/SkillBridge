import { useEffect, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import api from '../services/api';
import { ProjectCard } from './Home';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: '', experience: '' });
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
      const { data } = await api.get(`/projects?${params}`);
      setProjects(data.items);
    } catch { setProjects([]); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  return <div className="page-section"><div className="container">
    <div className="page-heading"><span>Marketplace</span><h1>Find your next opportunity</h1><p>Browse projects that match your skills and experience.</p></div>
    <div className="filter-bar">
      <div className="search-input"><FiSearch /><input className="form-control" placeholder="Search projects..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} /></div>
      <select className="form-select" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}><option value="">All categories</option>{['Web Development','Graphic Design','UI/UX Design','Content Writing','Digital Marketing','Python Automation'].map((x) => <option key={x}>{x}</option>)}</select>
      <select className="form-select" value={filters.experience} onChange={(e) => setFilters({ ...filters, experience: e.target.value })}><option value="">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
      <button className="btn btn-primary" onClick={load}>Search</button>
    </div>
    {loading ? <div className="text-center py-5">Loading opportunities...</div> : <div className="row g-4">{projects.map((project) => <div className="col-md-6 col-lg-4" key={project._id}><ProjectCard project={project} /></div>)}</div>}
    {!loading && !projects.length && <div className="empty-state">No projects match these filters.</div>}
  </div></div>;
}
