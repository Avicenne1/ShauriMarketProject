import * as SQLite from 'expo-sqlite';

// Ouverture de la base de données
export const db = SQLite.openDatabaseSync('boutique_v1.db');

export const setupDatabase = async () => {
  try {
    // Table des produits
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        stock_quantity INTEGER NOT NULL,
        barcode TEXT
      );
    `);

    // Ajout colonne expiry_date
    await db.execAsync(`ALTER TABLE products ADD COLUMN expiry_date TEXT;`).catch(() => {
      console.log("Colonne expiry_date déjà existante");
    });

    // Table des ventes
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date DATETIME DEFAULT CURRENT_TIMESTAMP,
        total_amount REAL NOT NULL
      );
    `);

    // Ajout colonnes type et description
    await db.execAsync(`ALTER TABLE sales ADD COLUMN type TEXT DEFAULT 'VENTE';`).catch(() => {
      console.log("Colonne type déjà existante");
    });

    await db.execAsync(`ALTER TABLE sales ADD COLUMN description TEXT;`).catch(() => {
      console.log("Colonne description déjà existante");
    });

    // Table de liaison pour les articles vendus
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS sale_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sale_id INTEGER,
        product_id INTEGER,
        quantity INTEGER,
        unit_price REAL,
        FOREIGN KEY (sale_id) REFERENCES sales (id)
      );
    `);

    console.log("Tables créées/mises à jour avec succès");
  } catch (error) {
    console.error("Erreur lors de la création/mise à jour des tables", error);
  }
};
