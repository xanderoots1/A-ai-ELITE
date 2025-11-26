
import React, { useState } from 'react';
import { Transaction } from '../types';
import { ArrowUpRight, ArrowDownRight, Search, Plus, X, DollarSign, Trash2 } from 'lucide-react';

interface FinanceProps {
  transactions: Transaction[];
  onAddTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

const Finance: React.FC<FinanceProps> = ({ transactions, onAddTransaction, onDeleteTransaction }) => {
  const [showForm, setShowForm] = useState(false);
  const [newTx, setNewTx] = useState({
    type: 'expense' as 'income' | 'expense',
    description: '',
    amount: '',
    category: ''
  });

  const handleSave = () => {
    if (!newTx.description || !newTx.amount) return;

    const transaction: Transaction = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        type: newTx.type,
        amount: parseFloat(newTx.amount),
        description: newTx.description,
        category: newTx.category || (newTx.type === 'income' ? 'Receita Extra' : 'Despesa Operacional')
    };

    onAddTransaction(transaction);
    setShowForm(false);
    setNewTx({ type: 'expense', description: '', amount: '', category: '' });
  };

  const handleDeleteClick = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta transação? O saldo será recalculado.')) {
        onDeleteTransaction(id);
    }
  };

  // Sort by date desc
  const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Finanças</h2>
        <div className="flex items-center space-x-4">
            <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Buscar transação..." 
                    className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
            </div>
            <button
                onClick={() => setShowForm(!showForm)}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center space-x-2 shadow-lg shadow-purple-200 transition-all"
            >
                <Plus size={18} />
                <span>Nova Transação</span>
            </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-100 animate-fade-in relative">
            <button 
                onClick={() => setShowForm(false)} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
                <X size={20} />
            </button>
            
            <h3 className="font-bold text-lg mb-4 text-slate-800">Registrar Movimentação</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="flex space-x-4 md:col-span-2">
                    <button
                        onClick={() => setNewTx({...newTx, type: 'income'})}
                        className={`flex-1 py-3 rounded-lg border-2 flex items-center justify-center space-x-2 transition-all ${
                            newTx.type === 'income' 
                            ? 'border-green-500 bg-green-50 text-green-700 font-bold' 
                            : 'border-slate-100 hover:bg-slate-50 text-slate-500'
                        }`}
                    >
                        <ArrowUpRight size={20} />
                        <span>Receita</span>
                    </button>
                    <button
                        onClick={() => setNewTx({...newTx, type: 'expense'})}
                        className={`flex-1 py-3 rounded-lg border-2 flex items-center justify-center space-x-2 transition-all ${
                            newTx.type === 'expense' 
                            ? 'border-red-500 bg-red-50 text-red-700 font-bold' 
                            : 'border-slate-100 hover:bg-slate-50 text-slate-500'
                        }`}
                    >
                        <ArrowDownRight size={20} />
                        <span>Despesa</span>
                    </button>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Descrição</label>
                    <input 
                        type="text" 
                        placeholder="Ex: Compra de frutas, Venda balcão..."
                        className="w-full border border-slate-200 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        value={newTx.description}
                        onChange={(e) => setNewTx({...newTx, description: e.target.value})}
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Valor (R$)</label>
                    <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                        <input 
                            type="number" 
                            step="0.01"
                            placeholder="0.00"
                            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            value={newTx.amount}
                            onChange={(e) => setNewTx({...newTx, amount: e.target.value})}
                        />
                    </div>
                </div>

                <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Categoria (Opcional)</label>
                    <input 
                        type="text" 
                        placeholder="Ex: Fornecedor, Luz, Aluguel..."
                        className="w-full border border-slate-200 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        value={newTx.category}
                        onChange={(e) => setNewTx({...newTx, category: e.target.value})}
                    />
                </div>
            </div>

            <div className="flex justify-end">
                <button 
                    onClick={handleSave}
                    className={`px-6 py-2 rounded-lg text-white font-semibold shadow-lg transition-all ${
                        newTx.type === 'income' 
                            ? 'bg-green-600 hover:bg-green-700 shadow-green-200' 
                            : 'bg-red-600 hover:bg-red-700 shadow-red-200'
                    }`}
                >
                    Confirmar {newTx.type === 'income' ? 'Receita' : 'Despesa'}
                </button>
            </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 text-sm font-semibold text-slate-600">Data</th>
              <th className="p-4 text-sm font-semibold text-slate-600">Descrição</th>
              <th className="p-4 text-sm font-semibold text-slate-600">Categoria</th>
              <th className="p-4 text-sm font-semibold text-slate-600 text-right">Valor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedTransactions.length === 0 ? (
                <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">Nenhuma transação registrada ainda.</td>
                </tr>
            ) : (
                sortedTransactions.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-4 text-slate-500 text-sm">
                        {new Date(t.date).toLocaleDateString('pt-BR')} <span className="text-xs ml-1">{new Date(t.date).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</span>
                    </td>
                    <td className="p-4 font-medium text-slate-800">{t.description}</td>
                    <td className="p-4">
                        <span className="px-2 py-1 rounded text-xs bg-slate-100 text-slate-600 border border-slate-200">
                            {t.category}
                        </span>
                    </td>
                    <td className="p-4 text-right font-mono font-medium">
                        <div className="flex items-center justify-end space-x-4">
                            <div className={`flex items-center ${t.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                                {t.type === 'income' ? <ArrowUpRight size={16} className="mr-1"/> : <ArrowDownRight size={16} className="mr-1"/>}
                                R$ {Math.abs(t.amount).toFixed(2)}
                            </div>
                            <button 
                                onClick={() => handleDeleteClick(t.id)}
                                className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1"
                                title="Excluir transação"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </td>
                </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Finance;
