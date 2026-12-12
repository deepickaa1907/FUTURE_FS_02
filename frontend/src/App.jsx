import './styles/index.css';
import { useEffect, useState } from 'react';
import LeadMindmap from './LeadMindmap';

const API = 'http://localhost:5000/api';

export default function App() {
  const [view, setView] = useState('contact');
  const [token, setToken] = useState(() => localStorage.getItem('crm_token') || '');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Leads, search, filter & active mindmap lead
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeLeadId, setActiveLeadId] = useState(null);

  // Public contact form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState('Website');
  const [message, setMessage] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');

  const activeLead = leads.find((l) => l._id === activeLeadId) || null;

  // Analytics summary
  const totalLeads = leads.length;
  const newCount = leads.filter((l) => l.status === 'new').length;
  const contactedCount = leads.filter((l) => l.status === 'contacted').length;
  const convertedCount = leads.filter((l) => l.status === 'converted').length;

  async function fetchLeads() {
    if (!token) return;
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (search.trim()) params.set('search', search.trim());

    const res = await fetch(`${API}/leads?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      localStorage.removeItem('crm_token');
      setToken('');
      return;
    }
    if (res.ok) setLeads(await res.json());
  }

  useEffect(() => {
    if (view === 'admin' && token) fetchLeads();
  }, [view, token, statusFilter, search]);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.message || 'Invalid credentials');
      return;
    }
    localStorage.setItem('crm_token', data.token);
    setToken(data.token);
  }

  function handleLogout() {
    localStorage.removeItem('crm_token');
    setToken('');
    setLeads([]);
  }

  async function handleCreateLead(e) {
    e.preventDefault();
    const res = await fetch(`${API}/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, source, message }),
    });
    if (res.ok) {
      setName('');
      setEmail('');
      setSource('Website');
      setMessage('');
      setSubmittedMessage('Thanks! Your inquiry has been recorded.');
      if (token) fetchLeads();
    }
  }

  async function handleStatusChange(id, nextStatus) {
    const res = await fetch(`${API}/leads/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      setLeads((prev) => prev.map((l) => (l._id === id ? updated : l)));
    }
  }

  async function handleAddNote(id, content) {
    const res = await fetch(`${API}/leads/${id}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content }),
    });
    if (res.ok) {
      const updated = await res.json();
      setLeads((prev) => prev.map((l) => (l._id === id ? updated : l)));
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>Mini CRM</h1>
        <div className="tabs">
          <button
            type="button"
            className={view === 'contact' ? 'active' : ''}
            onClick={() => setView('contact')}
          >
            Contact Form
          </button>
          <button
            type="button"
            className={view === 'admin' ? 'active' : ''}
            onClick={() => setView('admin')}
          >
            Admin Dashboard
          </button>
        </div>
      </header>

      {view === 'contact' ? (
        <main className="card">
          <h2>Send an Inquiry</h2>
          <p className="muted">Visitors fill this out to become a lead.</p>
          {submittedMessage && <p className="banner">{submittedMessage}</p>}

          <form onSubmit={handleCreateLead} className="stack">
            <label>
              Name *
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </label>
            <label>
              Email *
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
            <label>
              Source
              <select value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="Website">Website</option>
                <option value="Referral">Referral</option>
                <option value="Social">Social</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label>
              Message
              <textarea rows="3" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us what you need..." />
            </label>
            <button type="submit">Submit Lead</button>
          </form>
        </main>
      ) : !token ? (
        <main className="card">
          <h2>Admin Login</h2>
          {authError && <p className="banner">{authError}</p>}
          <form onSubmit={handleLogin} className="stack">
            <label>
              Email
              <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="admin@example.com" />
            </label>
            <label>
              Password
              <input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="••••••••" />
            </label>
            <button type="submit">Log In</button>
          </form>
        </main>
      ) : (
        <main className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>Leads ({totalLeads})</h2>
            <button type="button" onClick={handleLogout}>Logout</button>
          </div>

          {/* Simple Analytics */}
          <p className="muted">
            Total: <strong>{totalLeads}</strong> • New: <strong>{newCount}</strong> • Contacted: <strong>{contactedCount}</strong> • Converted: <strong>{convertedCount}</strong>
          </p>

          {/* Search & Filter */}
          <div style={{ display: 'flex', gap: 10, margin: '12px 0' }}>
            <input
              type="text"
              placeholder="Search name, email, source..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="new">new</option>
              <option value="contacted">contacted</option>
              <option value="converted">converted</option>
            </select>
          </div>

          {leads.length === 0 ? (
            <p className="muted">No leads found.</p>
          ) : (
            <ul className="lead-list">
              {leads.map((lead) => (
                <li key={lead._id} className="lead-item" style={{ cursor: 'pointer' }}>
                  <div onClick={() => setActiveLeadId(lead._id)} style={{ flex: 1 }}>
                    <strong>{lead.name}</strong>
                    <div className="muted">
                      {lead.email} • {lead.source} • {lead.notes?.length || 0} follow-up(s)
                    </div>
                    {lead.createdAt && (
                      <div className="muted" style={{ fontSize: 12 }}>
                        {new Date(lead.createdAt).toLocaleString()}
                      </div>
                    )}
                  </div>

                  <select
                    value={lead.status}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                  >
                    <option value="new">new</option>
                    <option value="contacted">contacted</option>
                    <option value="converted">converted</option>
                  </select>
                </li>
              ))}
            </ul>
          )}

          {/* Mindmap Modal opens when a lead is clicked */}
          <LeadMindmap
            lead={activeLead}
            onAddNote={handleAddNote}
            onStatusChange={handleStatusChange}
            onClose={() => setActiveLeadId(null)}
          />
        </main>
      )}
    </div>
  );
}