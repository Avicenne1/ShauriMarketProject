import React, { useRef, useEffect } from 'react';
import { 
  View, Text, Modal, TouchableOpacity, FlatList, StyleSheet, PanResponder, Animated, useWindowDimensions, Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/theme';
import { Product } from '@/types/interfaces';

interface CartItem extends Product {
  quantiteAchat: number;
}

interface CartBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  cart: CartItem[];
  total: number;
  onCheckout: () => void;
  onRemove: (id: number) => void;
}

export default function CartBottomSheet({ visible, onClose, cart, total, onCheckout, onRemove }: CartBottomSheetProps) {
  const { width, height } = useWindowDimensions();
  const translateY = useRef(new Animated.Value(height)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, friction: 6 }),
        Animated.timing(overlayOpacity, { toValue: 1, duration: 200, useNativeDriver: true })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, { toValue: height, duration: 200, useNativeDriver: true }),
        Animated.timing(overlayOpacity, { toValue: 0, duration: 200, useNativeDriver: true })
      ]).start();
    }
  }, [visible, height]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 5,
      onPanResponderMove: (_, g) => { if (g.dy > 0) translateY.setValue(g.dy); },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 100) {
          Animated.parallel([
            Animated.timing(translateY, { toValue: height, duration: 200, useNativeDriver: true }),
            Animated.timing(overlayOpacity, { toValue: 0, duration: 200, useNativeDriver: true })
          ]).start(() => onClose());
        } else {
          Animated.spring(translateY, { toValue: 0, useNativeDriver: true, friction: 6 }).start();
        }
      },
    })
  ).current;

  return (
    <Modal visible={visible} animationType="none" transparent>
      <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
        <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]} {...panResponder.panHandlers}>
          <View style={styles.dragHandle} />
          <View style={styles.header}>
            <Text style={styles.title}>Panier ({cart.length})</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {cart.length > 0 ? (
            <FlatList
              data={cart}
              keyExtractor={(item) => "cart-" + item.id}
              renderItem={({ item }) => (
                <View style={styles.itemRow}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemQty}>x{item.quantiteAchat}</Text>
                  <Text style={styles.itemPrice}>{(item.price * item.quantiteAchat).toLocaleString('fr-FR')} Fc</Text>
                  <TouchableOpacity onPress={() => onRemove(item.id)}>
                    <Ionicons name="trash" size={18} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              )}
            />
          ) : (
            <Text style={styles.emptyText}>Panier vide</Text>
          )}

          <View style={styles.footer}>
            <Text style={styles.total}>Total : {Math.round(total).toLocaleString('fr-FR')} Fc</Text>
            <TouchableOpacity 
              style={[styles.checkoutBtn, cart.length === 0 && styles.disabledBtn]} 
              onPress={onCheckout}
              disabled={cart.length === 0}
            >
              <Text style={styles.checkoutText}>VALIDER LA VENTE</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.4)' },
  sheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 12, paddingBottom: Platform.OS === 'ios' ? 40 : 30, maxHeight: '75%', shadowColor: "#000", shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 20 },
  dragHandle: { width: 36, height: 4, backgroundColor: '#e2e8f0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  itemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', padding: 12, borderRadius: 12, marginBottom: 8 },
  itemName: { flex: 2, fontSize: 15, fontWeight: '600', color: COLORS.text },
  itemQty: { flex: 0.5, textAlign: 'center', fontSize: 14, color: COLORS.subText },
  itemPrice: { flex: 1.5, textAlign: 'right', fontSize: 15, fontWeight: '700', color: COLORS.primary },
  footer: { marginTop: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  total: { fontSize: 14, color: COLORS.subText, marginBottom: 4 },
  emptyText: { textAlign: 'center', color: '#95a5a6', marginVertical: 20 },
  checkoutBtn: { backgroundColor: COLORS.primary, paddingVertical: 16, borderRadius: 14, alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 8 },
  disabledBtn: { backgroundColor: '#cbd5e1' },
  checkoutText: { color: COLORS.surface, fontWeight: '800', fontSize: 16, letterSpacing: 0.5 },
});
