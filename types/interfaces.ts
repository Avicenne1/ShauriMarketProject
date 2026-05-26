export interface Product {
  id: number;
  name: string;
  price: number;
  stock_quantity: number;
  expiry_date?: string;
  barcode?: string;
}

export interface CartItem extends Product {
  quantityToSell: number;
}

export interface Sale {
  id: number;
  date: string;
  total_amount: number;
}

export interface SaleDetail {
  name: string;
  quantity: number;
  unit_price: number;
}