import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ScenarioPlanner from './components/ScenarioPlanner';
import ChatInterface from './components/ChatInterface';
import DocumentScanner from './components/DocumentScanner';
import { AppView } from './types';

function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard />;
      case AppView.SCENARIO:
        return <ScenarioPlanner />;
      case AppView.CHAT:
        return <ChatInterface />;
      case AppView.DOCUMENTS:
        return <DocumentScanner />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-gray-100 font-sans selection:bg-neon-cyan selection:text-black">
      <Sidebar currentView={currentView} setView={setCurrentView} />
      
      <main className="ml-64 p-8 min-h-screen relative overflow-hidden">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
             style={{ 
               backgroundImage: 'linear-gradient(#2a2e45 1px, transparent 1px), linear-gradient(90deg, #2a2e45 1px, transparent 1px)', 
               backgroundSize: '40px 40px' 
             }}>
        </div>

        {/* View Content */}
        <div className="relative z-10 max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
}

export default App;