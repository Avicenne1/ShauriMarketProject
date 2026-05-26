import React, { useState, useEffect } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  FlatList, 
  TouchableOpacity, 
  Alert,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '@/theme'; 
import { Ionicons } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (amount: number, reason: string) => void;
}

export function ExpenseModal({ visible, onClose, onSave }: Props) {
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);

  const { width, height } = useWindowDimensions();

  const categories = ["Transport", "Facture", "Nourriture", "Salaire", "Loyer", "Divers"];

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem('expenseHistory');
      if (saved) setHistory(JSON.parse(saved));
    })();
  }, []);

  const handleAmountChange = (text: string) => {
    const onlyNumbers = text.replace(/[^0-9]/g, '');
    setAmount(onlyNumbers);
  };

  const handleReasonChange = (text: string) => {
    setReason(text);
    if (text.length > 0) {
      const suggestions = [...new Set([...history, ...categories])].filter(cat =>
        cat.toLowerCase().startsWith(text.toLowerCase())
      );
      setFilteredSuggestions(suggestions);
    } else {
      setFilteredSuggestions([]);
    }
  };

  const handleConfirm = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert("Erreur", "Montant invalide.");
      return;
    }
    if (!reason.trim() || reason.length < 3) {
      Alert.alert("Erreur", "Motif trop court.");
      return;
    }

    const finalReason = reason.trim();
    const newHistory = [finalReason, ...history.filter(r => r !== finalReason)].slice(0, 5);
    setHistory(newHistory);
    await AsyncStorage.setItem('expenseHistory', JSON.stringify(newHistory));

    onSave(numAmount, finalReason);
    setAmount('');
    setReason('');
    setFilteredSuggestions([]);
    onClose();
  };

  // --- Styles dynamiques basés sur la largeur/hauteur ---
  const dynamicStyles = StyleSheet.create({
    content: { 
      backgroundColor: COLORS.surface, 
      borderTopLeftRadius: 30, 
      borderTopRightRadius: 30, 
      padding: width < 360 ? 15 : 25, // 👉 moins de padding sur petits écrans
      paddingBottom: Platform.OS === 'ios' ? 40 : 25,
      width: '100%',
      maxHeight: height * 0.85, // 👉 limite la hauteur à 85% de l’écran
      elevation: 20,
      shadowColor: '#000',
      shadowOpacity: 0.15,
      shadowRadius: 15
    },
    title: { 
      fontSize: width < 360 ? 18 : 20, 
      fontWeight: '800', 
      color: COLORS.text 
    },
    chip: { 
      backgroundColor: COLORS.secondary + '20',
      paddingHorizontal: width < 360 ? 10 : 15, // 👉 chips plus compacts sur petits écrans
      paddingVertical: 8, 
      borderRadius: 20, 
      marginRight: 8,
      borderWidth: 1,
      borderColor: COLORS.secondary + '40'
    },
    chipText: { 
      color: COLORS.secondary, 
      fontWeight: '600',
      fontSize: width < 360 ? 12 : 13
    }
  });

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={dynamicStyles.content}>
          <View style={styles.handle} />
          
          <View style={styles.header}>
            <Ionicons name="receipt" size={24} color={COLORS.primary} />
            <Text style={dynamicStyles.title}>Nouvelle Dépense</Text>
          </View>
          
          <Text style={styles.label}>Combien avez-vous dépensé ?</Text>
          <View style={styles.inputContainer}>
             <Text style={styles.currencyPrefix}>Fc</Text>
             <TextInput 
                placeholder="0" 
                keyboardType="numeric"
                style={styles.amountInput}
                value={amount}
                onChangeText={handleAmountChange}
                placeholderTextColor={COLORS.subText}
             />
          </View>

          <Text style={styles.label}>Pour quel motif ?</Text>
          <TextInput 
            placeholder="Ex: Transport, Facture..." 
            style={styles.reasonInput}
            value={reason}
            onChangeText={handleReasonChange}
            placeholderTextColor={COLORS.subText}
          />

          {filteredSuggestions.length > 0 && (
            <View style={styles.suggestionContainer}>
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={filteredSuggestions}
                    keyExtractor={(item) => item}
                    renderItem={({ item }) => (
                        <TouchableOpacity 
                            style={dynamicStyles.chip} 
                            onPress={() => { setReason(item); setFilteredSuggestions([]); }}
                        >
                            <Text style={dynamicStyles.chipText}>{item}</Text>
                        </TouchableOpacity>
                    )}
                />
            </View>
          )}

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelBtnText}>Annuler</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.saveBtn} onPress={handleConfirm}>
                <Text style={styles.saveBtnText}>Enregistrer la dépense</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { 
    flex: 1, 
    backgroundColor: 'rgba(30, 41, 59, 0.7)', 
    justifyContent: 'flex-end' 
  },
  handle: {
    width: 40,
    height: 5,
    backgroundColor: '#e2e8f0',
    borderRadius: 10,
    alignSelf: 'center',
    marginBottom: 20
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
    gap: 10
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.subText,
    marginBottom: 8,
    marginLeft: 4
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  currencyPrefix: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginRight: 10
  },
  amountInput: { 
    flex: 1,
    paddingVertical: 15, 
    fontSize: 18, 
    fontWeight: '700',
    color: COLORS.text
  },
  reasonInput: { 
    backgroundColor: COLORS.background, 
    padding: 15, 
    borderRadius: 15, 
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10
  },
  suggestionContainer: {
    marginBottom: 20,
    height: 40
  },
  chip: { 
    backgroundColor: COLORS.secondary + '20',
    paddingHorizontal: 15, 
    paddingVertical: 8, 
    borderRadius: 20, 
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.secondary + '40'
  },
  chipText: { 
    color: COLORS.secondary, 
    fontWeight: '600',
    fontSize: 13
  },
  buttons: { 
    flexDirection: 'row', 
    gap: 12,
    marginTop: 10 
  },
  cancelBtn: {
    flex: 1,
    padding: 16,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9'
  },
  cancelBtnText: {
    color: COLORS.subText,
    fontWeight: '700',
    fontSize: 16
  },
  saveBtn: {
    flex: 2,
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 5
  },
  saveBtnText: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: 16
  }
});
