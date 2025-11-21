import React, { useState } from 'react';
import FilterBar from './components/FilterBar';
import InventoryCalendar from './components/InventoryCalendar';
import { Car, Calendar, LayoutDashboard, Settings, LogOut, Menu } from 'lucide-react';

const App: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleSearch = () => {
    console.log("Triggering search refresh...");
    // In a real app, this would update context/state passed to Calendar
  };

  const handleReset = () => {
    console.log("Resetting filters...");
  };

  return (
    <div className="flex h-screen bg-gray-100 text-gray-800 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className={`bg-slate-900 text-white flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-16'}`}>
        <div className="h-16 flex items-center justify-center border-b border-slate-800 font-bold text-xl tracking-wider">
           {sidebarOpen ? 'FLEET EDGE' : 'FE'}
        </div>

        <nav className="flex-1 py-6 space-y-1">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" isOpen={sidebarOpen} />
          <NavItem icon={<Calendar size={20} />} label="Inventory Calendar" isOpen={sidebarOpen} active />
          <NavItem icon={<Car size={20} />} label="Fleet Management" isOpen={sidebarOpen} />
          <NavItem icon={<Settings size={20} />} label="Settings" isOpen={sidebarOpen} />
        </nav>

        <div className="p-4 border-t border-slate-800">
           <button className="flex items-center gap-3 text-slate-400 hover:text-white w-full">
             <LogOut size={20} />
             {sidebarOpen && <span>Sign Out</span>}
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-4">
             <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-gray-700">
                <Menu size={24} />
             </button>
             <h1 className="text-xl font-semibold text-gray-800">Vehicle Scheduling Calendar</h1>
          </div>
          <div className="flex items-center gap-4">
             <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
               A
             </div>
             <span className="text-sm font-medium">Admin User</span>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Filter Section */}
          <FilterBar onSearch={handleSearch} onReset={handleReset} />
          
          {/* Calendar Section */}
          <div className="flex-1 p-4 overflow-hidden">
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm h-full overflow-hidden">
              <InventoryCalendar />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isOpen: boolean;
  active?: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isOpen, active }) => {
  return (
    <div 
      className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
        active 
          ? 'bg-blue-600 text-white border-l-4 border-blue-400' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-white border-l-4 border-transparent'
      }`}
    >
      <div className="min-w-[20px]">{icon}</div>
      {isOpen && <span className="text-sm font-medium whitespace-nowrap">{label}</span>}
    </div>
  );
};

export default App;
