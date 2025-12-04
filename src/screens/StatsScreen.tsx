// src/screens/StatsScreen.tsx
import React, { useMemo } from 'react';
import { Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { LineChart, ProgressChart } from 'react-native-chart-kit';
import { Text } from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../components/BottomNav';
import { StatCard } from '../components/StatCard';
import { useHabits } from '../context/HabitProvider';

export const StatsScreen = () => {
  const { habits, habitLogs, dailyProgress, activeHabits, completionRate } = useHabits();
  const insets = useSafeAreaInsets();
  const screenWidth = Dimensions.get('window').width - 30; // padding horizontal

  /** 🔹 Progreso semanal: array con sumatoria de hábitos completados por día */
  const lineChartData = useMemo(() => {
    // Generar etiquetas para los últimos 7 días
    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().slice(5, 10).replace('-', '/'); // "MM/DD"
    });

    // Contar hábitos completados por día
    const data = days.map((day) => {
      const count = habitLogs.filter(
        (log) => log.status === 'completed' && log.log_date.slice(5, 10) === day.replace('/', '-')
      ).length;
      return count;
    });

    return {
      labels: ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'], // opcional: días fijos
      datasets: [{ data }],
    };
  }, [habitLogs]);

  /** 🔹 Calendario de hábitos cumplidos */
  const markedDates = useMemo(() => {
    const marks: Record<string, { marked: boolean; dotColor: string }> = {};
    habitLogs.forEach((log) => {
      if (log.status === 'completed') {
        const date = log.log_date.slice(0, 10); // "YYYY-MM-DD"
        marks[date] = { marked: true, dotColor: '#6c63ff' };
      }
    });
    return marks;
  }, [habitLogs]);

  /** 🔹 Progreso general promedio */
  const progressValue = useMemo(() => {
    if (habitLogs.length === 0) return 0;
    const completedLogs = habitLogs.filter((log) => log.status === 'completed');
    return completedLogs.length / habitLogs.length;
  }, [habitLogs]);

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
            <StatCard label="Hábitos completados" value={`${completionRate}%`}/>
            <StatCard label="Hábitos activos" value={activeHabits} />
            <StatCard label="Progreso diario" value={`${dailyProgress}%`} />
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
            data={{ data: [progressValue] }}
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
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  safeArea: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 15, paddingTop: 10 },
  header: { marginVertical: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  statsContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  chartTitle: { fontSize: 16, fontWeight: '600', marginTop: 15, color: '#333' },
  chart: { borderRadius: 12, marginVertical: 10 },
  calendar: { borderRadius: 12, marginVertical: 10, marginBottom: 20 },
  bottomNav: { position: 'absolute', left: 0, right: 0 },
});
