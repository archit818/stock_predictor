import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { TrendingUp, TrendingDown, RefreshCw, Activity, Info, BarChart3, Clock, Database, BrainCircuit } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const API_BASE = "http://localhost:8000";

function App() {
  const [data, setData] = useState({ market: [], news: [], predictions: [], metrics: null });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [explanation, setExplanation] = useState("");

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API_BASE}/dashboard-data`);
      setData(res.data);
      if (res.data.predictions && res.data.predictions.length > 0) {
        setPrediction(res.data.predictions[0]);
      }
      const expRes = await axios.get(`${API_BASE}/explain`);
      setExplanation(expRes.data.explanation);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAction = async (endpoint, method = 'post') => {
    setActionLoading(true);
    try {
      if (method === 'post') {
        await axios.post(`${API_BASE}${endpoint}`);
      } else {
        const res = await axios.get(`${API_BASE}${endpoint}`);
        if (endpoint === '/predict') setPrediction(res.data);
      }
      await fetchData();
    } catch (err) {
      alert(`Operation failed: ${err.response?.data?.detail || err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const marketLabels = data.market.map(m => new Date(m.date).toLocaleDateString());

  const priceChartData = {
    labels: marketLabels,
    datasets: [{
      label: 'NIFTYBEES Close Price',
      data: data.market.map(m => m.close),
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.3,
    }]
  };

  const indicatorChartData = {
    labels: marketLabels,
    datasets: [
      {
        label: 'SMA20',
        data: data.market.map(m => m.sma20),
        borderColor: '#fbbf24',
        borderDash: [5, 5],
        fill: false,
      },
      {
        label: 'SMA50',
        data: data.market.map(m => m.sma50),
        borderColor: '#f87171',
        borderDash: [5, 5],
        fill: false,
      }
    ]
  };

  const rsiChartData = {
    labels: marketLabels,
    datasets: [{
      label: 'RSI (14)',
      data: data.market.map(m => m.rsi),
      borderColor: '#a855f7',
      backgroundColor: 'rgba(168, 85, 247, 0.1)',
      fill: true,
    }]
  };

  const sentimentData = {
    labels: data.news.slice(0, 10).map(n => new Date(n.published_at).toLocaleDateString()),
    datasets: [{
      label: 'News Sentiment Score',
      data: data.news.slice(0, 10).map(n => n.sentiment_score),
      backgroundColor: data.news.slice(0, 10).map(n => n.sentiment_score >= 0 ? 'rgba(34, 197, 94, 0.6)' : 'rgba(239, 68, 68, 0.6)'),
    }]
  };

  const importanceData = data.metrics ? {
    labels: Object.keys(data.metrics.feature_importance),
    datasets: [{
      label: 'Feature Importance',
      data: Object.values(data.metrics.feature_importance),
      backgroundColor: '#6366f1',
    }]
  } : null;

  return (
    <div className="min-h-screen w-full bg-[#0f172a] text-slate-200 p-4 md:p-8 font-sans">
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <BrainCircuit className="text-blue-500" /> NIFTY 50 AI Intelligence
          </h1>
          <p className="text-slate-400 mt-1">Ticker: NIFTYBEES.NS | Hybrid ML Prediction System</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => handleAction('/ingest')}
            disabled={actionLoading}
            className="btn-secondary flex items-center gap-2"
          >
            <Database size={18} /> Ingest Data
          </button>
          <button
            onClick={() => handleAction('/train')}
            disabled={actionLoading}
            className="btn-primary flex items-center gap-2"
          >
            <Activity size={18} className={actionLoading ? "animate-spin" : ""} /> Train Model
          </button>
          <button
            onClick={() => handleAction('/predict', 'get')}
            disabled={actionLoading}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-all transform active:scale-95"
          >
            <RefreshCw size={18} className={actionLoading ? "animate-spin" : ""} /> Refresh Prediction
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Prediction Card */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="card bg-gradient-to-br from-slate-800 to-slate-900 border-blue-500/30">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-blue-400">
              <Clock size={20} /> Next-Day Prediction
            </h2>
            {prediction ? (
              <div className="text-center py-6">
                <div className={`text-6xl font-black mb-2 flex items-center justify-center gap-2 ${prediction.predicted_direction === 'Bullish' ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {prediction.predicted_direction === 'Bullish' ? <TrendingUp size={60} /> : <TrendingDown size={60} />}
                  {prediction.predicted_direction}
                </div>
                <div className="text-2xl font-semibold text-slate-300">
                  Confidence: {prediction.confidence.toFixed(1)}%
                </div>
                <div className="mt-6 p-3 bg-slate-700/50 rounded-lg text-sm text-left">
                  <span className="text-slate-400 block mb-1">Key Factors:</span>
                  <div className="flex flex-wrap gap-2">
                    {prediction.key_features?.map((f, i) => (
                      <span key={i} className="bg-blue-500/20 text-blue-300 px-2 py-1 rounded text-xs">{f}</span>
                    )) || <span className="text-xs italic">Calculating...</span>}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 italic">
                No prediction available. Please train the model.
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-purple-400">
              <BarChart3 size={20} /> Model Metrics
            </h2>
            {data.metrics ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-slate-700/30 rounded-lg">
                  <span>Accuracy</span>
                  <span className="text-lg font-bold text-emerald-400">{(data.metrics.accuracy * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-700/30 rounded-lg">
                  <span>Precision</span>
                  <span className="text-lg font-bold text-blue-400">{(data.metrics.precision * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-700/30 rounded-lg">
                  <span>Recall</span>
                  <span className="text-lg font-bold text-purple-400">{(data.metrics.recall * 100).toFixed(1)}%</span>
                </div>
                <div className="h-48 mt-4">
                  {importanceData && <Bar data={importanceData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 italic text-sm">
                Train model to see performance metrics.
              </div>
            )}
          </div>
        </div>

        {/* Charts & Details */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center justify-between">
              <span>Price Trend & Moving Averages</span>
              <span className="text-xs bg-slate-700 px-2 py-1 rounded">Daily</span>
            </h2>
            <div className="h-64">
              <Line
                data={{
                  ...priceChartData,
                  datasets: [...priceChartData.datasets, ...indicatorChartData.datasets]
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: { y: { grid: { color: 'rgba(255,255,255,0.05)' } }, x: { grid: { display: false } } }
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h2 className="text-lg font-bold mb-4">RSI (14)</h2>
              <div className="h-48">
                <Line data={rsiChartData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
            </div>
            <div className="card">
              <h2 className="text-lg font-bold mb-4">Sentiment Trend</h2>
              <div className="h-48">
                <Bar data={sentimentData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
            </div>
          </div>

          <div className="card bg-blue-900/10 border-blue-900/30">
            <h2 className="text-lg font-bold mb-2 flex items-center gap-2 text-blue-400">
              <Info size={18} /> System Logic
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed italic">
              "{explanation}"
            </p>
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto mt-12 text-center text-slate-600 text-xs border-t border-slate-800 pt-6 mb-8">
        NIFTY 50 AI Financial Intelligence System Prototype | Developed with FastAPI, XGBoost, and FinBERT
      </footer>
    </div>
  );
}

export default App;
