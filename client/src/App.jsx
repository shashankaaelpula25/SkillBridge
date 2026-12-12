import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import { Login, Register } from './pages/Auth';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import Dashboard from './pages/Dashboards';
import PostProject from './pages/PostProject';
import Admin from './pages/Admin';
import { useAuth } from './context/AuthContext';

function Protected({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-section text-center">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function StaticPage({ title, children }) {
  return <div className="page-section"><div className="container narrow"><span className="eyebrow">SkillBridge</span><h1>{title}</h1>{children}</div></div>;
}

export default function App() {
  return <Layout>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/projects/:id" element={<ProjectDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/post-project" element={<Protected roles={['client', 'admin']}><PostProject /></Protected>} />
      <Route path="/admin" element={<Protected roles={['admin']}><Admin /></Protected>} />
      <Route path="/how-it-works" element={<StaticPage title="How it works"><div className="steps"><p><b>1. Build your profile.</b> Add your skills and personal projects.</p><p><b>2. Find beginner-friendly work.</b> Apply with a clear proposal.</p><p><b>3. Complete milestones.</b> Submit work and request revisions when needed.</p><p><b>4. Earn verified experience.</b> Client approval automatically creates a verified portfolio entry.</p></div></StaticPage>} />
      <Route path="/about" element={<StaticPage title="About SkillBridge"><p>SkillBridge connects beginner freelancers with affordable digital opportunities. Our platform turns approved client work into verified experience automatically.</p></StaticPage>} />
      <Route path="/privacy" element={<StaticPage title="Privacy"><p>SkillBridge uses only the data needed to operate the marketplace. Never store payment card details in this application.</p></StaticPage>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Layout>;
}
