import './styles/index.css';

import { useState } from 'react';

const INITIAL_LEADS = [
  {
    id: 1,
    name: 'Aarav Sharma',
    email: 'aarav@brightstudio.in',
    source: 'Website',
    status: 'new',
    message: 'Need a portfolio site and landing page.',
    notes: ['Submitted inquiry via website form.'],
  },
];

export default function App() {
  // 'contact' shows the public form; 'admin' shows the leads list
  const [view, setView] = useState('contact');

  // Stores all leads in React state (we will connect MongoDB/Express next)
  const [leads, setLeads] = useState(INITIAL_LEADS);

  // Tracks which lead is currently selected for adding a note
  const [selectedLeadId, setSelectedLeadId] = useState(1);
  const [noteText, setNoteText] = useState('');

  // Form fields for a new visitor inquiry
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState('Website');
  const [message, setMessage] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');

  const selectedLead = leads.find((lead) => lead.id === selectedLeadId) || null;

  // Runs when a visitor submits the contact form
  function handleCreateLead(e) {
    e.preventDefault(); // Stops the browser from refreshing the page
    if (!name.trim() || !email.trim()) return;

    const newLead = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      source,
      status: 'new', // Every new lead starts as "new"
      message: message.trim(),
      notes: ['Lead created from contact form.'],
    };

    setLeads([newLead, ...leads]);
    setSelectedLeadId(newLead.id);
    setName('');
    setEmail('');
    setSource('Website');
    setMessage('');
    setSubmittedMessage('Thanks! Your inquiry has been recorded.');
  }

  // Runs when admin changes a lead's status dropdown
  function handleStatusChange(id, nextStatus) {
    setLeads((prevLeads) =>
      prevLeads.map((lead) =>
        lead.id === id ? { ...lead, status: nextStatus } : lead
      )
    );
  }

  // Runs when admin adds a follow-up note to the selected lead
  function handleAddNote(e) {
    e.preventDefault();
    if (!selectedLead || !noteText.trim()) return;

    const cleanNote = noteText.trim();
    setLeads((prevLeads) =>
      prevLeads.map((lead) =>
        lead.id === selectedLead.id
          ? { ...lead, notes: [cleanNote, ...lead.notes] }
          : lead
      )
    );
    setNoteText('');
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
            Admin Dashboard ({leads.length})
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
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </label>

            <label>
              Email *
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>

            <label>
              Source
              <select value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="Website">Website</option>
                <option value="Referral">Referral</option>
                <option value="Social Media">Social Media</option>
              </select>
            </label>

            <label>
              Message
              <textarea
                rows="3"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you need..."
              />
            </label>

            <button type="submit">Submit Lead</button>
          </form>
        </main>
      ) : (
        <main className="admin-grid">
          <section className="card">
            <h2>Leads</h2>
            {leads.length === 0 ? (
              <p className="muted">No leads yet.</p>
            ) : (
              <ul className="lead-list">
                {leads.map((lead) => (
                  <li
                    key={lead.id}
                    className={
                      selectedLead?.id === lead.id ? 'lead-item selected' : 'lead-item'
                    }
                  >
                    <div onClick={() => setSelectedLeadId(lead.id)}>
                      <strong>{lead.name}</strong>
                      <div className="muted">{lead.email} • {lead.source}</div>
                      {lead.message && <p className="msg">{lead.message}</p>}
                    </div>

                    <select
                      value={lead.status}
                      onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                    >
                      <option value="new">new</option>
                      <option value="contacted">contacted</option>
                      <option value="converted">converted</option>
                    </select>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <h2>Follow-Up Notes</h2>
            {!selectedLead ? (
              <p className="muted">Select a lead to view or add notes.</p>
            ) : (
              <>
                <p className="muted">
                  Lead: <strong>{selectedLead.name}</strong> ({selectedLead.status})
                </p>

                <form onSubmit={handleAddNote} className="note-form">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="e.g. Called client, sending quote today"
                  />
                  <button type="submit">Add Note</button>
                </form>

                <ul className="notes-list">
                  {selectedLead.notes.map((note, index) => (
                    <li key={index}>{note}</li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </main>
      )}
    </div>
  );
}