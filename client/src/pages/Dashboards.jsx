import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiAward, FiBriefcase, FiDollarSign, FiFileText, FiPlus, FiStar } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ contracts: [], proposals: [], notifications: [] });
  useEffect(() => {
    Promise.all([
      api.get('/marketplace/contracts').then((r) => r.data.contracts).catch(() => []),
      api.get('/marketplace/proposals').then((r) => r.data.proposals).catch(() => []),
      api.get('/community/notifications').then((r) => r.data.notifications).catch(() => [])
    ]).then(([contracts, proposals, notifications]) => setData({ contracts, proposals, notifications }));
  }, []);
  const isClient = user?.role === 'client';
  return <div className="dashboard-page"><div className="container">
    <div className="dashboard-head"><div><span className="eyebrow">Your workspace</span><h1>Welcome, {user?.name}</h1><p>Here’s what’s happening with your SkillBridge activity.</p></div><Link className="btn btn-primary" to={isClient ? '/post-project' : '/projects'}>{isClient ? <><FiPlus /> Post project</> : <>Explore projects <FiBriefcase /></>}</Link></div>
    <div className="row g-4 mt-2">
      {[['Active contracts', data.contracts.filter((x) => x.status === 'Active').length, <FiBriefcase />], ['Proposals', data.proposals.length, <FiFileText />], ['Notifications', data.notifications.filter((x) => !x.read).length, <FiStar />], ['Profile', `${user?.profileCompletion || 20}%`, <FiAward />]].map(([label, value, icon]) => <div className="col-sm-6 col-xl-3" key={label}><div className="stat-card"><span>{icon}</span><div><small>{label}</small><b>{value}</b></div></div></div>)}
    </div>
    <div className="row g-4 mt-3">
      <div className="col-lg-8"><div className="panel"><h3>{isClient ? 'Recent proposals' : 'Your proposals'}</h3>{data.proposals.length ? data.proposals.slice(0, 5).map((p) => <div className="list-row" key={p._id}><div><b>{p.project?.title}</b><small>{p.status}</small></div><span>${p.proposedPrice}</span></div>) : <div className="empty-state">No proposals yet.</div>}</div></div>
      <div className="col-lg-4"><div className="panel"><h3>Recent notifications</h3>{data.notifications.length ? data.notifications.slice(0, 5).map((n) => <div className="notice-row" key={n._id}><b>{n.title}</b><p>{n.message}</p></div>) : <div className="empty-state">You’re all caught up.</div>}</div></div>
    </div>
  </div></div>;
}
