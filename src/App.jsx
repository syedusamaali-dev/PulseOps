import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Activity, Server, Database, Shield, Zap, Loader2 } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(false);
  const [analyzingId, setAnalyzingId] = useState(null);

  const [newTitle, setNewTitle] = useState('');
  const [newSeverity, setNewSeverity] = useState('Low');
  const [newSystem, setNewSystem] = useState('API');

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/incidents`);
      const data = await res.json();
      setIncidents(data);
    } catch (err) {
      console.error('Error fetching incidents:', err);
    } finally {
      setLoading(false);
    }
  };

  const createIncident = async (e) => {
    e.preventDefault();
    if (!newTitle) return;
    try {
      const res = await fetch(`${API_BASE}/incidents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, severity: newSeverity, system: newSystem })
      });
      const data = await res.json();
      setIncidents([data, ...incidents]);
      setNewTitle('');
    } catch (err) {
      console.error('Error creating incident:', err);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE}/incidents/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const updated = await res.json();
      setIncidents(incidents.map(inc => inc._id === id ? updated : inc));
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const analyzeIncident = async (id) => {
    setAnalyzingId(id);
    try {
      const res = await fetch(`${API_BASE}/incidents/${id}/analyze`, { method: 'POST' });
      const updated = await res.json();
      if (updated.error) {
        alert("AI Error: " + updated.error);
      } else {
        setIncidents(incidents.map(inc => inc._id === id ? updated : inc));
      }
    } catch (err) {
      console.error('Error analyzing incident:', err);
      alert("Failed to analyze incident.");
    } finally {
      setAnalyzingId(null);
    }
  };

  const filteredIncidents = incidents.filter(inc => filter === 'All' || inc.status === filter);

  const getSeverityColor = (sev) => {
    switch (sev) {
      case 'Critical': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      case 'Med': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'Low': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  };

  const getSystemIcon = (sys) => {
    switch (sys) {
      case 'API': return <Zap className="w-4 h-4" />;
      case 'DB': return <Database className="w-4 h-4" />;
      case 'Auth': return <Shield className="w-4 h-4" />;
      default: return <Server className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-cyan-500/30">
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
              <Activity className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">PulseOps</h1>
              <p className="text-sm text-slate-400">AI-Powered Infrastructure Dashboard</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700/50">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-sm font-medium">Systems Nominal</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

        <div className="space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 backdrop-blur-sm shadow-xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-indigo-400" />
              Report Incident
            </h2>
            <form onSubmit={createIncident} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                  placeholder="e.g., High latency in API Gateway"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Severity</label>
                  <select
                    value={newSeverity}
                    onChange={e => setNewSeverity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-cyan-500"
                  >
                    <option>Low</option>
                    <option>Med</option>
                    <option>Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">System</label>
                  <select
                    value={newSystem}
                    onChange={e => setNewSystem(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-cyan-500"
                  >
                    <option>API</option>
                    <option>Auth</option>
                    <option>DB</option>
                    <option>Frontend</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-2 rounded-lg transition-colors shadow-lg shadow-indigo-500/20"
              >
                Create Incident
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-lg">
              <span className="text-3xl font-bold text-emerald-400">{incidents.filter(i => i.status === 'Resolved').length}</span>
              <span className="text-xs text-slate-400 uppercase tracking-wider mt-1">Resolved</span>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-lg">
              <span className="text-3xl font-bold text-rose-400">{incidents.filter(i => i.status === 'Active').length}</span>
              <span className="text-xs text-slate-400 uppercase tracking-wider mt-1">Active</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex gap-2">
              {['All', 'Active', 'Resolved'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${filter === tab ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-sm shadow-cyan-500/20' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button onClick={fetchIncidents} className="text-slate-400 hover:text-cyan-400 transition-colors">
              <Loader2 className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="space-y-4">
            {filteredIncidents.length === 0 && !loading && (
              <div className="text-center py-12 text-slate-500 border border-dashed border-slate-800 rounded-xl">
                No incidents found matching criteria.
              </div>
            )}

            {filteredIncidents.map(incident => (
              <div key={incident._id} className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors group shadow-lg backdrop-blur-sm">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-semibold border flex items-center gap-1.5 ${getSeverityColor(incident.severity)}`}>
                      {incident.severity}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-400 text-sm">
                      {getSystemIcon(incident.system)} {incident.system}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(incident.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <button
                    onClick={() => updateStatus(incident._id, incident.status === 'Active' ? 'Resolved' : 'Active')}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors ${incident.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border border-slate-700'}`}
                  >
                    {incident.status === 'Active' ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                    {incident.status === 'Active' ? 'Mark Resolved' : 'Reopen'}
                  </button>
                </div>

                <h3 className="text-lg font-medium text-slate-200 mb-4">{incident.title}</h3>

                {incident.analysis ? (
                  <div className="bg-slate-950/50 border border-cyan-900/30 rounded-lg p-4 mb-2 shadow-inner">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">AI Root Cause & Remediation</span>
                    </div>
                    <p className="text-sm text-slate-300 mb-3 leading-relaxed">{incident.analysis}</p>
                    <div className="text-sm text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-3 py-2 rounded">
                      <span className="font-semibold text-xs uppercase tracking-wider mr-2">Fix:</span>
                      {incident.remediation}
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => analyzeIncident(incident._id)}
                    disabled={analyzingId === incident._id}
                    className="flex items-center gap-2 text-sm text-cyan-400 bg-cyan-400/10 hover:bg-cyan-400/20 px-4 py-2 rounded-lg transition-colors border border-cyan-400/20 w-max"
                  >
                    {analyzingId === incident._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                    {analyzingId === incident._id ? 'Analyzing Logs...' : 'Run AI Incident Analysis'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
