
import React, { useState, useEffect } from 'react';
import { Ingredient, OrderItem, StoreSettings } from '../types';
import { Check, Coffee, Trash2, Edit2, ChevronRight, Plus, X, Utensils, Printer, CreditCard, Banknote, Smartphone } from 'lucide-react';

interface POSProps {
  inventory: Ingredient[];
  onCompleteOrder: (orderTotal: number, items: OrderItem[], paymentMethod: string) => void;
  settings: StoreSettings;
}

const DEFAULT_ACAI_SIZES = [
  { label: '100ml', price: 6.00 },
  { label: '200ml', price: 8.00 },
  { label: '300ml', price: 12.00 },
  { label: '400ml', price: 14.00 },
  { label: '500ml', price: 16.00 },
  { label: '700ml', price: 22.00 },
  { label: '750ml', price: 24.00 },
];

const DEFAULT_MARMITA_SIZES = [
  { label: 'P', price: 18.00, desc: 'Pequena' },
  { label: 'M', price: 24.00, desc: 'Média' },
  { label: 'G', price: 32.00, desc: 'Grande' },
];

type ProductType = 'acai' | 'marmita';
type PaymentMethod = 'Dinheiro' | 'Pix' | 'Crédito' | 'Débito';

interface SizeOption {
    label: string;
    price: number;
    desc?: string;
}

