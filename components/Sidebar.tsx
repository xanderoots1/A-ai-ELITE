import React from 'react';
import { LayoutDashboard, ShoppingCart, Package, DollarSign, Sparkles, Settings } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  storeName: string;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, storeName }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pos', label: 'Novo Pedido', icon: ShoppingCart },
    { id: 'inventory', label: 'Estoque', icon: Package },
    { id: 'finance', label: 'Finanças', icon: DollarSign },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 z-10 shadow-xl">
      <div className="p-6 flex items-center space-x-3 border-b border-slate-700">
        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center shrink-0">
            <span className="font-bold text-lg">{storeName.charAt(0)}</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight truncate" title={storeName}>{storeName}</h1>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center space-x-2 text-xs text-slate-500">
             <Sparkles size={12} className="text-purple-400" />
             <span>Powered by Gemini 2.5</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;