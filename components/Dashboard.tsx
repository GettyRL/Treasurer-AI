import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BankAccount, AgentAlert } from '../types';
import { generateIdleCashProposal } from '../services/geminiService';

const mockData = [
  { name: '00:00', usd: 4000, eur: 2400 },
  { name: '04:00', usd: 3000, eur: 1398 },
  { name: '08:00', usd: 2000, eur: 9800 },
  { name: '12:00', usd: 2780, eur: 3908 },
  { name: '16:00', usd: 1890, eur: 4800 },
  { name: '20:00', usd: 2390, eur: 3800 },
  { name: '24:00', usd: 3490, eur: 4300 },
];

const mockAccounts: BankAccount[] = [
  { id: '1', name: 'Operating US', bank: 'Chase', currency: 'USD', balance: 2500000, type: 'Checking', interestRate: 0.0 },
  { id: '2', name: 'Treasury Prime', bank: 'Goldman', currency: 'USD', balance: 15000000, type: 'MMF', interestRate: 4.8 },
  { id: '3', name: 'Euro Ops', bank: 'Deutsche', currency: 'EUR', balance: 4500000, type: 'Checking', interestRate: 0.1 },
];

const Dashboard: React.FC = () => {
  const [alerts, setAlerts] = useState<AgentAlert[]>([]);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  useEffect(() => {
    // Simulate AI detection of idle cash on load
    const detectIdleCash = async () => {
      const idleUsd = mockAccounts.find(a => a.interestRate < 1 && a.balance > 1000000);
      if (idleUsd) {
        const proposalText = await generateIdleCashProposal(idleUsd.balance, idleUsd.currency);
        setAlerts([{
          id: 'alert-1',
          type: 'opportunity',
          title: 'IDLE CASH DETECTED',
          description: proposalText,
          actionLabel: 'EXECUTE SWEEP',
          potentialGain: '+$112k / yr'
        }]);
      }
    };
    detectIdleCash();
  }, []);

  const handleExecute = (id: string) => {
    setLoadingAction(id);
    setTimeout(() => {
      setAlerts(prev => prev.filter(a => a.id !== id));
      setLoadingAction(null);
      alert("SWEEP EXECUTED. CONFIRMATION ID: #TRX-9982");
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-mono font-bold text-white">COMMAND CENTER</h2>
          <p className="text-gray-400 font-mono text-sm">Global Liquidity Position: <span className="text-neon-cyan">$21,450,000.00</span></p>
        </div>
        <div className="flex items-center gap-4">
           <div className="relative w-16 h-16 flex items-center justify-center">
             <div className="absolute w-full h-full rounded-full border-4 border-gray-800"></div>
             <div className="absolute w-full h-full rounded-full border-4 border-neon-green border-t-transparent animate-spin-slow" style={{ animationDuration: '3s' }}></div>
             <span className="text-neon-green font-bold text-sm">98%</span>
           </div>
           <div className="text-right">
             <div className="text-xs text-gray-500 font-mono">HEALTH SCORE</div>
             <div className="text-neon-green font-mono">OPTIMAL</div>
           </div>
        </div>
      </header>

      {/* AI Action Alerts */}
      {alerts.map(alert => (
        <div key={alert.id} className="bg-neon-cyan/5 border border-neon-cyan/30 rounded-lg p-4 flex items-center justify-between animate-pulse-slow">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-neon-cyan/20 rounded text-neon-cyan">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="text-neon-cyan font-bold font-mono tracking-wider">{alert.title}</h3>
              <p className="text-gray-300 text-sm font-mono mt-1">{alert.description}</p>
              {alert.potentialGain && <span className="inline-block mt-2 text-xs bg-neon-green/20 text-neon-green px-2 py-1 rounded font-mono">YIELD UPLIFT: {alert.potentialGain}</span>}
            </div>
          </div>
          <button 
            onClick={() => handleExecute(alert.id)}
            disabled={!!loadingAction}
            className="bg-neon-cyan text-black font-bold font-mono px-6 py-3 rounded hover:bg-white transition-colors disabled:opacity-50"
          >
            {loadingAction === alert.id ? 'EXECUTING...' : `> ${alert.actionLabel}`}
          </button>
        </div>
      ))}

      {/* Main Chart */}
      <div className="bg-terminal-panel border border-terminal-border rounded-xl p-6 h-[400px] relative">
        <h3 className="text-gray-400 font-mono text-sm mb-4 absolute top-6 left-6 z-10">LIQUIDITY FORECAST (24H)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={mockData}>
            <defs>
              <linearGradient id="colorUsd" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#00f3ff" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorEur" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#bd00ff" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#bd00ff" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2e45" vertical={false} />
            <XAxis dataKey="name" stroke="#6b7280" tick={{fontFamily: 'JetBrains Mono', fontSize: 10}} />
            <YAxis stroke="#6b7280" tick={{fontFamily: 'JetBrains Mono', fontSize: 10}} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0a0b14', borderColor: '#2a2e45', fontFamily: 'JetBrains Mono' }}
              itemStyle={{ color: '#fff' }}
            />
            <Area type="monotone" dataKey="usd" stroke="#00f3ff" fillOpacity={1} fill="url(#colorUsd)" strokeWidth={2} />
            <Area type="monotone" dataKey="eur" stroke="#bd00ff" fillOpacity={1} fill="url(#colorEur)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Account Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {mockAccounts.map(account => (
          <div key={account.id} className="bg-terminal-panel border border-terminal-border rounded-xl p-5 hover:border-gray-500 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-400 text-xs font-mono uppercase">{account.bank}</p>
                <h4 className="text-white font-bold">{account.name}</h4>
              </div>
              <span className={`text-xs px-2 py-1 rounded font-mono ${account.interestRate > 1 ? 'bg-neon-green/20 text-neon-green' : 'bg-red-500/20 text-red-500'}`}>
                {account.interestRate}% APY
              </span>
            </div>
            <p className="text-2xl text-white font-mono font-bold">
              {account.currency} {account.balance.toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;