import { db } from './db';
import { Product, Sale } from '../types/interfaces';

// --- GESTION DU STOCK ---

export const getAllProducts = (): Product[] => {
  const rows = db.getAllSync<any>('SELECT * FROM products ORDER BY name ASC');
  return rows.map((r: any) => ({
    ...r,
    expiry_date: r.expiry_date ? new Date(r.expiry_date).toISOString() : null,
  }));
};


export const addProduct = (name: string, price: number, stock: number, expiryDate?: string | null) => {
  return db.runSync(
    'INSERT INTO products (name, price, stock_quantity, expiry_date) VALUES (?, ?, ?, ?)',
    [name, price, stock, expiryDate ?? null]
  );
};

export const updateStock = (id: number, newQuantity: number) => {
  return db.runSync(
    'UPDATE products SET  stock_quantity = ? WHERE id = ?',
    [newQuantity, id]
  );
};

// --- GESTION DES VENTES & HISTORIQUE ---

export const saveSale = (total: number, items: {id: number, qty: number, price: number}[]) => {
  db.withTransactionSync(() => {
    const result = db.runSync('INSERT INTO sales (total_amount) VALUES (?)', [total]);
    const saleId = result.lastInsertRowId;

    for (const item of items) {
      db.runSync(
        'INSERT INTO sale_items (sale_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [saleId, item.id, item.qty, item.price]
      );

      db.runSync(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.qty, item.id]
      );
    }
  });
};

export const deleteProduct = (id: number) => {
  return db.runSync('DELETE FROM products WHERE id = ?', [id]);
};

export const updateProduct = (id: number, name: string, price: number, stock: number, expiryDate?:string | null) => {
  return db.runSync(
    'UPDATE products SET name = ?, price = ?, stock_quantity = ?, expiry_date = ? WHERE id = ?',
    [name, price, stock, expiryDate ?? null, id]
  );
};

export const searchProducts = (searchTerm: string): Product[] => {
  return db.getAllSync<Product>(
    'SELECT * FROM products WHERE name LIKE ? OR barcode LIKE ?',
    [`%${searchTerm}%`, `%${searchTerm}%`]
  );
};

// Conversion des champs pour éviter les bugs
export const getSalesHistory = (): Sale[] => {
  const rows = db.getAllSync<any>('SELECT * FROM sales ORDER BY date DESC');
  return rows.map((r: any) => ({
    ...r,
    total_amount: Number(r.total_amount), // conversion en nombre
    date: r.date ? new Date(r.date).toISOString() : new Date().toISOString(), // normalisation ISO
  }));
};



/*export const getSaleDetails = (saleId: number) => {
  return db.getAllSync<{ name: string, quantity: number, unit_price: number }>(
    `SELECT p.name, si.quantity, si.unit_price 
     FROM sale_items si 
     JOIN products p ON si.product_id = p.id 
     WHERE si.sale_id = ?`,
    [saleId]
  );
};*/

export const getSaleItemsDetails = (saleId: number) => {
  return db.getAllSync<{
    name: string,
    quantity: number,
    unit_price: number
  }>(
    `SELECT p.name, si.quantity, si.unit_price 
     FROM sale_items si 
     JOIN products p ON si.product_id = p.id 
     WHERE si.sale_id = ?`,
    [saleId]
  );
};


// Récupérer les ventes pour un jour précis 
export const getSalesByDate = (dateIso: string): Sale[] => {
  return db.getAllSync<Sale>(
    `SELECT * FROM sales WHERE date(date) = date(?) ORDER BY id DESC`,
    [dateIso]
  );
};

// Vérifier si un nom de produit existe (insensible à la casse)
export const checkProductExists = (name: string): boolean => {
  const result = db.getFirstSync<{ count: number }>(
    'SELECT COUNT(*) as count FROM products WHERE LOWER(name) = LOWER(?)',
    [name]
  );
  return (result?.count ?? 0) > 0;
};


// --- GESTION DES TRANSACTIONS (VENTES & DÉPENSES) ---
export const addTransaction = (type: 'VENTE' | 'DEPENSE', amount: number, description: string) => {
  return db.runSync(
    'INSERT INTO sales (type, total_amount, description, date) VALUES (?, ?, ?, ?)',
    [type, amount, description, new Date().toISOString()]
  );
};

// Récupérer le total du jour par type
export const getDayTotal = (type: 'VENTE' | 'DEPENSE', dateStr?: string) => {
  const today = new Date().toISOString().split('T')[0];
  const result = db.getFirstSync<{ total: number }>(
    "SELECT SUM(total_amount) as total FROM sales WHERE type = ? AND date(date) = date(?)",
    [type, dateStr || today]
  );
  return result?.total || 0;
};

export const getAllTransaction = () => {
  return db.getAllSync<{
    id:number,
    type: 'VENTE' | 'DEPENSE',
    total_amount : number,
    description : string,
    date: string
  }>(
    'SELECT * FROM sales ORDER BY date DESC'
  );
};




