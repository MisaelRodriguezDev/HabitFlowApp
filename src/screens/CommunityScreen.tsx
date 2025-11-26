import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomNav } from '@/src/components/BottomNav';

type Challenge = {
  id: string;
  title: string;
  description: string;
  image: string;
  participants: number;
  joined: boolean;
};

export default function CommunityScreen() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulación de carga (en el futuro se integrará FastAPI)
    setTimeout(() => {
      setChallenges([
        {
          id: '1',
          title: '21 Días de Meditación',
          description: 'Reduce el estrés y mejora tu concentración.',
          image: 'https://images.unsplash.com/photo-1552650272-b8a34e21bc4b',
          participants: 143,
          joined: false,
        },
        {
          id: '2',
          title: 'Reto Sin Azúcar',
          description: 'Elimina el azúcar refinada durante 30 días.',
          image: 'https://images.unsplash.com/photo-1571047399553-4e447dc5a0d1',
          participants: 231,
          joined: true,
        },
        {
          id: '3',
          title: 'Lectura Diaria',
          description: 'Lee al menos 10 páginas cada día.',
          image: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0ea',
          participants: 98,
          joined: false,
        },
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const handleJoin = (id: string) => {
    setChallenges(prev =>
      prev.map(ch =>
        ch.id === id ? { ...ch, joined: !ch.joined } : ch
      )
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6c63ff" />
        <Text style={styles.loadingText}>Cargando comunidades...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Encabezado superior */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Comunidad</Text>
          <Text style={styles.subtitle}>
            Únete a desafíos y mejora tus hábitos junto a otros usuarios
          </Text>
        </View>
      </View>

      {/* Lista de retos */}
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {challenges.map(challenge => (
          <View key={challenge.id} style={styles.card}>
            <Image source={{ uri: challenge.image }} style={styles.image} />
            <View style={styles.cardContent}>
              <Text style={styles.challengeTitle}>{challenge.title}</Text>
              <Text style={styles.description}>{challenge.description}</Text>

              <View style={styles.footer}>
                <Text style={styles.participants}>
                  👥 {challenge.participants} participantes
                </Text>

                <TouchableOpacity
                  onPress={() => handleJoin(challenge.id)}
                  style={[
                    styles.joinButton,
                    challenge.joined ? styles.joined : styles.notJoined,
                  ]}
                >
                  <Text
                    style={[
                      styles.joinText,
                      challenge.joined ? styles.joinedText : styles.notJoinedText,
                    ]}
                  >
                    {challenge.joined ? 'Unido' : 'Unirse'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Menú inferior */}
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },

  header: {
    backgroundColor: '#6c63ff',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#e0e0ff',
    fontSize: 14,
    marginTop: 4,
  },

  scrollContainer: { padding: 20, paddingBottom: 80 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 16,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 180,
  },
  cardContent: {
    padding: 14,
  },
  challengeTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  participants: {
    fontSize: 13,
    color: '#6B7280',
  },
  joinButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  notJoined: {
    backgroundColor: '#6c63ff',
  },
  joined: {
    backgroundColor: '#E5E7EB',
  },
  joinText: {
    fontSize: 14,
    fontWeight: '600',
  },
  notJoinedText: {
    color: '#FFFFFF',
  },
  joinedText: {
    color: '#111827',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 12,
    color: '#6B7280',
    fontSize: 15,
  },
});
