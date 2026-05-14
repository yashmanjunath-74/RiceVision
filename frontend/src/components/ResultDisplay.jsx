import React from 'react';
import { ArrowUpRight, RefreshCcw, Quote } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function ResultDisplay({ result, imagePreview, onReset, isMock }) {
  // Extract chart data
  const chartData = Object.keys(result.all_confidences).map(key => ({
    name: key.split(' ')[0], // Just use the English part for the chart
    confidence: Math.round(result.all_confidences[key] * 100)
  })).sort((a, b) => b.confidence - a.confidence);

  return (
    <div className="results-container">
      {/* Image Frame Card */}
      <div className="result-card p-4">
        <div className="preview-container mb-0" style={{ marginBottom: 0 }}>
          <img src={imagePreview} alt="Analyzed" className="preview-image" style={{ height: '240px' }} />
          <div className="circle-btn" onClick={onReset} title="Scan another image">
            <ArrowUpRight size={20} />
          </div>
        </div>
      </div>

      {/* Quote/Result Data Card */}
      <div className="result-card">
        <div className="text-gray-300 mb-2">
          <Quote size={28} style={{ color: '#d1d5db', transform: 'scaleX(-1)' }} />
        </div>
        
        <div className="result-header">
          <div className="result-label">Detected Variety</div>
          <div className="result-class">{result.class}</div>
          <div className="text-gray-500 font-medium">
            Confidence: <span style={{ color: 'var(--green-main)' }}>{(result.confidence * 100).toFixed(1)}%</span>
          </div>
        </div>

        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 0, left: 10, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} width={80} />
              <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="confidence" radius={[0, 4, 4, 0]} barSize={12}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? 'var(--green-main)' : '#e5e7eb'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="action-buttons">
          <button className="btn btn-primary" onClick={onReset}>
            <RefreshCcw size={18} /> Process Another Grain
          </button>
        </div>
        
        {isMock && (
          <div className="mt-4 p-2 bg-yellow-50 text-yellow-800 text-xs rounded border border-yellow-200 text-center">
            Mock Prediction Active. Backend requires true model weights.
          </div>
        )}
      </div>
    </div>
  );
}

export default ResultDisplay;
