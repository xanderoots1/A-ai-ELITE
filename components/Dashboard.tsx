import React, { useState } from 'react';
import { AppState } from '../types';
import { generateBusinessInsights } from '../services/geminiService';
import { TrendingUp, AlertTriangle, Wallet, Sparkles, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface DashboardProps {
  state: AppState;
}

const Dashboard: React.FC<DashboardProps> = ({ state }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Calculate Stats
  const totalRevenue = state.transactions
    .filter(t => t.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpenses = state.transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const profit = totalRevenue - totalExpenses;

  const lowStockCount = state.inventory.filter(i => i.stockQuantity <= i.minStockThreshold).length;

  // Prepare chart data (Last 7 transactions simplified)
  const chartData = state.transactions
    .slice(-10)
    .map(t => ({
      name: new Date(t.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      amount: t.type === 'income' ? t.amount : -t.amount,
      type: t.type
    }));

  const handleGetInsights = async () => {
    setLoadingAi(true);
    const result = await generateBusinessInsights(state.inventory, state.transactions);
    setInsight(result);
    setLoadingAi(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Visão Geral</h2>
        <p className="text-slate-500">Bem-vindo de volta ao gerenciamento da sua loja.</p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Saldo Atual</p>
            <p className={`text-2xl font-bold ${profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              R$ {profit.toFixed(2)}
            </p>
          </div>
          <div className="p-3 bg-green-50 rounded-full text-green-600">
            <Wallet size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Vendas Totais</p>
            <p className="text-2xl font-bold text-slate-800">R$ {totalRevenue.toFixed(2)}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-full text-blue-600">
            <TrendingUp size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Estoque Baixo</p>
            <p className={`text-2xl font-bold ${lowStockCount > 0 ? 'text-orange-500' : 'text-slate-800'}`}>
              {lowStockCount} itens
            </p>
          </div>
          <div className="p-3 bg-orange-50 rounded-full text-orange-600">
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Fluxo Recente</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `R$${value}`} />
                <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="amount" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insight Section */}
        <div className="bg-gradient-to-br from-purple-900 to-indigo-900 p-6 rounded-2xl shadow-lg text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center space-x-2 mb-4">
              <Sparkles className="text-yellow-400" />
              <h3 className="text-lg font-semibold">Consultor IA</h3>
            </div>
            
            <p className="text-purple-200 text-sm mb-6 min-h-[80px]">
              {insight 
                ? <span dangerouslySetInnerHTML={{ __html: insight.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') }} />
                : "Precisa de ajuda para melhorar as vendas ou controlar o estoque? Peça uma análise agora."}
            </p>

            <button
              onClick={handleGetInsights}
              disabled={loadingAi}
              className="bg-white text-purple-900 px-4 py-2 rounded-lg font-semibold hover:bg-purple-50 transition-colors flex items-center space-x-2 disabled:opacity-70"
            >
              {loadingAi ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
              <span>{loadingAi ? 'Analisando...' : 'Gerar Análise'}</span>
            </button>
          </div>
          
          {/* Decorative Circles */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white opacity-5"></div>
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 rounded-full bg-purple-500 opacity-20"></div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;