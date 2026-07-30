import { useState, useEffect } from 'react';
import { ShieldAlert, CheckCircle, Activity, Globe, LogOut, ShieldCheck, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [scanInput, setScanInput] = useState('');
  const [scanType, setScanType] = useState('URL');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('ag_access')) {
      navigate('/login');
    } else {
      fetchHistory();
    }
  }, [navigate]);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('ag_access');
      const res = await axios.get('http://127.0.0.1:8000/api/history/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to load history", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ag_access');
    navigate('/login');
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const token = localStorage.getItem('ag_access');
      const payload = { text: scanInput, scan_type: scanType };
      
      const res = await axios.post('http://127.0.0.1:8000/api/scan/', payload, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setResult(res.data);
      // Refresh history immediately after a scan
      fetchHistory();
    } catch (err: any) {
      if (err.response?.status === 401) {
        handleLogout();
      }
      setResult({ verdict: 'error', risk_score: 0, findings: { error: 'Network issue or invalid token' } });
    }
    setLoading(false);
  };

  const getPlaceholder = () => {
    switch(scanType) {
      case 'URL': return "Enter URL / Website to scan...";
      case 'TEXT': return "Paste Email or Message body here...";
      case 'CALL': return "Enter Phone Number (e.g. +1 555 0100)";
      case 'AUDIO': return "Upload or paste Voice Message link / hash...";
      case 'VIDEO': return "Upload or paste Video Call link / deepfake hash...";
      default: return "";
    }
  };

  // KPIs
  const totalScans = history.length;
  const threatsDetected = history.filter(h => h.risk_score > 30).length; // Warning or above
  const safeLinks = totalScans - threatsDetected;
  const avgConfidence = totalScans > 0 ? (history.reduce((acc, curr) => acc + curr.risk_score, 0) / totalScans).toFixed(1) : 0;

  // Chart Data: True Threat Distribution by Vector
  const typeData = [
    { name: 'URL Links', value: history.filter(h => h.scan_type === 'URL').length, color: '#8b5cf6' }, // Purple
    { name: 'Text / SMS', value: history.filter(h => h.scan_type === 'TEXT').length, color: '#3b82f6' }, // Blue
    { name: 'Audio / Voice', value: history.filter(h => h.scan_type === 'AUDIO').length, color: '#f59e0b' }, // Amber
    { name: 'Phone Calls', value: history.filter(h => h.scan_type === 'CALL').length, color: '#10b981' }, // Emerald
    { name: 'Video / Deepfake', value: history.filter(h => h.scan_type === 'VIDEO').length, color: '#ef4444' }, // Red
  ].filter(d => d.value > 0); // Hide empty slices

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-6 font-sans">
      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/50">
            <ShieldCheck className="text-blue-400 w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wide">PhishGuard <span className="text-blue-400 text-sm tracking-normal">Enterprise</span></h1>
        </div>
        <div className="flex gap-4 items-center">
          <div className="px-4 py-2 bg-slate-800 rounded-full border border-slate-700 flex items-center gap-2 text-sm text-slate-300 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            System Online
          </div>
          <button onClick={handleLogout} className="px-4 py-2 bg-slate-800 rounded-lg border border-slate-700 flex items-center gap-2 hover:bg-slate-700 transition-colors shadow-sm text-sm">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </header>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-panel p-5 flex flex-col justify-center border-l-4 border-l-slate-600">
          <p className="text-slate-400 text-sm font-medium mb-1">Total Scans Originated</p>
          <div className="flex items-end gap-3"><span className="text-3xl font-bold text-white">{totalScans}</span></div>
        </div>
        <div className="glass-panel p-5 flex flex-col justify-center border-l-4 border-l-red-500">
          <p className="text-slate-400 text-sm font-medium mb-1">Threats / Warnings</p>
          <div className="flex items-end gap-3"><span className="text-3xl font-bold text-red-500">{threatsDetected}</span></div>
        </div>
        <div className="glass-panel p-5 flex flex-col justify-center border-l-4 border-l-blue-400">
          <p className="text-slate-400 text-sm font-medium mb-1">Safe Entities</p>
          <div className="flex items-end gap-3"><span className="text-3xl font-bold text-blue-400">{safeLinks}</span></div>
        </div>
        <div className="glass-panel p-5 flex flex-col justify-center border-l-4 border-l-yellow-500">
          <p className="text-slate-400 text-sm font-medium mb-1">Avg Risk Confidence</p>
          <div className="flex items-end gap-3"><span className="text-3xl font-bold text-white">{avgConfidence}%</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Main Scanner Column */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="glass-panel p-6 shadow-lg">
            <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-white">
              <Globe className="text-blue-400 w-5 h-5" /> Threat Inspector
            </h2>
            <form onSubmit={handleScan} className="space-y-4">
              <div className="flex gap-4 flex-wrap sm:flex-nowrap">
                <select 
                  className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none min-w-[150px]"
                  value={scanType}
                  onChange={(e) => {
                    setScanType(e.target.value);
                    setResult(null);
                    setScanInput('');
                  }}
                >
                  <option value="URL">URL Link</option>
                  <option value="TEXT">Message / Email</option>
                  <option value="CALL">Phone Call</option>
                  <option value="AUDIO">Audio Deepfake</option>
                  <option value="VIDEO">Video Hash</option>
                </select>
                <input 
                  type="text" 
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none placeholder-slate-500"
                  placeholder={getPlaceholder()}
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  required
                />
                <button 
                  type="submit" 
                  disabled={loading}
                  className="bg-blue-600 text-white font-medium px-6 py-3 rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-50 shadow-md"
                >
                  {loading ? 'Analyzing...' : 'Inspect Data'}
                </button>
              </div>
            </form>

            {/* Scan Result */}
            {result && (
              <div className={`mt-6 p-5 rounded-xl border ${result.verdict === 'dangerous' ? 'bg-red-500/10 border-red-500/50 text-red-100' : result.verdict === 'warning' ? 'bg-yellow-500/10 border-yellow-500/50 text-yellow-100' : 'bg-blue-500/10 border-blue-500/50 text-blue-100'} transition-all duration-300`}>
                <div className="flex items-center gap-4 mb-4">
                  {result.verdict === 'dangerous' ? <ShieldAlert className="text-red-500 w-10 h-10" /> : 
                   result.verdict === 'warning' ? <AlertTriangle className="text-yellow-500 w-10 h-10" /> : 
                   <CheckCircle className="text-blue-400 w-10 h-10" />}
                  <div>
                    <h3 className="text-xl font-bold uppercase tracking-wide">
                      {result.verdict === 'dangerous' ? 'Critical Threat Detected' : result.verdict === 'warning' ? 'Suspicious Content' : 'Safe to Proceed'}
                    </h3>
                    <p className="opacity-80 text-sm mt-1">Calculated Risk Score: <span className="font-bold">{result.risk_score}%</span></p>
                  </div>
                </div>
                
                {Object.keys(result.findings || {}).length > 0 && (
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <h4 className="text-xs uppercase tracking-wider opacity-60 mb-3 font-semibold">Engine Findings Log</h4>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(result.findings).map(([key, val]: any) => {
                        let displayVal = val;
                        if (typeof val === 'object' && val !== null) {
                           displayVal = JSON.stringify(val);
                        }
                        return (val !== 0 && val !== false && val !== '') ? (
                          <span key={key} className="text-xs bg-slate-900/50 px-3 py-1.5 rounded-md border border-white/10 shadow-sm text-slate-300">
                            <span className="opacity-70 mr-1">{key.replace(/_/g, ' ')}:</span> {displayVal.toString()}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Analytics Column */}
        <div className="flex flex-col gap-6">
          <div className="glass-panel p-6 shadow-lg h-full min-h-[300px]">
            <h3 className="text-md font-semibold mb-2 text-slate-200">Scan Activity Distribution</h3>
            <p className="text-xs text-slate-400 mb-4">Volume of scans processed by Vector Type</p>
            {typeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={typeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
                <div className="w-full height-[200px] flex items-center justify-center text-slate-500 mt-10">No scan data yet.</div>
            )}
            
            <div className="flex flex-wrap justify-center gap-3 mt-4 pointer-events-none">
                {typeData.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                        <span className="text-xs text-slate-300">{entry.name}</span>
                    </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="glass-panel p-6 shadow-lg">
        <h3 className="text-md font-semibold mb-4 text-white">Recent Security Logs</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="text-xs uppercase bg-slate-900/50 text-slate-400 border-b border-slate-700">
              <tr>
                <th className="px-4 py-3 font-medium rounded-tl-lg">Timestamp</th>
                <th className="px-4 py-3 font-medium">Target</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Risk Score</th>
                <th className="px-4 py-3 font-medium rounded-tr-lg">Verdict</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">No scans recorded yet. Verify your token or initiate a scan above.</td>
                </tr>
              ) : (
                history.slice(0, 10).map((log, i) => {
                  const riskColor = log.risk_score > 70 ? 'text-red-400' : log.risk_score > 30 ? 'text-yellow-400' : 'text-blue-400';
                  const dateOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
                  const date = new Date(log.timestamp).toLocaleString(undefined, dateOptions);
                  const targetSnippet = log.input_text.length > 50 ? log.input_text.substring(0, 50) + '...' : log.input_text;
                  
                  return (
                    <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap opacity-70">{date}</td>
                      <td className="px-4 py-3 font-mono text-xs">{targetSnippet}</td>
                      <td className="px-4 py-3"><span className="bg-slate-700 px-2 py-1 rounded text-xs tracking-wider">{log.scan_type}</span></td>
                      <td className={`px-4 py-3 font-bold ${riskColor}`}>{log.risk_score}%</td>
                      <td className="px-4 py-3">
                        {log.risk_score > 70 ? (
                          <span className="px-2 py-1 bg-red-500/10 text-red-400 rounded-full text-xs font-medium border border-red-500/20 shadow-sm">Blocked</span>
                        ) : log.risk_score > 30 ? (
                           <span className="px-2 py-1 bg-yellow-500/10 text-yellow-400 rounded-full text-xs font-medium border border-yellow-500/20 shadow-sm">Warning</span>
                        ) : (
                           <span className="px-2 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-medium border border-blue-500/20 shadow-sm">Clean</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
