import React, { useState, useCallback, useEffect } from 'react';
import { 
  View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, useWindowDimensions} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

// --- Theme & Logic ---
import { COLORS } from '@/theme';
import { getSalesByDate, getSaleItemsDetails, getDayTotal } from '@/database/queries';
import { generateDailyReportPDF } from '@/services/printService';

const TransactionItem = ({ item }: { item: any }) => {
  const { width } = useWindowDimensions();
  const [details, setDetails] = useState<any[]>([]);
  const isVente = item.type === 'VENTE';

  const statusColor = isVente ? COLORS.primary : COLORS.danger;
  const statusBg = isVente ? COLORS.primary + '10' : COLORS.danger + '10';

  useEffect(() => {
    if (isVente) {
      const data = getSaleItemsDetails(item.id);
      setDetails(data);
    }
  }, [item.id, isVente]);

  const dynamicAmountSize = width < 360 ? 14 : width > 600 ? 18 : 16;

  return (
    <View style={styles.card}>
      <View style={styles.mainRow}>
        <View style={[styles.iconBadge, { backgroundColor: statusBg }]}>
          <Ionicons 
            name={isVente ? "cart" : "receipt"} 
            size={width < 360 ? 16 : 20} 
            color={statusColor} 
          />
        </View>
        
        <View style={styles.infoCol}>
          <Text style={styles.title} numberOfLines={1}>
            {isVente ? `Vente #${item.id}` : item.description}
          </Text>
          <Text style={styles.timeText}>
            {new Date(item.date).toLocaleTimeString('fr-FR', {
              hour: '2-digit', 
              minute:'2-digit'
            })}
          </Text>
        </View>

        <View style={styles.amountCol}>
          <Text style={[styles.amount, { color: statusColor, fontSize: dynamicAmountSize }]}>
            {isVente ? '+' : '-'} {(item.total_amount ?? 0).toLocaleString('fr-FR')}
          </Text>
          <Text style={styles.currencySmall}>Fc</Text>
        </View>
      </View>

      {isVente && details.length > 0 && (
        <View style={styles.detailBox}>
          {details.map((prod, index) => (
            <View key={index} style={styles.detailRow}>
              <Text style={styles.detailName} numberOfLines={1}>• {prod.name}</Text>
              <View style={styles.detailValues}>
                <Text style={styles.detailQty}>x{prod.quantity}</Text>
                <Text style={styles.detailSubtotal}>
                  {(prod.quantity * (prod.unit_price ?? 0)).toLocaleString('fr-FR')}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default function HistoryScreen() {
  const { width } = useWindowDimensions();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const loadHistory = useCallback(() => {
    const dateString = selectedDate.toISOString().split('T')[0];
    const data = getSalesByDate(dateString);
    setTransactions(data);
  }, [selectedDate]);

  useFocusEffect(useCallback(() => { loadHistory(); }, [loadHistory]));

  const handleExportPDF = async () => {
    if (transactions.length === 0) return Alert.alert("Vide", "Rien à exporter.");
    const dateStr = selectedDate.toISOString().split('T')[0];
    try {
      await generateDailyReportPDF(
        transactions, 
        getDayTotal("VENTE", dateStr), 
        getDayTotal("DEPENSE", dateStr), 
        selectedDate
      );
      Alert.alert("Succès", "Rapport généré !");
    } catch (e) { Alert.alert("Erreur", "PDF échoué."); }
  };

  const dynamicTitleSize = width < 360 ? 20 : width > 600 ? 28 : 24;
  const dynamicTextSize = width < 360 ? 12 : 14;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* HEADER */}
      <View style={[styles.header, { paddingHorizontal: width < 360 ? 12 : 20 }]}>
        <View>
          <Text style={[styles.headerTitle, { fontSize: dynamicTitleSize }]}>Historique</Text>
          <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateBadge}>
            <Ionicons name="calendar" size={14} color={COLORS.primary} />
            <Text style={[styles.dateText, { fontSize: dynamicTextSize }]}>
              {selectedDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
            </Text>
            <Ionicons name="chevron-down" size={14} color={COLORS.subText} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.exportBtn} onPress={handleExportPDF}>
          <Ionicons name="share-outline" size={width < 360 ? 16 : 20} color="white" />
          <Text style={[styles.exportBtnText, { fontSize: dynamicTextSize }]}>Rapport</Text>
        </TouchableOpacity>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          onChange={(e, d) => { setShowDatePicker(false); if (d) setSelectedDate(d); }}
          maximumDate={new Date()}
        />
      )}

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <TransactionItem item={item} />}
        contentContainerStyle={styles.listPadding}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
                <Ionicons name="search-outline" size={40} color={COLORS.subText} />
            </View>
            <Text style={styles.emptyText}>Aucune activité ce jour</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  headerTitle: { fontSize: 24, fontWeight: '900', color: COLORS.text },
  dateBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: COLORS.background,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 4,
    gap: 6
  },
  dateText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  exportBtn: { 
    backgroundColor: COLORS.text, // Ardoise foncée
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 14, 
    paddingVertical: 10, 
    borderRadius: 12,
    gap: 8
  },
  exportBtnText: { color: 'white', fontWeight: '800', fontSize: 13 },
  
  listPadding: { padding: 16, paddingBottom: 40 },
  card: { 
    backgroundColor: COLORS.surface, 
    borderRadius: 18, 
    padding: 16, 
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  mainRow: { flexDirection: 'row', alignItems: 'center' },
  iconBadge: { 
    width: 44, 
    height: 44, 
    borderRadius: 14, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  infoCol: { flex: 1, marginLeft: 15 },
  title: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  timeText: { fontSize: 12, color: COLORS.subText, fontWeight: '600', marginTop: 2 },
  
  amountCol: { alignItems: 'flex-end' },
  amount: { fontSize: 16, fontWeight: '900' },
  currencySmall: { fontSize: 10, color: COLORS.subText, fontWeight: '700' },

  // Détails produits
  detailBox: { 
    marginTop: 15, 
    paddingTop: 12, 
    borderTopWidth: 1, 
    borderTopColor: '#f1f5f9' 
  },
  detailRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 6,
    alignItems: 'center'
  },
  detailName: { flex: 1, fontSize: 13, color: COLORS.text, fontWeight: '500' },
  detailValues: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  detailQty: { fontSize: 12, color: COLORS.subText, fontWeight: '700' },
  detailSubtotal: { fontSize: 13, fontWeight: '700', color: COLORS.text, width: 60, textAlign: 'right' },

  emptyContainer: { alignItems: 'center', marginTop: 80 },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15
  },
  emptyText: { color: COLORS.subText, fontSize: 16, fontWeight: '600' }
});