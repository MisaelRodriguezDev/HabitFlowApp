import React from 'react';
import { useRouter } from 'expo-router';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../components/BottomNav';
import { StatCard } from '../components/StatCard';
import { useAuth } from '../context/AuthProvider';
import { useHabits } from '../context/HabitProvider';

export const ProfileScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout } = useAuth();
  const {totalHabits, completionRate, activeHabits} = useHabits();

  const goToConfig = () => {
    router.navigate('/profile/config')
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 80 + insets.bottom }} 
        // 80 = altura aproximada del BottomNav
      >
        {/* Header */}
        <View style={styles.header}>
          {/*@ts-ignore */}
          <Image source={user?.image_url || require('@/src/assets/perfil.jpg')} style={styles.profilePic} />
          <Text style={styles.name}>{user?.first_name} {user?.last_name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        {/* Estadísticas */}
        <View style={styles.statsContainer}>
          <StatCard label="Hábitos totales" value={totalHabits} />
          <StatCard label="Ratio de hábitos completados" value={`${completionRate}%`} />
          <StatCard label="Hábitos activos" value={activeHabits} />
        </View>

        {/* Botones */}
        <View style={styles.actions}>
          <Button mode="outlined" icon="cog-outline" onPress={goToConfig} style={styles.button}>
            Configuración
          </Button>
          <Button mode="contained" icon="logout" style={styles.button} onPress={logout}>
            Cerrar sesión
          </Button>
        </View>
      </ScrollView>

      {/* BottomNav fijo */}
      <BottomNav />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#6c63ff',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  profilePic: { width: 100, height: 100, borderRadius: 50, marginBottom: 10 },
  name: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  email: { fontSize: 14, color: '#e0e0ff', marginTop: 4 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 20, paddingHorizontal: 10 },
  actions: { marginTop: 30, paddingHorizontal: 20 },
  button: { marginVertical: 8 },
});
