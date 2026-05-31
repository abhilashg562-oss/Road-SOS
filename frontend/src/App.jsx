import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import { ShieldAlert, SignalHigh, Activity } from 'lucide-react';

function App() {
  const [telemetry, setTelemetry] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Connect to Backend WebSocket
    const ws = new WebSocket('ws://localhost:8000/ws');
    
    ws.onopen = () => {
      setConnected(true);
      console.log('Connected to WebSocket');
    };
    
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'telemetry') {
        setTelemetry(msg.data);
        if (msg.data.severity !== 'Normal') {
          setIncidents(prev => [msg.data, ...prev].slice(0, 10)); // keep last 10 incidents
        }
      } else if (msg.type === 'status') {
        console.log("Status update:", msg.data);
      }
    };
    
    ws.onclose = () => {
      setConnected(false);
      console.log('Disconnected from WebSocket');
    };

    // Fetch initial incidents
    fetch('http://localhost:8000/api/incidents')
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) setIncidents(data);
      })
      .catch(err => console.error("Error fetching incidents", err));

    return () => {
      ws.close();
    };
  }, []);

  return (
    <div className="min-h-screen bg-sos-dark p-6 flex flex-col font-sans">
      <header className="flex items-center justify-between pb-6 mb-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sos-panel rounded-lg border border-slate-700">
            <ShieldAlert className="text-sos-accent w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-wide">Road<span className="text-sos-accent">SoS</span></h1>
            <p className="text-sm text-slate-400 font-medium tracking-wider uppercase">Command Center</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-slate-400" />
            <span className="text-sm text-slate-300">Live AI Analysis Active</span>
          </div>
          <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border ${connected ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
            <SignalHigh className={`w-4 h-4 ${connected ? 'animate-pulse' : ''}`} />
            <span className="text-sm font-semibold">{connected ? 'System Online' : 'Connecting...'}</span>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Dashboard telemetry={telemetry} incidents={incidents} />
      </main>
    </div>
  );
}

export default App;
