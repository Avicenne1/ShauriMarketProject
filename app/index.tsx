import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, Dimensions} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

// --- Importation du Thème & Types ---
import { COLORS } from '@/theme'; 
import { getAllProducts, saveSale, addTransaction, getDayTotal } from '@/database/queries';
import { Product } from '@/types/interfaces';
import { generateInvoicePDF } from '@/services/printService';

// --- Composants UI ---
import { SearchBar } from '@/components/ui/searchBar';
import { StatCard } from '@/components/stats/StatCard';
import { ExpenseModal } from '@/components/stats/ExpenseModal';
import CartBottomSheet from '@/components/ui/CartBottomSheet';

// Calcul de la largeur pour la réactivité
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 45) / 2; // Calcule 2 colonnes avec marges

interface ItemPanier extends Product {
  quantiteAchat: number;
}

export default function CashierScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<ItemPanier[]>([]);
  const [search, setSearch] = useState('');
  const [totalSales, setTotalSales] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [isExpenseModalVisible, setExpenseModalVisible] = useState(false);
  const [cartVisible, setCartVisible] = useState(false);

  // --- Rafraîchissement des données ---
  const refreshData = useCallback(() => {
    setProducts(getAllProducts());
    setTotalSales(getDayTotal("VENTE"));
    setTotalExpenses(getDayTotal("DEPENSE"));
  }, []);

  useFocusEffect(useCallback(() => { refreshData(); }, [refreshData]));

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  // --- Logique du Panier (Ta version originale) ---
  const addToCart = (product: Product) => {
    if (product.expiry_date) {
      const today = new Date(); today.setHours(0,0,0,0);
      const expiryDate = new Date(product.expiry_date);
      if (expiryDate < today) {
        Alert.alert("Vente interdite", `L'article "${product.name}" est périmé.`);
        return;
      }
    }
    if (product.stock_quantity <= 0) {
      Alert.alert("Stock épuisé", "Cet article n'est plus disponible.");
      return;
    }
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        if (existing.quantiteAchat >= product.stock_quantity) {
          Alert.alert("Limite atteinte", "Stock insuffisant.");
          return prev;
        }
        return prev.map(i => i.id === product.id ? { ...i, quantiteAchat: i.quantiteAchat + 1 } : i);
      }
      return [...prev, { ...product, quantiteAchat: 1 }];
    });
  };

  const removeFromCart = (id: number) => setCart(prev => prev.filter(i => i.id !== id));
  const totalCart = cart.reduce((sum, i) => sum + i.price * i.quantiteAchat, 0);

  // --- Validation Vente & Export PDF (Ta version originale) ---
  const handleCheckout = () => {
    if (cart.length === 0) return;
    Alert.alert(
      "Valider la vente",
      `Confirmer l'encaissement de ${Math.round(totalCart).toLocaleString()} Fc ?`,
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Valider", 
          onPress: async () => {
            try {
              const itemsForDb = cart.map(i => ({ id: i.id, qty: i.quantiteAchat, price: i.price }));
              saveSale(totalCart, itemsForDb);
              
              // FACTURE PDF
              await generateInvoicePDF(cart, totalCart);
              
              Alert.alert("Succès", "Vente enregistrée !");
              setCart([]); 
              setCartVisible(false);
              refreshData();
            } catch {
              Alert.alert("Erreur", "Problème lors de la validation.");
            }
          } 
        }
      ]
    );
  };

  const handleSaveExpense = (amount: number, reason: string) => {
    try {
      addTransaction('DEPENSE', amount, reason);
      refreshData();
      Alert.alert("Succès", "Dépense enregistrée !");
    } catch {
      Alert.alert("Erreur", "Impossible d'enregistrer la dépense.");
    }
  };

  // --- Rendu des produits ---
  const renderProductItem = ({ item }: { item: Product }) => {
    const isExpired = item.expiry_date && new Date(item.expiry_date) < new Date();
    const isOutOfStock = item.stock_quantity <= 0;

    return (
      <TouchableOpacity 
        onPress={() => addToCart(item)}
        disabled={isExpired || isOutOfStock}
        style={[
          styles.productCard, 
          isExpired && styles.cardExpired, 
          isOutOfStock && styles.cardDisabled
        ]}
      >
        <View style={styles.cardHeader}>
            <Text style={[styles.prodName, isExpired && {color: COLORS.danger}]} numberOfLines={1}>
                {item.name}
            </Text>
            <Ionicons 
                name={isExpired ? "ban" : isOutOfStock ? "remove-circle" : "add-circle"} 
                size={22} 
                color={isExpired ? COLORS.danger : isOutOfStock ? COLORS.subText : COLORS.primary} 
            />
        </View>

        {/* Utilisation de COLORS.info pour le prix pour un look Indigo harmonieux */}
        <Text style={[styles.prodPrice, (isExpired || isOutOfStock) && {color: COLORS.subText}]}>
            {item.price.toLocaleString()} Fc
        </Text>

        <View style={[styles.stockBadge, isExpired && {backgroundColor: '#fee2e2'}]}>
            {isExpired ? (
                <Text style={styles.errorText}>Périmé</Text>
            ) : (
                <Text style={[styles.stockText, { color: item.stock_quantity < 5 ? COLORS.danger : COLORS.subText }]}>
                    Stock: {item.stock_quantity}
                </Text>
            )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Sommaire Stats (Responsive) */}
      <View style={styles.statsHeader}>
         <StatCard title="Entrées" amount={totalSales} type="in" />
         <StatCard title="Dépenses" amount={totalExpenses} type="out" />
      </View>

      <View style={styles.content}>
        {/* Barre de Recherche Réactive */}
        <View style={styles.searchRow}>
          <View style={{ flex: 1 }}>
            <SearchBar value={search} onChangeText={setSearch} placeholder="Rechercher un produit..." />
          </View>
          <TouchableOpacity style={styles.expenseAction} onPress={() => setExpenseModalVisible(true)}>
            <Ionicons name="receipt" size={20} color={COLORS.surface} />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Catalogue</Text>
        
        <FlatList
          data={filteredProducts}
          numColumns={2}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderProductItem}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* FAB Panier */}
      <TouchableOpacity 
        style={[styles.cartFab, { backgroundColor: cart.length > 0 ? COLORS.primary : COLORS.subText }]} 
        onPress={() => setCartVisible(true)}
      >
        <Ionicons name="basket" size={28} color={COLORS.surface} />
        {cart.length > 0 && (
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{cart.length}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Composants Modaux */}
      <CartBottomSheet
        visible={cartVisible}
        onClose={() => setCartVisible(false)}
        cart={cart}
        total={totalCart}
        onCheckout={handleCheckout}
        onRemove={removeFromCart}
      />

      <ExpenseModal
        visible={isExpenseModalVisible}
        onClose={() => setExpenseModalVisible(false)}
        onSave={handleSaveExpense}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  statsHeader: { 
    flexDirection: 'row', 
    padding: 15, 
    gap: 10, // Réactivité sur l'espacement
    justifyContent: 'space-between' 
  },
  content: { flex: 1, paddingHorizontal: 15 },
  searchRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10, 
    marginBottom: 5 
  },
  expenseAction: { 
    backgroundColor: COLORS.danger, 
    width: 48, 
    height: 48, 
    borderRadius: 14, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 4,
    shadowColor: COLORS.danger,
    shadowOpacity: 0.2,
    shadowRadius: 5
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: '800', 
    color: COLORS.text, 
    marginVertical: 12 
  },
  listContent: { 
    paddingBottom: 100 // Espace pour le FAB
  },
  columnWrapper: { 
    justifyContent: 'space-between' 
  },
  
  // --- Cartes de produits Réactives ---
  productCard: { 
    backgroundColor: COLORS.surface, 
    width: CARD_WIDTH, // Taille calculée dynamiquement
    padding: 15, 
    borderRadius: 20, 
    marginBottom: 15,
    elevation: 3,
    shadowColor: COLORS.text,
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    borderWidth: 1,
    borderColor: 'transparent'
  },
  cardExpired: { 
    backgroundColor: '#fff1f2', // Teinte très légère de rouge
    borderColor: '#fecaca' 
  },
  cardDisabled: { 
    opacity: 0.6, 
    backgroundColor: '#f1f5f9' 
  },
  cardHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start' 
  },
  prodName: { 
    fontSize: 14, 
    fontWeight: '700', 
    color: COLORS.text, 
    flex: 1, 
    marginRight: 5 
  },
  prodPrice: { 
    fontSize: 16, 
    fontWeight: '900', 
    color: COLORS.info, // On utilise INFO pour rester dans l'indigo/bleu
    marginVertical: 8 
  },
  stockBadge: { 
    backgroundColor: '#f1f5f9', 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 8, 
    alignSelf: 'flex-start' 
  },
  stockText: { 
    fontSize: 11, 
    fontWeight: '600' 
  },
  errorText: { 
    fontSize: 11, 
    fontWeight: '800', 
    color: COLORS.danger 
  },
  
  // --- FAB Réactif ---
  cartFab: { 
    position: 'absolute', 
    right: 20, 
    bottom: 25, 
    width: 65, 
    height: 65, 
    borderRadius: 22, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 10
  },
  cartBadge: { 
    position: 'absolute', 
    top: -5, 
    right: -5, 
    backgroundColor: COLORS.danger, 
    borderRadius: 12, 
    minWidth: 24, 
    height: 24, 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 2, 
    borderColor: COLORS.surface 
  },
  cartBadgeText: { 
    color: COLORS.surface, 
    fontSize: 12, 
    fontWeight: 'bold' 
  },
});