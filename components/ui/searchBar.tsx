import React from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder = "Rechercher..." }: SearchBarProps) {
  const { width } = useWindowDimensions();

  // Ajustements dynamiques
  const dynamicHeight = width < 360 ? 38 : width > 600 ? 50 : 45;
  const dynamicFontSize = width < 360 ? 14 : width > 600 ? 18 : 16;
  const dynamicIconSize = width < 360 ? 16 : 20;

  return (
    <View style={[styles.container, { height: dynamicHeight }]}>
      <Ionicons name="search" size={dynamicIconSize} color="#95a5a6" style={styles.icon} />
      <TextInput
        style={[styles.input, { fontSize: dynamicFontSize }]}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor="#bdc3c7"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={() => onChangeText('')}>
          <Ionicons name="close-circle" size={dynamicIconSize} color="#bdc3c7" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#eee',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  icon: { marginRight: 8 },
  input: { flex: 1, color: '#2c3e50' },
});
