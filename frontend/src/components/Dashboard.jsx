import React from 'react';
import TelemetryChart from './TelemetryChart';
import { AlertTriangle, MapPin, Zap, Activity, Battery, Thermometer, Info } from 'lucide-react';

const Dashboard = ({ telemetry, incidents }) => {
  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'Critical': return 'text-sos-critical';
      case 'Severe': return 'text-sos-severe';
      case 'Moderate': return 'text-sos-moderate';
      case 'Minor': return 'text-sos-minor';
      default: return 'text-sos-normal';
    }
  };

  const getSeverityBg = (severity) => {
    switch(severity) {
      case 'Critical': return 'bg-sos-critical/20 border-sos-critical/50';
      case 'Severe': return 'bg-sos-severe/20 border-sos-severe/50';
      case 'Moderate': return 'bg-sos-moderate/20 border-sos-moderate/50';
      case 'Minor': return 'bg-sos-minor/20 border-sos-minor/50';
      default: return 'bg-sos-normal/20 border-sos-normal/50';
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6 h-full">
      {/* Left Column - Live Telemetry */}
      <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
        
        {/* Status Cards */}
        <div className="grid grid-cols-4 gap-4">
          <div className="glass-panel p-5 flex flex-col gap-2">
            <div className="flex items-center text-slate-400 gap-2 text-sm font-medium">
              <Zap className="w-4 h-4 text-sos-accent" />
              Impact Force
            </div>
            <div className="text-3xl font-bold text-white">
              {telemetry ? telemetry.impact.toFixed(1) : '---'} <span className="text-sm font-normal text-slate-500">g</span>
            </div>
          </div>
          <div className="glass-panel p-5 flex flex-col gap-2">
            <div className="flex items-center text-slate-400 gap-2 text-sm font-medium">
              <Activity className="w-4 h-4 text-sos-accent" />
              Tilt Angle
            </div>
            <div className="text-3xl font-bold text-white">
              {telemetry ? telemetry.tilt.toFixed(1) : '---'} <span className="text-sm font-normal text-slate-500">deg</span>
            </div>
          </div>
          <div className="glass-panel p-5 flex flex-col gap-2">
            <div className="flex items-center text-slate-400 gap-2 text-sm font-medium">
              <Thermometer className="w-4 h-4 text-sos-accent" />
              Speed Drop
            </div>
            <div className="text-3xl font-bold text-white">
              {telemetry ? telemetry.speed_drop.toFixed(1) : '---'} <span className="text-sm font-normal text-slate-500">km/h</span>
            </div>
          </div>
          <div className="glass-panel p-5 flex flex-col gap-2">
            <div className="flex items-center text-slate-400 gap-2 text-sm font-medium">
              <Battery className="w-4 h-4 text-sos-accent" />
              Node Battery
            </div>
            <div className="text-3xl font-bold text-white">
              {telemetry ? telemetry.battery.toFixed(1) : '---'} <span className="text-sm font-normal text-slate-500">%</span>
            </div>
          </div>
        </div>

        {/* Live Chart */}
        <div className="glass-panel p-6 flex-1 flex flex-col min-h-[400px]">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-sos-accent" />
            Live Telemetry Stream
          </h2>
          <div className="flex-1 w-full h-full">
            <TelemetryChart dataPoint={telemetry} />
          </div>
        </div>
      </div>

      {/* Right Column - Alerts & Map Placeholder */}
      <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
        
        {/* Active Alert Widget */}
        {telemetry && telemetry.severity !== 'Normal' ? (
          <div className={`glass-panel p-6 border-2 ${getSeverityBg(telemetry.severity)} animate-pulse-fast`}>
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className={`w-8 h-8 ${getSeverityColor(telemetry.severity)}`} />
              <div>
                <h3 className={`text-xl font-bold ${getSeverityColor(telemetry.severity)} uppercase`}>
                  {telemetry.severity} ALERT DETECTED
                </h3>
                <p className="text-sm text-slate-300">Awaiting rider confirmation...</p>
              </div>
            </div>
            <div className="space-y-2 mt-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Device ID</span>
                <span className="font-mono text-white">{telemetry.device_id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">GPS Location</span>
                <span className="font-mono text-white text-right">
                  {telemetry.location.lat.toFixed(4)},<br/>{telemetry.location.lng.toFixed(4)}
                </span>
              </div>
            </div>
            <button className="w-full mt-6 py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold tracking-wide shadow-lg transition-colors">
              DISPATCH EMERGENCY SERVICES
            </button>
          </div>
        ) : (
          <div className="glass-panel p-6 flex flex-col items-center justify-center text-center text-slate-500 border-dashed min-h-[250px]">
            <ShieldAlert className="w-12 h-12 mb-3 opacity-20" />
            <p className="font-medium">No Active Alerts</p>
            <p className="text-sm mt-1">Monitoring all connected rider nodes</p>
          </div>
        )}

        {/* Incident History */}
        <div className="glass-panel p-6 flex-1 flex flex-col">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-sos-accent" />
            Recent Incidents
          </h2>
          <div className="overflow-y-auto pr-2 space-y-3 flex-1 max-h-[400px]">
            {incidents.length > 0 ? incidents.map((inc, i) => (
              <div key={i} className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50 hover:bg-slate-800 transition-colors cursor-pointer">
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${getSeverityBg(inc.severity)} ${getSeverityColor(inc.severity)}`}>
                    {inc.severity}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {new Date(inc.timestamp * 1000 || Date.now()).toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-300">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  {inc.location?.lat.toFixed(4)}, {inc.location?.lng.toFixed(4)}
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-700/50 text-xs">
                  <div>Impact: <span className="text-white font-mono">{inc.impact.toFixed(0)}</span></div>
                  <div>Tilt: <span className="text-white font-mono">{inc.tilt.toFixed(0)}°</span></div>
                </div>
              </div>
            )) : (
              <div className="text-center text-slate-500 py-8 text-sm">
                No recent incidents logged.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
