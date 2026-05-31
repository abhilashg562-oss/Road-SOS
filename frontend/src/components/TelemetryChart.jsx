import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const TelemetryChart = ({ dataPoint }) => {
  const [data, setData] = useState([]);

  useEffect(() => {
    if (dataPoint) {
      setData(prevData => {
        const newData = [...prevData, {
          time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: "numeric", minute: "numeric", second: "numeric" }),
          impact: dataPoint.impact,
          tilt: dataPoint.tilt * 100 // Scale tilt for visibility on same chart
        }];
        // Keep last 30 data points
        if (newData.length > 30) {
          return newData.slice(newData.length - 30);
        }
        return newData;
      });
    }
  }, [dataPoint]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
        <XAxis 
          dataKey="time" 
          stroke="#64748b" 
          tick={{ fill: '#64748b', fontSize: 12 }} 
          tickMargin={10}
        />
        <YAxis 
          stroke="#64748b" 
          tick={{ fill: '#64748b', fontSize: 12 }}
          tickFormatter={(value) => value >= 1000 ? `${(value/1000).toFixed(1)}k` : value}
        />
        <Tooltip 
          contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f1f5f9' }}
          itemStyle={{ color: '#f1f5f9' }}
        />
        <Legend wrapperStyle={{ paddingTop: '20px' }} />
        <Line 
          type="monotone" 
          dataKey="impact" 
          name="Impact Force (g)"
          stroke="#38bdf8" 
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 6, fill: '#38bdf8', stroke: '#0f172a', strokeWidth: 2 }}
          isAnimationActive={false}
        />
        <Line 
          type="monotone" 
          dataKey="tilt" 
          name="Tilt Angle (x100 deg)"
          stroke="#f43f5e" 
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 6, fill: '#f43f5e', stroke: '#0f172a', strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default TelemetryChart;
