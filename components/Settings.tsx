import React, { useState } from 'react';
import { StoreSettings } from '../types';
import { Save, RefreshCw, Trash2, Building, Receipt } from 'lucide-react';

interface SettingsProps {
  settings: StoreSettings;
  onSave: (newSettings: StoreSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const [formData, setFormData] = useState<StoreSettings>(settings);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    onSave(formData);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleResetData = () => {
    if (window.confirm('ATENÇÃO: Isso apagará TODOS os pedidos, estoque e configurações. O app voltará ao estado inicial. Tem certeza?')) {
        localStorage.clear();
        window.location.reload();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="mb-6">
        <h2 className="text-3xl font-bold text-slate-800">Configurações</h2>
        <p className="text-slate-500">Personalize os dados da sua loja e do sistema.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Store Information Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-2 mb-6 text-purple-700">
            <Building size={24} />
            <h3 className="text-lg font-bold">Dados da Empresa</h3>
          </div>
          
          <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Nome da Loja</label>
                <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full border border-slate-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Ex: Açaí do Centro"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Endereço</label>
                <input 
                    type="text" 
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full border border-slate-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Rua Exemplo, 123 - Centro"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Telefone / WhatsApp</label>
                <input 
                    type="text" 
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full border border-slate-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="(00) 90000-0000"
                />
            </div>
          </div>
        </div>

        {/* Receipt Settings Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-2 mb-6 text-purple-700">
            <Receipt size={24} />
            <h3 className="text-lg font-bold">Impressão</h3>
          </div>
          
          <div className="space-y-4">
             <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Mensagem de Rodapé</label>
                <textarea 
                    name="receiptFooter"
                    value={formData.receiptFooter}
                    onChange={handleChange}
                    rows={3}
                    className="w-full border border-slate-200 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Ex: Obrigado pela preferência! Volte sempre."
                />
                <p className="text-xs text-slate-400 mt-1">Essa mensagem aparecerá no final de todas as comandas impressas.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
         <button 
            onClick={handleResetData}
            className="text-red-500 hover:text-red-700 hover:bg-red-50 px-4 py-2 rounded-lg text-sm flex items-center space-x-2 transition-colors"
         >
            <Trash2 size={16} />
            <span>Resetar Dados do App</span>
         </button>

         <button 
            onClick={handleSubmit}
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-purple-200 transition-all flex items-center space-x-2"
         >
            {showSuccess ? <RefreshCw size={20} className="animate-spin" /> : <Save size={20} />}
            <span>{showSuccess ? 'Salvo!' : 'Salvar Alterações'}</span>
         </button>
      </div>
    </div>
  );
};

export default Settings;