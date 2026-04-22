import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Settings, 
  RefreshCw, 
  Grid, 
  BarChart3, 
  Share2, 
  Info,
  Maximize2,
  ChevronRight,
  Database
} from 'lucide-react';
import ForceGraph2D from 'react-force-graph-2d';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { pageRank } from '../utils/pagerank';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const FAB_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const DEFAULT_MATRIX = [
  [0, 1, 0, 0],
  [0, 0, 0, 0],
  [0, 1, 0, 1],
  [0, 0, 1, 0]
];

const PageRankVisualizer = () => {
  const [matrixText, setMatrixText] = useState(JSON.stringify(DEFAULT_MATRIX, null, 2));
  const [matrix, setMatrix] = useState(DEFAULT_MATRIX);
  const [ranks, setRanks] = useState([]);
  const [damping, setDamping] = useState(0.85);
  const [activeTab, setActiveTab] = useState('graph');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 400 });

  useEffect(() => {
    if (containerRef.current) {
      const { clientWidth } = containerRef.current;
      setDimensions({ width: clientWidth, height: 450 });
    }
    
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth } = containerRef.current;
        setDimensions({ width: clientWidth, height: 450 });
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const calculate = () => {
    try {
      const parsed = JSON.parse(matrixText);
      if (!Array.isArray(parsed) || !Array.isArray(parsed[0])) {
        alert("Invalid matrix format. Must be a 2D array.");
        return;
      }
      setMatrix(parsed);
      const res = pageRank(parsed, damping);
      setRanks(res);
    } catch (e) {
      alert("Error parsing matrix: " + e.message);
    }
  };

  useEffect(() => {
    calculate();
  }, [damping]);

  const graphData = useMemo(() => {
    const nodes = matrix.map((_, i) => ({ 
      id: i + 1, 
      name: `Node ${i + 1}`,
      val: (ranks[i] || 0.1) * 100 // Scale node size by pagerank
    }));
    
    const links = [];
    matrix.forEach((row, rowIndex) => {
      row.forEach((val, colIndex) => {
        if (val !== 0) {
          // In PageRank matrix notation used in the Python script:
          // matrix[i][j] rank of j contributed to i.
          // So j -> i
          links.push({ source: colIndex + 1, target: rowIndex + 1 });
        }
      });
    });
    
    return { nodes, links };
  }, [matrix, ranks]);

  const chartData = {
    labels: matrix.map((_, i) => `Node ${i + 1}`),
    datasets: [
      {
        label: 'PageRank Score',
        data: ranks,
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
              <Share2 className="text-blue-600 w-10 h-10" />
              PageRank <span className="text-blue-600">Visualizer</span>
            </h1>
            <p className="text-slate-500 mt-2 font-medium">Professional matrix analysis and graph visualization tool</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="glass-card px-4 py-2 flex items-center gap-2 hover:bg-slate-100 transition-colors font-semibold"
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
            <button 
              onClick={calculate}
              className="bg-blue-600 text-white px-6 py-2 rounded-xl shadow-lg shadow-blue-200 flex items-center gap-2 hover:bg-blue-700 transition-all font-bold"
            >
              <Play className="w-4 h-4 fill-current" />
              Run Analysis
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar - Controls */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-4 space-y-6"
          >
            <section className="glass-card p-6">
              <div className="flex items-center gap-2 mb-4 text-slate-800">
                <Grid className="w-5 h-5 text-blue-500" />
                <h2 className="text-xl font-bold">Adjacency Matrix</h2>
              </div>
              <textarea 
                value={matrixText}
                onChange={(e) => setMatrixText(e.target.value)}
                className="w-full h-64 font-mono text-sm bg-slate-900 text-green-400 p-4 rounded-xl shadow-inner outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="[[0, 1], [1, 0]]"
              />
              <div className="mt-4 flex gap-2">
                <button 
                  onClick={() => setMatrixText(JSON.stringify(DEFAULT_MATRIX, null, 2))}
                  className="flex-1 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-sm font-semibold border border-slate-200"
                >
                  Load Example 1
                </button>
                <button 
                  onClick={() => setMatrixText(JSON.stringify([
                    [0, 0, 1, 0, 0, 0, 0, 0],
                    [1, 0, 0, 1, 0, 0, 0, 0],
                    [1, 0, 0, 0, 0, 0, 0, 0],
                    [1, 1, 1, 0, 0, 0, 0, 0],
                    [0, 1, 0, 0, 0, 1, 0, 0],
                    [0, 0, 0, 0, 0, 0, 1, 1],
                    [0, 0, 0, 1, 1, 0, 0, 1],
                    [0, 0, 0, 0, 0, 1, 0, 0]
                  ], null, 2))}
                  className="flex-1 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-sm font-semibold border border-slate-200"
                >
                  Load Example 2
                </button>
              </div>
            </section>

            <section className="glass-card p-6">
              <div className="flex items-center gap-2 mb-4 text-slate-800">
                <Settings className="w-5 h-5 text-blue-500" />
                <h2 className="text-xl font-bold">Parameters</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-slate-600 block mb-2">Damping Factor (d): {damping}</label>
                  <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.01" 
                    value={damping} 
                    onChange={(e) => setDamping(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>Low Surfing</span>
                    <span>Standard (0.85)</span>
                    <span>High Surfing</span>
                  </div>
                </div>
              </div>
            </section>
          </motion.div>

          {/* Main Display */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-8 flex flex-col gap-6"
          >
            {/* Tabs */}
            <div className="glass-card p-1 flex gap-1 self-start">
              {[
                { id: 'graph', label: 'Network Graph', icon: Share2 },
                { id: 'rank', label: 'Rankings', icon: BarChart3 },
                { id: 'matrix', label: 'Heatmap', icon: Grid }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold transition-all ${
                    activeTab === tab.id 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Visualization Container */}
            <div className="glass-card overflow-hidden flex-grow min-h-[500px] flex flex-col" ref={containerRef}>
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white/50">
                <span className="font-bold text-slate-700 uppercase tracking-widest text-xs">Primary View</span>
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
              </div>

              <div className="flex-grow relative">
                <AnimatePresence mode="wait">
                  {activeTab === 'graph' && (
                    <motion.div 
                      key="graph"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="w-full h-full"
                    >
                      <ForceGraph2D
                        graphData={graphData}
                        width={dimensions.width}
                        height={dimensions.height}
                        nodeLabel="name"
                        nodeColor={() => "#3b82f6"}
                        linkColor={() => "#cbd5e1"}
                        linkDirectionalArrowLength={6}
                        linkDirectionalArrowRelPos={1}
                        nodeCanvasObject={(node, ctx, globalScale) => {
                          const label = node.name;
                          const fontSize = 12 / globalScale;
                          ctx.font = `${fontSize}px Inter, sans-serif`;
                          const textWidth = ctx.measureText(label).width;
                          const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2);

                          ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                          ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y - bckgDimensions[1] / 2, ...bckgDimensions);

                          ctx.textAlign = 'center';
                          ctx.textBaseline = 'middle';
                          ctx.fillStyle = '#1e293b';
                          ctx.fillText(label, node.x, node.y);
                          
                          // Draw circle around
                          ctx.beginPath();
                          ctx.arc(node.x, node.y, 5 / globalScale, 0, 2 * Math.PI, false);
                          ctx.strokeStyle = '#3b82f6';
                          ctx.lineWidth = 2 / globalScale;
                          ctx.stroke();
                        }}
                      />
                    </motion.div>
                  )}

                  {activeTab === 'rank' && (
                    <motion.div 
                      key="rank"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-8 h-full flex flex-col"
                    >
                      <div className="flex-grow">
                        <Bar 
                          data={chartData} 
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: { display: false },
                              tooltip: {
                                padding: 12,
                                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                                titleFont: { size: 14, weight: 'bold' },
                                bodyFont: { size: 13 }
                              }
                            },
                            scales: {
                              y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                              x: { grid: { display: false } }
                            }
                          }}
                        />
                      </div>
                      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                        {ranks.map((rank, i) => (
                          <div key={i} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <span className="text-xs font-bold text-slate-400 block uppercase">Node {i+1}</span>
                            <span className="text-lg font-black text-slate-800">{(rank * 100).toFixed(2)}%</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'matrix' && (
                    <motion.div 
                      key="matrix"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-8 overflow-auto h-full"
                    >
                      <div className="inline-block border-2 border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                        <table className="border-collapse">
                          <thead>
                            <tr>
                              <th className="p-3 bg-slate-50 border-b border-r border-slate-200"></th>
                              {matrix[0]?.map((_, i) => (
                                <th key={i} className="p-3 bg-slate-50 border-b border-r border-slate-200 text-xs font-bold text-slate-500">From {i+1}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {matrix.map((row, i) => (
                              <tr key={i}>
                                <th className="p-3 bg-slate-50 border-r border-slate-200 text-xs font-bold text-slate-500">To {i+1}</th>
                                {row.map((val, j) => (
                                  <td 
                                    key={j} 
                                    className="p-4 border-r border-b border-slate-100 text-center transition-colors"
                                    style={{ 
                                      backgroundColor: val > 0 ? `rgba(59, 130, 246, ${val * 0.5 + 0.1})` : 'transparent',
                                      color: val > 0 ? '#1e3a8a' : '#94a3b8'
                                    }}
                                  >
                                    <span className="font-mono font-bold">{val}</span>
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer info */}
        <footer className="mt-12 glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-slate-600">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Info className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-sm">
              The <strong>PageRank</strong> algorithm measures the importance of nodes in a network. 
              Higher scores indicate "more important" nodes based on link structure.
            </p>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-600"></div>
              <span className="text-xs font-bold text-slate-500 font-mono">STEADY STATE</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-400"></div>
              <span className="text-xs font-bold text-slate-500 font-mono">DAMPING: {damping}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default PageRankVisualizer;
