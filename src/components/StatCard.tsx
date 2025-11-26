// src/components/StatCard.tsx
import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, Text } from 'react-native-paper';

interface StatCardProps {
  label: string;
  value: string | number;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value }) => (
  <Card style={styles.card} elevation={2}>
    <Card.Content style={styles.content}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </Card.Content>
  </Card>
);

const styles = StyleSheet.create({
  card: { flex: 1, marginHorizontal: 5, marginVertical: 5, borderRadius: 12, backgroundColor: '#fff' },
  content: { alignItems: 'center', paddingVertical: 20 },
  value: { fontSize: 20, fontWeight: 'bold', color: '#6c63ff' },
  label: { fontSize: 12, color: '#555', marginTop: 4 },
});
