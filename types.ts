
export interface Ingredient {
  id: string;
  name: string;
  category: 'base' | 'fruit' | 'topping' | 'syrup';
  stockQuantity: number;
  unit: string;
  costPerUnit: number;
  priceExtra: number; // Price if added as extra
  minStockThreshold: number;
}

export interface OrderItem {
  id: string;
  size: string;
  basePrice: number;
  ingredients: Ingredient[];
  totalPrice: number;
}

export interface Transaction {
  id: string;
  date: string; // ISO String
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
}

export interface DailyStats {
  date: string;
  totalSales: number;
  totalOrders: number;
}

export interface StoreSettings {
  name: string;
  address: string;
  phone: string;
  receiptFooter: string;
}

export interface AppState {
  inventory: Ingredient[];
  transactions: Transaction[];
  cart: OrderItem[];
}
