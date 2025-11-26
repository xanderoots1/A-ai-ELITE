import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import Inventory from './components/Inventory';
import Finance from './components/Finance';
import Settings from './components/Settings';
import { AppState, Ingredient, Transaction, OrderItem, StoreSettings } from './types';

// Initial Mock Data
const INITIAL_INVENTORY: Ingredient[] = [
  { id: '1', name: 'Açaí Tradicional', category: 'base', stockQuantity: 20, unit: 'buckets', costPerUnit: 120, priceExtra: 0, minStockThreshold: 2 },
  { id: '2', name: 'Leite Ninho', category: 'topping', stockQuantity: 5, unit: 'kg', costPerUnit: 40, priceExtra: 3.00, minStockThreshold: 1 },
  { id: '3', name: 'Morango', category: 'fruit', stockQuantity: 2, unit: 'cx', costPerUnit: 8, priceExtra: 0, minStockThreshold: 3 },
  { id: '4', name: 'Granola', category: 'topping', stockQuantity: 10, unit: 'kg', costPerUnit: 15, priceExtra: 0, minStockThreshold: 2 },
  { id: '5', name: 'Leite Condensado', category: 'syrup', stockQuantity: 12, unit: 'un', costPerUnit: 6, priceExtra: 0, minStockThreshold: 5 },
  { id: '6', name: 'Paçoca', category: 'topping', stockQuantity: 15, unit: 'un', costPerUnit: 0.5, priceExtra: 1.00, minStockThreshold: 5 },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 't1', date: new Date(Date.now() - 86400000 * 1).toISOString(), type: 'income', amount: 35.50, description: 'Venda #1001', category: 'Vendas' },
  { id: 't2', date: new Date(Date.now() - 86400000 * 2).toISOString(), type: 'income', amount: 22.00, description: 'Venda #1000', category: 'Vendas' },
  { id: 't3', date: new Date(Date.now() - 86400000 * 3).toISOString(), type: 'expense', amount: 150.00, description: 'Reposição Morango', category: 'Fornecedor' },
];

const INITIAL_SETTINGS: StoreSettings = {
  name: "Açai do CENTRO",
  address: "",
  phone: "",
  receiptFooter: "Obrigado pela preferência! Volte sempre."
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Central State
  const [inventory, setInventory] = useState<Ingredient[]>(INITIAL_INVENTORY);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [cart, setCart] = useState<OrderItem[]>([]);
  
  // Settings State with Persistence
  const [settings, setSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem('store_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  // Persist Settings
  useEffect(() => {
    localStorage.setItem('store_settings', JSON.stringify(settings));
  }, [settings]);

  // Derived state wrapper
  const appState: AppState = {
    inventory,
    transactions,
    cart
  };

  const handlePOSComplete = (total: number, items: OrderItem[], paymentMethod: string) => {
    // 1. Add Transaction
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      type: 'income',
      amount: total,
      description: `Venda #${Math.floor(Math.random() * 1000) + 1000} - ${paymentMethod}`,
      category: 'Vendas'
    };
    setTransactions(prev => [...prev, newTransaction]);

    // 2. Deduct Inventory (Simplified Logic)
    // In a real app, this would use recipe mapping. Here we deduct 1 'unit' of selected ingredients if possible for demo purposes.
    const usedIngredientsIds = items.flatMap(order => order.ingredients.map(i => i.id));
    
    setInventory(prev => prev.map(item => {
        // Base açaí deduction logic could be complex, simplifying to just reducing ingredients stock slightly
        if (usedIngredientsIds.includes(item.id)) {
            return { ...item, stockQuantity: Math.max(0, item.stockQuantity - 0.1) }; // Deduct 100g/unit approx
        }
        return item;
    }));
  };

  const handleAddTransaction = (transaction: Transaction) => {
    setTransactions(prev => [...prev, transaction]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleSaveSettings = (newSettings: StoreSettings) => {
    setSettings(newSettings);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard state={appState} />;
      case 'pos':
        return <POS inventory={inventory} onCompleteOrder={handlePOSComplete} settings={settings} />;
      case 'inventory':
        return <Inventory inventory={inventory} setInventory={setInventory} />;
      case 'finance':
        return <Finance transactions={transactions} onAddTransaction={handleAddTransaction} onDeleteTransaction={handleDeleteTransaction} />;
      case 'settings':
        return <Settings settings={settings} onSave={handleSaveSettings} />;
      default:
        return <Dashboard state={appState} />;
    }
  };

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} storeName={settings.name} />
      
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;