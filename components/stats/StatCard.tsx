import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/theme';

interface Props {
  title: string;
  amount: number;
  type: 'in' | 'out';
}

export function StatCard({ title, amount, type }: Props) {
  const { width } = useWindowDimensions();
  const isIn = type === 'in';

  const cardStyle = isIn ? styles.cardIn : styles.cardOut;
  const iconColor = isIn ? COLORS.primary : COLORS.danger;
  const textColor = isIn ? COLORS.primary : COLORS.danger;

  // Ajustements dynamiques selon la largeur
  const dynamicFontSize = width < 360 ? 16 : width > 600 ? 22 : 19;
  const dynamicPadding = width < 360 ? 12 : 16;
  const dynamicIconSize = width < 360 ? 14 : 18;

  return (
    <View style={[styles.card, cardStyle, { padding: dynamicPadding }]}>
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
          <Ionicons 
            name={isIn ? "trending-up" : "trending-down"} 
            size={dynamicIconSize} 
            color={iconColor} 
          />
        </View>
        <Text style={[styles.title, { color: textColor }]}>{title}</Text>
      </View>

      <View style={styles.amountRow}>
        <Text style={[styles.amount, { color: textColor, fontSize: dynamicFontSize }]}>
          {amount.toLocaleString('fr-FR')}
        </Text>
        <Text style={[styles.currency, { color: textColor }]}> Fc</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 20,
    marginHorizontal: 5,
    borderWidth: 1.5,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  cardIn: { 
    backgroundColor: '#eef2ff', 
    borderColor: '#c7d2fe',
  },
  cardOut: { 
    backgroundColor: '#fef2f2', 
    borderColor: '#fecaca',
  },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 12,
    gap: 6
  },
  iconContainer: {
    padding: 6,
    borderRadius: 10,
  },
  title: { 
    fontSize: 11, 
    fontWeight: '800', 
    textTransform: 'uppercase',
    letterSpacing: 0.5 
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  amount: { 
    fontWeight: '900', 
  },
  currency: { 
    fontSize: 13, 
    fontWeight: '700', 
    opacity: 0.8
  }
});
