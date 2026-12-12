import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Admin() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  useEffect(() => {
    api.get('/admin/stats').then(({ data }) => setStats(data)).catch(() => {});
    api.get('/admin/users').then(({ data }) => setUsers(data.users)).catch(() => {});
    api.get('/admin/reports').then(({ data }) => setReports(data.reports)).catch(() => {});
  }, []);
  const toggle = async (user) => {
    const { data } = await api.patch(`/admin/users/${user._id}`, { suspended: !user.suspended });
    setUsers(users.map((x) => x._id === data.user._id ? data.user : x));
  };
  return <div className="dashboard-page"><div className="container"><div className="dashboard-head"><div><span className="eyebrow">Administration</span><h1>Platform overview</h1></div></div>
    <div className="row g-4">{Object.entries(stats).map(([key, value]) => <div className="col-sm-6 col-lg-3" key={key}><div className="stat-card"><div><small>{key}</small><b>{value}</b></div></div></div>)}</div>
    <div className="row g-4 mt-3"><div className="col-lg-8"><div className="panel"><h3>User management</h3>{users.map((u) => <div className="list-row" key={u._id}><div><b>{u.name}</b><small>{u.email} · {u.role}</small></div><button className={`btn btn-sm ${u.suspended ? 'btn-success' : 'btn-outline-danger'}`} onClick={() => toggle(u)}>{u.suspended ? 'Reactivate' : 'Suspend'}</button></div>)}</div></div><div className="col-lg-4"><div className="panel"><h3>Open reports</h3>{reports.map((r) => <div className="notice-row" key={r._id}><b>{r.category || r.targetType}</b><p>{r.description}</p></div>)}</div></div></div>
  </div></div>;
}
