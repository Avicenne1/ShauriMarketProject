import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Product } from '@/types/interfaces';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/theme';

interface Props {
  product: Product;
  onEdit: (p: Product) => void;
  onDelete: (id: number) => void;
  onPress?: () => void;
}

export function ProductCard({ product, onEdit, onDelete, onPress }: Props) {
  const { width } = useWindowDimensions();
  const isLowStock = product.stock_quantity <= 5;
  const isExpired = product.expiry_date && new Date(product.expiry_date) < new Date();
  const isExpiringSoon = (() => {
  if (!product.expiry_date) return false;

  const today = new Date();
  const expiry = new Date(product.expiry_date);

  const diffDays =
    (expiry.getTime() - today.getTime()) /
    (1000 * 60 * 60 * 24);

  return diffDays <= 30 && diffDays >= 0;
})();

  const statusColor =
  isExpired
    ? COLORS.danger
    : isExpiringSoon
    ? '#f59e0b'
    : isLowStock
    ? COLORS.danger
    : COLORS.primary;

  // Ajustements dynamiques
  const dynamicFontSize = width < 360 ? 14 : width > 600 ? 18 : 16;
  const dynamicPriceSize = width < 360 ? 15 : width > 600 ? 20 : 17;
  const dynamicPadding = width < 360 ? 10 : 15;

  return (
    <TouchableOpacity 
      activeOpacity={0.7}
      onPress={onPress} 
      style={[styles.card, { borderLeftColor: statusColor, padding: dynamicPadding }]}
    >
      <View style={styles.mainContainer}>
        {/* Section GAUCHE */}
        <View style={styles.infoSection}>
          <Text style={[styles.name, { fontSize: dynamicFontSize }]} numberOfLines={1}>
            {product.name}
          </Text>
          
          <View style={styles.detailsRow}>
            <View style={[styles.badge, { backgroundColor: isLowStock ? COLORS.danger + '15' : '#e2e8f0' }]}>
              <Text style={[styles.stockText, isLowStock && { color: COLORS.danger }]}>
                {product.stock_quantity} en stock
              </Text>
            </View>

            {product.expiry_date && (
              <View style={styles.expiryBox}>
                <Ionicons 
                  name="calendar-outline" 
                  size={width < 360 ? 11 : 13} 
                  color={isExpired ? COLORS.danger : isExpiringSoon ? '#f59e0b': COLORS.subText} 
                />
                <Text style={[styles.expiryText, isExpired && styles.expiredText && isExpiringSoon && !isExpired && styles.expiringSoonText]}>
                  {new Date(product.expiry_date).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year:"numeric" })}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Section DROITE */}
        <View style={styles.rightSection}>
          <Text style={[styles.price, { fontSize: dynamicPriceSize }]}>
            {product.price.toLocaleString('fr-FR')} 
            <Text style={styles.currency}> Fc</Text>
          </Text>
          
          <View style={styles.actionGroup}>
            <TouchableOpacity 
              onPress={() => onEdit(product)} 
              style={[styles.actionBtn, { backgroundColor: COLORS.primary + '10' }]}
            >
              <Ionicons name="pencil" size={16} color={COLORS.primary} />
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => onDelete(product.id)} 
              style={[styles.actionBtn, { backgroundColor: COLORS.danger + '10' }]}
            >
              <Ionicons name="trash" size={16} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginBottom: 12,
    borderLeftWidth: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  mainContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoSection: { flex: 1, paddingRight: 10 },
  name: { fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  detailsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  stockText: { fontSize: 12, fontWeight: '700', color: COLORS.subText },
  expiryBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  expiryText: { fontSize: 12, color: COLORS.subText, fontWeight: '600' },
  expiredText: { color: COLORS.danger, fontWeight: '700' },
  rightSection: { alignItems: 'flex-end', justifyContent: 'space-between', minWidth: 90 },
  price: { fontWeight: '900', color: COLORS.text, marginBottom: 8 },
  currency: { fontSize: 11, color: COLORS.subText, fontWeight: '600' },
  actionGroup: { flexDirection: 'row', gap: 10 },
  actionBtn: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  expiringSoonText: {
  color: '#f59e0b',
  fontWeight: '700'
},
});