const POS: React.FC<POSProps> = ({ inventory, onCompleteOrder, settings }) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [productType, setProductType] = useState<ProductType>('acai');
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [basePrice, setBasePrice] = useState<number>(0);
  const [selectedIngredients, setSelectedIngredients] = useState<Ingredient[]>([]);
  
  // Persistent Size States
  const [acaiSizes, setAcaiSizes] = useState<SizeOption[]>(() => {
    const saved = localStorage.getItem('pos_acai_sizes');
    return saved ? JSON.parse(saved) : DEFAULT_ACAI_SIZES;
  });

  const [marmitaSizes, setMarmitaSizes] = useState<SizeOption[]>(() => {
    const saved = localStorage.getItem('pos_marmita_sizes');
    return saved ? JSON.parse(saved) : DEFAULT_MARMITA_SIZES;
  });

  // Save changes to localStorage whenever sizes change
  useEffect(() => {
    localStorage.setItem('pos_acai_sizes', JSON.stringify(acaiSizes));
  }, [acaiSizes]);

  useEffect(() => {
    localStorage.setItem('pos_marmita_sizes', JSON.stringify(marmitaSizes));
  }, [marmitaSizes]);

  // Custom Item State
  const [customItemName, setCustomItemName] = useState('');
  const [customItemPrice, setCustomItemPrice] = useState('');

  // Payment & Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Pix');

  const calculateTotal = () => {
    if (!selectedSize) return 0;
    let total = basePrice;
    selectedIngredients.forEach(ing => {
      total += ing.priceExtra; 
    });
    return total;
  };

  const handlePrintReceipt = (item: OrderItem, method: string) => {
    const total = calculateTotal();
    const dateStr = new Date().toLocaleString('pt-BR');
    const orderNum = Math.floor(Math.random() * 9000) + 1000;

    const receiptContent = `
      <html>
        <head>
          <title>Imprimir Comanda</title>
          <style>
            @page { margin: 0; size: 58mm auto; }
            body { 
                font-family: 'Courier New', Courier, monospace; 
                width: 58mm; 
                max-width: 58mm;
                margin: 0; 
                padding: 2px 4px;
                background-color: #fff;
                color: #000;
                font-size: 10px;
                line-height: 1.1;
            }
            .header { text-align: center; margin-bottom: 5px; }
            .store-name { font-size: 14px; font-weight: bold; text-transform: uppercase; display: block; margin-bottom: 2px; }
            .store-address { font-size: 9px; display: block; }
            .meta { font-size: 9px; color: #333; margin-top: 2px; }
            .divider { border-top: 1px dashed #000; margin: 5px 0; width: 100%; }
            
            .content { width: 100%; }
            .item-row { display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 2px; font-size: 11px; }
            
            .ing-list { margin-top: 2px; width: 100%; }
            .ing-item { display: flex; justify-content: space-between; padding-left: 8px; position: relative; font-size: 9px; margin-bottom: 1px; }
            .ing-item:before { content: "+"; position: absolute; left: 0; font-size: 8px; top: 1px; }
            
            .totals { margin-top: 6px; }
            .total-row { display: flex; justify-content: space-between; font-weight: bold; font-size: 12px; margin-top: 3px; }
            
            .payment-info { font-size: 10px; margin-top: 4px; font-weight: 600; }
            
            .footer { text-align: center; margin-top: 10px; font-size: 9px; font-style: italic; white-space: pre-wrap; }
          </style>
        </head>
        <body>
          <div class="header">
            <span class="store-name">${settings.name}</span>
            ${settings.address ? `<span class="store-address">${settings.address}</span>` : ''}
            ${settings.phone ? `<span class="store-address">${settings.phone}</span>` : ''}
            <div class="meta">PEDIDO #${orderNum}</div>
            <div class="meta">${dateStr}</div>
          </div>
          
          <div class="divider"></div>
          
          <div class="content">
            <div class="item-row">
              <span>${item.size}</span>
              <span>R$ ${item.basePrice.toFixed(2)}</span>
            </div>
            
            ${item.ingredients.length > 0 ? `
            <div class="ing-list">
              ${item.ingredients.map(ing => `
                <div class="ing-item">
                  <span>${ing.name}</span>
                  ${ing.priceExtra > 0 ? `<span>R$ ${ing.priceExtra.toFixed(2)}</span>` : ''}
                </div>
              `).join('')}
            </div>
            ` : ''}
          </div>

          <div class="divider"></div>
          
          <div class="totals">
            <div class="total-row">
              <span>TOTAL</span>
              <span>R$ ${total.toFixed(2)}</span>
            </div>
            <div class="payment-info">
              Pagamento: ${method.toUpperCase()}
            </div>
          </div>

          <div class="divider"></div>

          <div class="footer">
            ${settings.receiptFooter || 'Obrigado pela preferência!'}
          </div>
          <script>
            window.onload = function() { window.print(); setTimeout(function(){ window.close(); }, 500); }
          </script>
        </body>
      </html>
    `;

    const printWindow = window.open('', '', 'width=300,height=500');
    if (printWindow) {
      printWindow.document.write(receiptContent);
      printWindow.document.close();
    }
  };

  const handleFinishOrder = (print: boolean) => {
    if (!selectedSize) return;

    // Create a clear description based on type
    const typeLabel = productType === 'acai' ? 'Açaí' : 'Marmita';
    const fullSizeLabel = `${typeLabel} ${selectedSize}`;

    const orderItem: OrderItem = {
      id: Date.now().toString(),
      size: fullSizeLabel, // Store type + size
      basePrice: basePrice,
      ingredients: selectedIngredients,
      totalPrice: calculateTotal(),
    };

    // Print Receipt if requested
    if (print) {
      handlePrintReceipt(orderItem, paymentMethod);
    }

    // Complete Order in App State
    onCompleteOrder(orderItem.totalPrice, [orderItem], paymentMethod);
    
    // Reset UI
    reset();
  };

  const reset = () => {
    setShowPaymentModal(false);
    setSelectedSize(null);
    setBasePrice(0);
    setSelectedIngredients([]);
    setCurrentStep(1);
    setCustomItemName('');
    setCustomItemPrice('');
    setPaymentMethod('Pix');
  };

  const handleTypeChange = (type: ProductType) => {
    setProductType(type);
    setSelectedSize(null);
    setBasePrice(0);
  };

  const handleSizeSelect = (label: string, price: number) => {
    setSelectedSize(label);
    setBasePrice(price);
  };

  const handleBasePriceChange = (newPrice: number) => {
    setBasePrice(newPrice);
    
    // Update the default price for future orders
    if (selectedSize) {
        if (productType === 'acai') {
            setAcaiSizes(prev => prev.map(s => 
                s.label === selectedSize ? { ...s, price: newPrice } : s
            ));
        } else {
            setMarmitaSizes(prev => prev.map(s => 
                s.label === selectedSize ? { ...s, price: newPrice } : s
            ));
        }
    }
  };

  const toggleIngredient = (ing: Ingredient) => {
    if (selectedIngredients.find(i => i.id === ing.id)) {
      setSelectedIngredients(prev => prev.filter(i => i.id !== ing.id));
    } else {
      setSelectedIngredients(prev => [...prev, ing]);
    }
  };

  const removeIngredient = (id: string) => {
    setSelectedIngredients(prev => prev.filter(i => i.id !== id));
  };

  const clearIngredients = () => {
    setSelectedIngredients([]);
  };

  const handleAddCustomItem = () => {
    if (!customItemName.trim()) return;
    
    const price = parseFloat(customItemPrice) || 0;
    const newCustomItem: Ingredient = {
        id: `custom-${Date.now()}`,
        name: customItemName,
        category: 'topping',
        stockQuantity: 999,
        unit: 'un',
        costPerUnit: 0,
        priceExtra: price,
        minStockThreshold: 0
    };

    setSelectedIngredients(prev => [...prev, newCustomItem]);
    setCustomItemName('');
    setCustomItemPrice('');
  };

  const activeSizes = productType === 'acai' ? acaiSizes : marmitaSizes;

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 relative">
      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm rounded-2xl">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md animate-fade-in">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-800">Finalizar Pagamento</h3>
                <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
             </div>

             <div className="mb-6 bg-slate-50 p-4 rounded-xl text-center">
                <p className="text-slate-500 text-sm">Valor Total</p>
                <p className="text-3xl font-bold text-slate-900">R$ {calculateTotal().toFixed(2)}</p>
             </div>

             <div className="grid grid-cols-2 gap-3 mb-8">
                {(['Pix', 'Dinheiro', 'Crédito', 'Débito'] as PaymentMethod[]).map((method) => (
                  <button
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center space-y-2 transition-all ${
                      paymentMethod === method
                        ? 'border-purple-600 bg-purple-50 text-purple-900'
                        : 'border-slate-100 hover:border-purple-200 hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                     {method === 'Pix' && <Smartphone size={24} />}
                     {method === 'Dinheiro' && <Banknote size={24} />}
                     {(method === 'Crédito' || method === 'Débito') && <CreditCard size={24} />}
                     <span className="font-semibold">{method}</span>
                  </button>
                ))}
             </div>

             <div className="flex flex-col space-y-3">
                 <button
                    onClick={() => handleFinishOrder(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-lg shadow-lg shadow-blue-200 transition-all flex items-center justify-center space-x-2"
                 >
                    <Printer size={20} />
                    <span>Confirmar e Imprimir</span>
                 </button>

                 <button
                    onClick={() => handleFinishOrder(false)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold text-lg shadow-lg shadow-green-200 transition-all flex items-center justify-center space-x-2"
                 >
                    <Check size={20} />
                    <span>Apenas Confirmar</span>
                 </button>
             </div>
          </div>
        </div>
      )}

      {/* Left Panel: Selection */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h2 className="font-bold text-lg text-slate-800">Novo Pedido</h2>
          <div className="flex space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${currentStep === 1 ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-500'}`}>1. Tipo & Tamanho</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${currentStep === 2 ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-500'}`}>2. Ingredientes</span>
          </div>
        </div>

        <div className="flex-1 p-6 overflow-y-auto">
          {currentStep === 1 && (
            <div className="space-y-6">
               
               {/* Product Type Selector */}
               <div className="flex space-x-4 mb-4">
                  <button
                    onClick={() => handleTypeChange('acai')}
                    className={`flex-1 p-4 rounded-xl border-2 flex items-center justify-center space-x-3 transition-all ${
                      productType === 'acai'
                        ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-md'
                        : 'border-slate-100 hover:border-purple-200 hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    <Coffee size={24} />
                    <span className="font-bold text-lg">Copos / Açaí</span>
                  </button>
                  <button
                    onClick={() => handleTypeChange('marmita')}
                    className={`flex-1 p-4 rounded-xl border-2 flex items-center justify-center space-x-3 transition-all ${
                      productType === 'marmita'
                        ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-md'
                        : 'border-slate-100 hover:border-purple-200 hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    <Utensils size={24} />
                    <span className="font-bold text-lg">Marmitas</span>
                  </button>
               </div>

               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {activeSizes.map((size) => (
                  <button
                    key={size.label}
                    onClick={() => handleSizeSelect(size.label, size.price)}
                    className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center space-y-2 transition-all ${
                      selectedSize === size.label
                        ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-md'
                        : 'border-slate-200 hover:border-purple-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`${selectedSize === size.label ? 'bg-purple-200' : 'bg-slate-100'} p-3 rounded-full transition-colors`}>
                      {productType === 'acai' ? (
                          <Coffee size={24} className={selectedSize === size.label ? 'text-purple-700' : 'text-slate-500'} />
                      ) : (
                          <Utensils size={24} className={selectedSize === size.label ? 'text-purple-700' : 'text-slate-500'} />
                      )}
                    </div>
                    <span className="font-bold text-lg">{size.label}</span>
                    <span className="text-xs text-slate-500">
                        {/* Show description if available (for marmita) or standard label */}
                        {size.desc ? size.desc : 'Padrão'}
                    </span>
                    <span className="text-xs font-semibold text-purple-700 bg-purple-100 px-2 py-1 rounded">R$ {size.price.toFixed(2)}</span>
                  </button>
                ))}
              </div>

              {selectedSize && (
                <div className="animate-fade-in bg-purple-50 border border-purple-100 p-6 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center space-x-4 w-full sm:w-auto">
                    <div className="bg-white p-2 rounded-lg border border-purple-100">
                        <Edit2 className="text-purple-500" size={20} />
                    </div>
                    <div>
                        <p className="text-sm text-purple-800 font-semibold">
                            {productType === 'acai' ? 'Copo' : 'Marmita'}: {selectedSize}
                        </p>
                        <p className="text-xs text-purple-600">Valor editado será salvo automaticamente.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 w-full sm:w-auto">
                    <div className="flex items-center bg-white rounded-lg border border-purple-200 px-3 py-2 focus-within:ring-2 focus-within:ring-purple-500 w-full sm:w-48">
                        <span className="text-slate-500 mr-2 font-medium">R$</span>
                        <input 
                            type="number" 
                            step="0.50"
                            value={basePrice}
                            onChange={(e) => handleBasePriceChange(parseFloat(e.target.value) || 0)}
                            className="bg-transparent outline-none w-full font-bold text-lg text-slate-800"
                        />
                    </div>
                    
                    <button 
                        onClick={() => setCurrentStep(2)}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-bold shadow-lg shadow-purple-200 transition-all flex items-center space-x-2"
                    >
                        <span>Continuar</span>
                        <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              
              {/* Custom Item Section */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                 <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Adicionar Item Personalizado</h3>
                 <div className="flex flex-col sm:flex-row gap-3">
                    <input 
                        type="text" 
                        placeholder="Nome do item (ex: Adicional X)"
                        value={customItemName}
                        onChange={(e) => setCustomItemName(e.target.value)}
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <div className="flex items-center w-full sm:w-32 bg-white border border-slate-300 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-purple-500">
                         <span className="text-slate-500 mr-1 text-sm">R$</span>
                         <input 
                            type="number" 
                            placeholder="0,00"
                            value={customItemPrice}
                            onChange={(e) => setCustomItemPrice(e.target.value)}
                            className="w-full bg-transparent outline-none"
                        />
                    </div>
                    <button 
                        onClick={handleAddCustomItem}
                        disabled={!customItemName.trim()}
                        className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 disabled:opacity-50 flex items-center justify-center space-x-2"
                    >
                        <Plus size={16} />
                        <span>Add</span>
                    </button>
                 </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Complementos do Estoque</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {inventory.filter(i => i.category !== 'base').map(ing => {
                    const isSelected = !!selectedIngredients.find(i => i.id === ing.id);
                    const isOutOfStock = ing.stockQuantity <= 0;
                    return (
                      <button
                        key={ing.id}
                        disabled={isOutOfStock}
                        onClick={() => toggleIngredient(ing)}
                        className={`p-3 rounded-lg border text-left relative transition-all ${
                          isSelected
                            ? 'border-purple-500 bg-purple-50 ring-1 ring-purple-500'
                            : isOutOfStock 
                                ? 'border-slate-100 bg-slate-50 opacity-50 cursor-not-allowed'
                                : 'border-slate-200 hover:border-purple-300'
                        }`}
                      >
                        <div className="font-medium text-slate-800">{ing.name}</div>
                        {ing.priceExtra > 0 && (
                            <div className="text-xs text-slate-500">+ R$ {ing.priceExtra.toFixed(2)}</div>
                        )}
                         {isSelected && (
                             <div className="absolute top-2 right-2 text-purple-600">
                                 <Check size={16} />
                             </div>
                         )}
                         {isOutOfStock && <div className="text-xs text-red-500 font-bold mt-1">Sem estoque</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 flex justify-between">
           {currentStep > 1 && (
               <button 
                onClick={() => setCurrentStep(prev => prev - 1 as 1|2)}
                className="text-slate-500 hover:text-slate-800 font-medium px-4"
               >
                   Voltar
               </button>
           )}
           <div className="flex-1"></div>
        </div>
      </div>

      {/* Right Panel: Receipt */}
      <div className="w-full md:w-80 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col">
        <div className="p-4 bg-purple-900 text-white rounded-t-2xl">
          <h3 className="font-bold">Resumo do Pedido</h3>
        </div>
        
        <div className="flex-1 p-4 overflow-y-auto">
          {!selectedSize ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <Coffee size={48} className="mb-2 opacity-20" />
              <p>Selecione um tamanho</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-start pb-2 border-b border-dashed border-slate-200">
                <div>
                  <div className="font-bold text-slate-800">
                    {productType === 'acai' ? 'Copo' : 'Marmita'} {selectedSize}
                  </div>
                  <div className="text-xs text-slate-500">Base Tradicional</div>
                </div>
                <div className="font-medium">R$ {basePrice.toFixed(2)}</div>
              </div>

              {selectedIngredients.length > 0 && (
                  <div className="mt-4 border-t border-dashed border-slate-200 pt-3">
                      <div className="flex justify-between items-center mb-2">
                        <div className="text-xs font-bold text-slate-400 uppercase">Adicionais</div>
                        <button 
                            onClick={clearIngredients}
                            className="text-xs text-red-500 hover:text-red-700 flex items-center px-2 py-1 hover:bg-red-50 rounded transition-colors"
                            title="Limpar todos"
                        >
                            <Trash2 size={12} className="mr-1"/> Limpar
                        </button>
                      </div>
                      
                      {selectedIngredients.map(ing => (
                          <div key={ing.id} className="flex justify-between items-center text-sm mb-2 text-slate-600 bg-slate-50 p-2 rounded hover:bg-red-50 transition-colors group">
                              <div className="flex flex-col">
                                  <span className="font-medium">{ing.name}</span>
                                  {ing.priceExtra > 0 && <span className="text-xs text-slate-500">+ R$ {ing.priceExtra.toFixed(2)}</span>}
                              </div>
                              <button 
                                onClick={() => removeIngredient(ing.id)}
                                className="text-slate-400 hover:text-red-500 p-1 rounded-full hover:bg-white transition-colors"
                                title="Remover item"
                              >
                                <X size={16} />
                              </button>
                          </div>
                      ))}
                  </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 rounded-b-2xl">
          <div className="flex justify-between items-center mb-4">
            <span className="text-slate-500">Total</span>
            <span className="text-2xl font-bold text-slate-900">R$ {calculateTotal().toFixed(2)}</span>
          </div>
          
          <div className="flex gap-2 mb-2">
            <button
                onClick={() => handleFinishOrder(true)}
                disabled={!selectedSize}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold shadow-lg shadow-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                title="Imprimir direto (Pix)"
            >
                <Printer size={20} />
            </button>
            <button
                onClick={() => setShowPaymentModal(true)}
                disabled={!selectedSize}
                className="flex-[2] bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-bold shadow-lg shadow-green-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center space-x-2"
            >
                <Check size={20} />
                <span>Finalizar</span>
            </button>
          </div>
          
          <button onClick={reset} className="w-full mt-2 text-slate-400 text-sm hover:text-red-500 flex justify-center items-center space-x-1">
             <Trash2 size={14} /> <span>Cancelar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default POS;
