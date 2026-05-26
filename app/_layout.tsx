import React, { useEffect, useState, useRef } from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { 
  View, 
  ActivityIndicator, 
  Text, 
  StyleSheet, 
  StatusBar, 
  TouchableOpacity,
  useWindowDimensions,
  Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { setupDatabase } from '@/database/db';

const COLORS = {
  primary: '#6366f1',
  background: '#f8fafc',
  surface: '#ffffff',
  textLight: '#ffffff',
  muted: '#94a3b8',
};

// --- Header animé ---
const MarketHeader = ({ isTablet }: { isTablet: boolean }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.headerContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.headerContent}>
        <View>
          <Text style={[styles.brandMain, { fontSize: isTablet ? 28 : 22 }]}>SHAURI</Text>
          <Text style={[styles.brandSub, { fontSize: isTablet ? 14 : 12 }]}>MARKET</Text>
        </View>
        <TouchableOpacity style={styles.notificationBadge} activeOpacity={0.7}>
          <Ionicons name="notifications" size={isTablet ? 26 : 20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

// --- TabBar animé ---
const AnimatedTabBar = ({ children }: { children: React.ReactNode }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>{children}</Animated.View>;
};

export default function RootLayout() {
  const [dbLoaded, setDbLoaded] = useState(false);
  const { width } = useWindowDimensions();
  const isTablet = width > 600;

  useEffect(() => {
    setupDatabase()
      .then(() => setDbLoaded(true))
      .catch((err) => console.error("Erreur d'initialisation DB:", err));
  }, []);

  if (!dbLoaded) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loaderText}>Chargement de la base de données...</Text>
      </View>
    );
  }

  return (
    <View style={styles.masterContainer}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.muted,
            tabBarStyle: [styles.tabBar, { height: isTablet ? 80 : 70 }],
            header: () => <MarketHeader isTablet={isTablet} />,
            tabBarLabelStyle: [styles.tabLabel, { fontSize: isTablet ? 14 : 12 }],
            sceneStyle: [
              styles.sceneContainer,
              { borderTopLeftRadius: isTablet ? 40 : 30, borderTopRightRadius: isTablet ? 40 : 30 }
            ],
            tabBarBackground: () => <AnimatedTabBar><View style={styles.tabBar} /></AnimatedTabBar>,
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Caisse',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? "cart" : "cart-outline"} size={isTablet ? 28 : 24} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="stock"
            options={{
              title: 'Stock',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? "cube" : "cube-outline"} size={isTablet ? 28 : 24} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="history"
            options={{
              title: 'Historique',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? "time" : "time-outline"} size={isTablet ? 28 : 24} color={color} />
              ),
            }}
          />
        </Tabs>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  masterContainer: { flex: 1, backgroundColor: COLORS.primary },
  safeArea: { flex: 1, paddingHorizontal: 8 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loaderText: { marginTop: 10, color: COLORS.muted, fontSize: 14 },
  headerContainer: { backgroundColor: COLORS.primary, paddingVertical: 15, paddingHorizontal: 10 },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandMain: { fontWeight: '900', color: '#fff', letterSpacing: 2, lineHeight: 22 },
  brandSub: { fontWeight: '400', color: 'rgba(255,255,255,0.7)', letterSpacing: 4 },
  notificationBadge: { backgroundColor: '#fff', padding: 8, borderRadius: 12, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  sceneContainer: { backgroundColor: COLORS.background, overflow: 'hidden' },
  tabBar: { backgroundColor: '#fff', borderTopWidth: 0, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, marginBottom: 5, shadowColor: "#000", shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 5 },
  tabLabel: { fontWeight: '600', marginTop: 2 }
});
