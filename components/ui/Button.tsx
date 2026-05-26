import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'danger' | 'success';
  loading?: boolean;
}

export const Button = ({ title, onPress, variant = 'primary', loading }: ButtonProps) => {
  const getBackgroundColor = () => {
    if (variant === 'danger') return '#e74c3c';
    if (variant === 'success') return '#2ecc71';
    return '#3498db';
  };

  return (
    <TouchableOpacity 
      style={[styles.button, { backgroundColor: getBackgroundColor() }]} 
      onPress={onPress}
      disabled={loading}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.text}>{title}</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: { padding: 15, borderRadius: 8, alignItems: 'center', marginVertical: 5 },
  text: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});