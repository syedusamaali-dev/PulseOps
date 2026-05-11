import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Activity, Server, Database, Shield, Zap, Loader2, Plus, ArrowRight } from 'lucide-react';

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
  
  const getSeverityBadge = (sev) => {
    switch(sev) {
      case 'Critical': return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'Med': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'Low': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      default: return 'bg-white/10 text-white/70 border-white/20';
    }
  };

  const getSystemIcon = (sys) => {
    switch(sys) {
      case 'API': return <Zap className="w-4 h-4" />;
      case 'DB': return <Database className="w-4 h-4" />;
      case 'Auth': return <Shield className="w-4 h-4" />;
      default: return <Server className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen font-sans selection:bg-purple-500/30 text-white relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      
      {/* Background Orbs for macOS vibrant effect */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-600/30 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-cyan-600/20 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Header (Glass) */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-black/20 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-purple-500/20 to-cyan-500/20 rounded-xl border border-white/10 shadow-lg shadow-purple-500/10">
              <Activity className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">PulseOps</h1>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-4 py-1.5 bg-white/5 backdrop-blur-md rounded-full border border-white/10 shadow-inner">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-medium text-white/80 tracking-wide">Systems Nominal</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 xl:grid-cols-12 gap-8 relative z-10">
        
        {/* Left Col: Creation & Stats */}
        <div className="xl:col-span-4 space-y-6">
          
          {/* Glass Card: Form */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-7 backdrop-blur-xl shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none"></div>
            
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2 text-white/90">
              <AlertCircle className="w-5 h-5 text-purple-400" />
              Report Incident
            </h2>
            <form onSubmit={createIncident} className="space-y-5 relative">
              <div>
                <label className="block text-xs font-medium text-white/50 uppercase tracking-widest mb-2">Incident Title</label>
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all placeholder:text-white/20 shadow-inner"
                  placeholder="e.g., Database cluster offline"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white/50 uppercase tracking-widest mb-2">Severity</label>
                  <select 
                    value={newSeverity}
                    onChange={e => setNewSeverity(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500/50 shadow-inner appearance-none"
                  >
                    <option className="bg-slate-900">Low</option>
                    <option className="bg-slate-900">Med</option>
                    <option className="bg-slate-900">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/50 uppercase tracking-widest mb-2">System</label>
                  <select 
                    value={newSystem}
                    onChange={e => setNewSystem(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500/50 shadow-inner appearance-none"
                  >
                    <option className="bg-slate-900">API</option>
                    <option className="bg-slate-900">Auth</option>
                    <option className="bg-slate-900">DB</option>
                    <option className="bg-slate-900">Frontend</option>
                  </select>
                </div>
              </div>
              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium py-3 rounded-xl transition-all shadow-lg shadow-purple-900/20 flex items-center justify-center gap-2 group border border-white/10"
              >
                <Plus className="w-4 h-4 group-hover:scale-110 transition-transform" />
                Create Incident
              </button>
            </form>
          </div>
          
          {/* Glass Card: Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col items-center justify-center text-center backdrop-blur-xl shadow-xl">
              <span className="text-4xl font-bold bg-gradient-to-br from-emerald-300 to-emerald-500 bg-clip-text text-transparent">{incidents.filter(i => i.status === 'Resolved').length}</span>
              <span className="text-xs text-white/40 uppercase tracking-widest mt-2 font-medium">Resolved</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col items-center justify-center text-center backdrop-blur-xl shadow-xl">
              <span className="text-4xl font-bold bg-gradient-to-br from-rose-300 to-rose-500 bg-clip-text text-transparent">{incidents.filter(i => i.status === 'Active').length}</span>
              <span className="text-xs text-white/40 uppercase tracking-widest mt-2 font-medium">Active</span>
            </div>
          </div>
        </div>

        {/* Right Col: Incident List */}
        <div className="xl:col-span-8 space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-3xl backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col h-full min-h-[600px]">
            
            {/* Table Header / Filters */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div className="flex gap-2 p-1 bg-black/20 rounded-xl border border-white/5">
                {['All', 'Active', 'Resolved'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`px-5 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === tab ? 'bg-white/10 text-white shadow-sm' : 'text-white/40 hover:text-white/70'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <button onClick={fetchIncidents} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-white/60 hover:text-white transition-all">
                <Loader2 className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Table Content */}
            <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
              {filteredIncidents.length === 0 && !loading && (
                <div className="text-center py-20 text-white/40 flex flex-col items-center justify-center h-full">
                  <Activity className="w-12 h-12 mb-4 opacity-20" />
                  <p className="text-lg">No incidents found.</p>
                </div>
              )}
              
              {filteredIncidents.map(incident => (
                <div key={incident._id} className="group bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-5 transition-all duration-300 relative overflow-hidden">
                  
                  {/* Subtle hover gradient */}
                  <div className="absolute inset-0 bg-gradient-to-r from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

                  <div className="relative z-10 flex flex-col gap-4">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-md flex items-center gap-1.5 shadow-sm ${getSeverityBadge(incident.severity)}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80"></span>
                          {incident.severity}
                        </span>
                        <span className="flex items-center gap-1.5 text-white/50 text-sm bg-black/20 px-3 py-1 rounded-full border border-white/5">
                          {getSystemIcon(incident.system)} {incident.system}
                        </span>
                        <span className="text-xs text-white/30 font-medium">
                          {new Date(incident.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      
                      <button 
                        onClick={() => updateStatus(incident._id, incident.status === 'Active' ? 'Resolved' : 'Active')}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium transition-all border shadow-sm ${incident.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20' : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10 hover:text-white'}`}
                      >
                        {incident.status === 'Active' ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        {incident.status === 'Active' ? 'Mark Resolved' : 'Reopen'}
                      </button>
                    </div>
                    
                    <h3 className="text-lg font-medium text-white/90">{incident.title}</h3>
                    
                    {incident.analysis ? (
                      <div className="mt-2 bg-black/20 border border-purple-500/20 rounded-xl p-5 shadow-inner relative overflow-hidden">
                        {/* Glow effect */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[40px] rounded-full pointer-events-none"></div>
                        
                        <div className="flex items-center gap-2 mb-3">
                          <Zap className="w-4 h-4 text-purple-400" />
                          <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">AI Analysis</span>
                        </div>
                        <p className="text-sm text-white/70 mb-4 leading-relaxed relative z-10">{incident.analysis}</p>
                        
                        <div className="flex items-start gap-3 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 rounded-lg relative z-10">
                          <ArrowRight className="w-4 h-4 mt-0.5 shrink-0" />
                          <div>
                            <span className="font-bold text-xs uppercase tracking-widest mr-2 opacity-80">Remediation:</span> 
                            {incident.remediation}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button 
                        onClick={() => analyzeIncident(incident._id)}
                        disabled={analyzingId === incident._id}
                        className="mt-2 flex w-max items-center gap-2 text-sm text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 px-5 py-2.5 rounded-xl transition-all border border-cyan-500/20 shadow-sm disabled:opacity-50"
                      >
                        {analyzingId === incident._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                        {analyzingId === incident._id ? 'Analyzing Logs...' : 'Generate AI Report'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
