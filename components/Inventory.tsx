import React, { useState } from 'react';
import { Ingredient } from '../types';
import { Plus, AlertCircle, Trash2 } from 'lucide-react';

interface InventoryProps {
  inventory: Ingredient[];
  setInventory: React.Dispatch<React.SetStateAction<Ingredient[]>>;
}

const Inventory: React.FC<InventoryProps> = ({ inventory, setInventory }) => {
  const [showForm, setShowForm] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Ingredient>>({
    category: 'topping',
    unit: 'kg',
    stockQuantity: 0,
    minStockThreshold: 5,
    priceExtra: 0,
    costPerUnit: 0
  });

  const handleAddProduct = () => {
    if (!newProduct.name) return;
    
    const product: Ingredient = {
      id: Date.now().toString(),
      name: newProduct.name,
      category: newProduct.category as any,
      stockQuantity: Number(newProduct.stockQuantity),
      unit: newProduct.unit || 'un',
      costPerUnit: Number(newProduct.costPerUnit),
      priceExtra: Number(newProduct.priceExtra),
      minStockThreshold: Number(newProduct.minStockThreshold)
    };

    setInventory(prev => [...prev, product]);
    setShowForm(false);
    setNewProduct({ category: 'topping', unit: 'kg', stockQuantity: 0, minStockThreshold: 5, priceExtra: 0, costPerUnit: 0 });
  };

  const handleStockUpdate = (id: string, delta: number) => {
    setInventory(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, stockQuantity: Math.max(0, item.stockQuantity + delta) };
      }
      return item;
    }));
  };

  const handleDeleteItem = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este item do estoque permanentemente?')) {
        setInventory(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Controle de Estoque</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center space-x-2 shadow-lg shadow-purple-200"
        >
          <Plus size={18} />
          <span>Novo Item</span>
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-purple-100 animate-fade-in">
          <h3 className="font-bold text-lg mb-4">Adicionar Produto</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <input 
              type="text" 
              placeholder="Nome do Item" 
              className="border p-2 rounded-md w-full"
              value={newProduct.name || ''}
              onChange={e => setNewProduct({...newProduct, name: e.target.value})}
            />
            <select 
              className="border p-2 rounded-md w-full"
              value={newProduct.category}
              onChange={e => setNewProduct({...newProduct, category: e.target.value as any})}
            >
              <option value="base">Base (Açaí/Cremes)</option>
              <option value="fruit">Fruta</option>
              <option value="topping">Complemento Seco</option>
              <option value="syrup">Calda/Líquido</option>
            </select>
            <div className="flex space-x-2">
                <input 
                  type="number" 
                  placeholder="Qtd Atual" 
                  className="border p-2 rounded-md w-full"
                  value={newProduct.stockQuantity}
                  onChange={e => setNewProduct({...newProduct, stockQuantity: Number(e.target.value)})}
                />
                 <input 
                  type="text" 
                  placeholder="Unidade (kg, lt)" 
                  className="border p-2 rounded-md w-24"
                  value={newProduct.unit}
                  onChange={e => setNewProduct({...newProduct, unit: e.target.value})}
                />
            </div>
            <input 
              type="number" 
              placeholder="Estoque Mínimo" 
              className="border p-2 rounded-md w-full"
              value={newProduct.minStockThreshold}
              onChange={e => setNewProduct({...newProduct, minStockThreshold: Number(e.target.value)})}
            />
          </div>
          <div className="flex justify-end space-x-3">
             <button onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-500">Cancelar</button>
             <button onClick={handleAddProduct} className="px-4 py-2 bg-purple-600 text-white rounded-md">Salvar</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 text-sm font-semibold text-slate-600">Item</th>
              <th className="p-4 text-sm font-semibold text-slate-600">Categoria</th>
              <th className="p-4 text-sm font-semibold text-slate-600">Quantidade</th>
              <th className="p-4 text-sm font-semibold text-slate-600">Status</th>
              <th className="p-4 text-sm font-semibold text-slate-600 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inventory.map((item) => {
              const isLowStock = item.stockQuantity <= item.minStockThreshold;
              return (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-medium text-slate-800">{item.name}</td>
                  <td className="p-4 text-slate-500 capitalize">{item.category}</td>
                  <td className="p-4 text-slate-800 font-mono">
                    {item.stockQuantity} <span className="text-xs text-slate-400">{item.unit}</span>
                  </td>
                  <td className="p-4">
                    {isLowStock ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        <AlertCircle size={12} className="mr-1" /> Baixo
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Normal
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end space-x-2">
                        <button 
                            onClick={() => handleStockUpdate(item.id, -1)}
                            className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100 text-slate-600 hover:text-purple-600 transition-colors"
                        >-</button>
                        <button 
                            onClick={() => handleStockUpdate(item.id, 1)}
                            className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100 text-slate-600 hover:text-purple-600 transition-colors"
                        >+</button>
                        
                        <div className="w-px h-8 bg-slate-200 mx-1"></div>

                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteItem(item.id);
                            }}
                            className="w-8 h-8 rounded-full border border-red-200 bg-red-50 flex items-center justify-center hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                            title="Excluir item"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {inventory.length === 0 && (
                <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">
                        Nenhum item no estoque. Adicione um novo item acima.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Inventory;