import React, { useState, useEffect } from 'react';
import { 
  View, FlatList, StyleSheet, Alert, Modal, Text, TouchableOpacity, KeyboardAvoidingView, Platform, useWindowDimensions 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

// --- Theme & Logic ---
import { COLORS } from '@/theme';
import { getAllProducts, addProduct, updateProduct, deleteProduct, checkProductExists } from '@/database/queries';
import { Product } from '@/types/interfaces';

// --- UI Components ---
import { Input } from '@/components/ui/Input';
import { ProductCard } from '@/components/business/ProductCard';
import { SearchBar } from '@/components/ui/searchBar';

export default function StockScreen() {
  const { width} = useWindowDimensions();

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);
  const [showExpiryPicker, setShowExpiryPicker] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', price: '', stock: '', expiryDate: null as Date | null });

  useEffect(() => { loadProducts(); }, []);
  const loadProducts = () => setProducts(getAllProducts());

  const lowStockCount = products.filter(p => p.stock_quantity < 5).length;

  const openForm = (p?: Product) => {
    if (p) {
      setEditingId(p.id);
      setForm({ 
        name: p.name,
        price: p.price.toString(), 
        stock: p.stock_quantity.toString(), 
        expiryDate: p.expiry_date ? new Date(p.expiry_date) : null
      });
    } else {
      setEditingId(null);
      setForm({ name: '', price: '', stock: '', expiryDate: null });
    }
    setModalVisible(true);
  };

  const handleNumericInput = (text: string, field: 'price' | 'stock') => {
    const cleaned = field === 'price' 
      ? text.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1')
      : text.replace(/[^0-9]/g, '');
    setForm({...form, [field]: cleaned});
  };

  const handleSave = () => {
    const { name, price, stock, expiryDate } = form;
    const numPrice = parseFloat(price);
    const numStock = parseInt(stock);

    if (!name || isNaN(numPrice) || isNaN(numStock)) {
      return Alert.alert("Champs invalides", "Veuillez remplir correctement le formulaire.");
    }

    if (!editingId && checkProductExists(name)) {
      return Alert.alert("Doublon", "Cet article existe déjà dans votre stock.");
    }

    const expiryStr = expiryDate ? expiryDate.toISOString().split('T')[0] : null;

    if (editingId) {
      updateProduct(editingId, name, numPrice, numStock, expiryStr);
    } else {
      addProduct(name, numPrice, numStock, expiryStr);
    }

    setModalVisible(false);
    loadProducts();
  };

  const handleDelete = (id: number) => {
    Alert.alert("Suppression", "Voulez-vous vraiment retirer cet article du stock ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => {
          deleteProduct(id);
          loadProducts();
      }}
    ]);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  // --- Ajustements dynamiques ---
  const dynamicTitleSize = width < 360 ? 20 : width > 600 ? 28 : 24;
  const dynamicSubtitleSize = width < 360 ? 12 : 14;
  const fabSize = width < 360 ? 50 : width > 600 ? 72 : 64;

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.headerSection}>
        <View>
          <Text style={[styles.pageTitle, { fontSize: dynamicTitleSize }]}>Gestion Stock</Text>
          <Text style={[styles.pageSubtitle, { fontSize: dynamicSubtitleSize }]}>
            {products.length} articles enregistrés
          </Text>
        </View>
        {lowStockCount > 0 && (
          <View style={styles.alertBadge}>
            <Ionicons name="warning" size={14} color={COLORS.danger} />
            <Text style={styles.alertText}>{lowStockCount} alertes</Text>
          </View>
        )}
      </View>

      <View style={styles.searchWrapper}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Rechercher dans l'inventaire..." />
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ProductCard 
            product={item} 
            onEdit={() => openForm(item)} 
            onDelete={handleDelete} 
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <TouchableOpacity 
        style={[styles.fab, { width: fabSize, height: fabSize, borderRadius: fabSize / 3 }]} 
        onPress={() => openForm()}
      >
        <Ionicons name="add" size={fabSize * 0.5} color="white" />
      </TouchableOpacity>

      {/* MODAL FORM */}
      <Modal visible={isModalVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {editingId ? "Modifier l'article" : "Ajouter au stock"}
            </Text>
            
            <View style={styles.formGap}>
                <Input 
                    label="Désignation du produit" 
                    value={form.name} 
                    onChangeText={(t) => setForm({...form, name: t})}
                    placeholder="Ex: Sac de Riz 25kg"
                />
                
                <View style={styles.row}>
                    <View style={{ flex: 1 }}>
                        <Input 
                            label="Prix de vente (Fc)" 
                            keyboardType="numeric" 
                            value={form.price} 
                            onChangeText={(t) => handleNumericInput(t, 'price')} 
                        />
                    </View>
                    <View style={{ width: 15 }} />
                    <View style={{ flex: 1 }}>
                        <Input 
                            label="Quantité initiale" 
                            keyboardType="numeric" 
                            value={form.stock} 
                            onChangeText={(t) => handleNumericInput(t, 'stock')} 
                        />
                    </View>
                </View>

                <TouchableOpacity 
                    style={styles.datePickerBtn} 
                    onPress={() => setShowExpiryPicker(true)}
                >
                    <Ionicons name="calendar" size={20} color={COLORS.primary} />
                    <Text style={styles.datePickerText}>
                        {form.expiryDate 
                        ? `Expire le : ${form.expiryDate.toLocaleDateString("fr-FR")}` 
                        : "Définir une date d'expiration (Optionnel)"}
                    </Text>
                </TouchableOpacity>
            </View>

            {showExpiryPicker && (
              <DateTimePicker
                value={form.expiryDate || new Date()}
                mode="date"
                onChange={(e, d) => {
                  setShowExpiryPicker(false);
                  if (d) setForm({...form, expiryDate: d});
                }}
              />
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.btnCancel} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnSave} onPress={handleSave}>
                <Text style={styles.btnSaveText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10
  },
  pageTitle: { fontSize: 24, fontWeight: '900', color: COLORS.text },
  pageSubtitle: { fontSize: 14, color: COLORS.subText, fontWeight: '600' },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 5
  },
  alertText: { color: COLORS.danger, fontWeight: '700', fontSize: 12 },
  searchWrapper: { paddingHorizontal: 15, marginBottom: 10 },
  listContent: { paddingHorizontal: 15, paddingBottom: 100 },
  
  // Modal Style
  modalOverlay: { flex: 1, backgroundColor: 'rgba(30, 41, 59, 0.6)', justifyContent: 'flex-end' },
  modalContent: { 
    backgroundColor: COLORS.surface, 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    padding: 25,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20
  },
  modalHandle: { width: 40, height: 4, backgroundColor: '#e2e8f0', borderRadius: 2, alignSelf: 'center', marginBottom: 15 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 20 },
  formGap: { gap: 15 },
  row: { flexDirection: 'row' },
  datePickerBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: COLORS.background, 
    padding: 15, 
    borderRadius: 15, 
    borderWidth: 1, 
    borderColor: '#e2e8f0',
    gap: 10
  },
  datePickerText: { color: COLORS.text, fontWeight: '600' },
  modalButtons: { flexDirection: 'row', marginTop: 25, gap: 12 },
  btnCancel: { flex: 1, padding: 16, borderRadius: 15, backgroundColor: '#f1f5f9', alignItems: 'center' },
  btnCancelText: { color: COLORS.subText, fontWeight: '700' },
  btnSave: { flex: 2, padding: 16, borderRadius: 15, backgroundColor: COLORS.primary, alignItems: 'center' },
  btnSaveText: { color: 'white', fontWeight: '700' },

  fab: { 
    position: 'absolute', 
    right: 25, 
    bottom: 25, 
    backgroundColor: COLORS.primary, 
    width: 64, 
    height: 64, 
    borderRadius: 22, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 10
  }
});