// src/screens/StatsScreen.tsx
import React from 'react';
import { Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { LineChart, ProgressChart } from 'react-native-chart-kit';
import { Text } from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../components/BottomNav';
import { StatCard } from '../components/StatCard';

export const StatsScreen = () => {
  const insets = useSafeAreaInsets();
  const screenWidth = Dimensions.get('window').width - 30; // padding horizontal

  const stats = {
    habitsCompleted: 42,
    maxStreak: 12,
    activeHabits: 7,
    weeklyProgress: 0.8, // 0 a 1
  };

  // Datos de gráfica de barras (ejemplo)
  const lineChartData = {
    labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    datasets: [{ data: [3, 4, 2, 5, 4, 6, 5] }],
  };

  // Días que cumplió hábitos (ejemplo)
  const markedDates = {
    '2025-09-22': { marked: true, dotColor: '#6c63ff' },
    '2025-09-23': { marked: true, dotColor: '#6c63ff' },
    '2025-09-24': { marked: true, dotColor: '#6c63ff' },
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 80 + insets.bottom }
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Encabezado */}
          <View style={styles.header}>
            <Text style={styles.title}>Estadísticas</Text>
            <Text style={styles.subtitle}>Visualiza tu progreso y hábitos cumplidos</Text>
          </View>

          {/* Tarjetas de estadísticas */}
          <View style={styles.statsContainer}>
            <StatCard label="Hábitos completados" value={stats.habitsCompleted} />
            <StatCard label="Racha máxima" value={stats.maxStreak} />
            <StatCard label="Hábitos activos" value={stats.activeHabits} />
          </View>

          {/* Gráfica de progreso semanal */}
          <Text style={styles.chartTitle}>Progreso semanal</Text>
          <LineChart
            data={lineChartData}
            width={screenWidth}
            height={220}
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
              labelColor: () => '#333',
              style: { borderRadius: 12 },
              propsForDots: { r: '6', strokeWidth: '2', stroke: '#6c63ff' },
            }}
            style={styles.chart}
          />

          {/* Gráfico circular de progreso general */}
          <Text style={styles.chartTitle}>Progreso general</Text>
          <ProgressChart
            data={{ data: [stats.weeklyProgress] }}
            width={screenWidth}
            height={150}
            strokeWidth={12}
            radius={50}
            chartConfig={{
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
              strokeWidth: 2,
            }}
            style={styles.chart}
          />

          {/* Calendario de hábitos */}
          <Text style={styles.chartTitle}>Calendario de hábitos cumplidos</Text>
          <Calendar
            markingType='dot'
            markedDates={markedDates}
            style={styles.calendar}
          />
        </ScrollView>

        {/* BottomNav fijo */}
        <View style={[styles.bottomNav, { bottom: insets.bottom }]}>
          <BottomNav />
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 10,
  },
  header: { 
    marginVertical: 20 
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  subtitle: { 
    fontSize: 14, 
    color: '#666', 
    marginTop: 4 
  },
  statsContainer: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between' 
  },
  chartTitle: { 
    fontSize: 16, 
    fontWeight: '600', 
    marginTop: 15, 
    color: '#333' 
  },
  chart: { 
    borderRadius: 12, 
    marginVertical: 10 
  },
  calendar: { 
    borderRadius: 12, 
    marginVertical: 10,
    marginBottom: 20 
  },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});