// src/screens/ConfigScreen.tsx
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Switch, Alert, TouchableOpacity } from 'react-native';
import { Button, Text, Divider, List, TextInput } from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../components/BottomNav';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthProvider';
import { updateUserRequest } from '../services/user';
import { UserUpdateSchema, type userUpdateData } from '../schemas/user.schema';
import { z } from 'zod';

export const ConfigScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, setUser } = useAuth();
  /*
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [weeklyReports, setWeeklyReports] = useState(true);
*/
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(user);

  /** 🔹 Guardar cambios usando updateUserRequest y Zod */
  const handleSave = async () => {
    try {
      // Crear payload validado
      const payload: userUpdateData = UserUpdateSchema.parse({
        first_name: editedUser?.first_name,
        last_name: editedUser?.last_name,
        email: editedUser?.email,
        phone: editedUser?.phone,
        username: editedUser?.username,
        enabled: editedUser?.enabled,
      });

      // Enviar petición de actualización
      if (user?.id) {
        await updateUserRequest(user.id, payload);
        // Actualizar contexto
        setUser({ ...user, ...payload });
        setIsEditing(false);
        Alert.alert('✅ Éxito', 'Los cambios se han guardado correctamente');
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        Alert.alert('Error de validación', err.errors.map(e => e.message).join('\n'));
      } else if (err instanceof Error) {
        Alert.alert('Error', err.message);
      } else {
        Alert.alert('Error', 'No se pudo guardar la información');
      }
    }
  };

  const handleCancel = () => {
    setEditedUser(user);
    setIsEditing(false);
  };

  const configOptions = [
    /*{
      icon: 'bell-outline',
      title: 'Notificaciones',
      description: 'Recibir recordatorios de hábitos',
      type: 'switch',
      value: notifications,
      onValueChange: setNotifications,
    },
    {
      icon: 'chart-box-outline',
      title: 'Reportes semanales',
      description: 'Enviar resumen semanal por email',
      type: 'switch',
      value: weeklyReports,
      onValueChange: setWeeklyReports,
    },*/
    {
      icon: 'information-outline',
      title: 'Acerca de',
      description: 'Versión 1.0.0',
      type: 'button',
      onPress: () => console.log('Acerca de'),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={{
          paddingBottom: 90 + insets.bottom,
          paddingHorizontal: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Encabezado */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
            <List.Icon icon="arrow-left" color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Configuración</Text>
            <Text style={styles.subtitle}>Personaliza tu experiencia</Text>
          </View>
        </View>

        {/* Información personal */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Información Personal</Text>
            {!isEditing ? (
              <Button 
                mode="text" 
                icon="pencil"
                onPress={() => setIsEditing(true)}
                textColor="#6c63ff"
              >
                Editar
              </Button>
            ) : (
              <View style={styles.editButtons}>
                <Button 
                  mode="text" 
                  onPress={handleCancel}
                  textColor="#999"
                >
                  Cancelar
                </Button>
                <Button 
                  mode="text" 
                  onPress={handleSave}
                  textColor="#6c63ff"
                >
                  Guardar
                </Button>
              </View>
            )}
          </View>

          {isEditing ? (
            <View style={styles.editForm}>
              <TextInput
                label="Nombre"
                value={editedUser?.first_name}
                onChangeText={(text) => setEditedUser({ ...editedUser, first_name: text })}
                mode="outlined"
                style={styles.input}
              />
              <TextInput
                label="Apellido"
                value={editedUser?.last_name}
                onChangeText={(text) => setEditedUser({ ...editedUser, last_name: text })}
                mode="outlined"
                style={styles.input}
              />
              <TextInput
                label="Email"
                value={editedUser?.email}
                onChangeText={(text) => setEditedUser({ ...editedUser, email: text })}
                mode="outlined"
                style={styles.input}
                keyboardType="email-address"
              />
              <TextInput
                label="Teléfono"
                value={editedUser?.phone}
                onChangeText={(text) => setEditedUser({ ...editedUser, phone: text })}
                mode="outlined"
                style={styles.input}
                keyboardType="phone-pad"
              />
            </View>
          ) : (
            <View style={styles.userInfo}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nombre</Text>
                <Text style={styles.infoValue}>{user?.first_name} {user?.last_name}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{user?.email}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Teléfono</Text>
                <Text style={styles.infoValue}>{user?.phone}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Configuración general */}
        <View style={styles.configContainer}>
          {configOptions.map((option, index) => (
            <View key={option.title}>
              <TouchableOpacity
                disabled={option.type === 'switch'}
                onPress={option.onPress}
                style={styles.optionRow}
                activeOpacity={option.type === 'switch' ? 1 : 0.7}
              >
                <View style={styles.optionInfo}>
                  <List.Icon icon={option.icon} color="#6c63ff" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>{option.title}</Text>
                    <Text style={styles.optionDescription}>{option.description}</Text>
                  </View>
                </View>
                {option.type === 'switch' ? (
                  <Switch
                    value={option.value}
                    onValueChange={option.onValueChange}
                    trackColor={{ false: '#ccc', true: '#6c63ff' }}
                    thumbColor={option.value ? '#fff' : '#f4f3f4'}
                  />
                ) : (
                  <List.Icon icon="chevron-right" color="#bbb" />
                )}
              </TouchableOpacity>

              {index < configOptions.length - 1 && (
                <Divider style={styles.divider} />
              )}
            </View>
          ))}
        </View>

        {/* Botón de restaurar */}
        <View style={styles.actions}>
          <Button
            mode="outlined"
            icon="backup-restore"
            style={styles.button}
            textColor="#6c63ff"
            onPress={() =>
              Alert.alert(
                'Restaurar configuración',
                '¿Estás seguro de que deseas restaurar todos los valores por defecto?',
                [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Restaurar', style: 'destructive' },
                ]
              )
            }
          >
            Restaurar valores por defecto
          </Button>
        </View>
      </ScrollView>

      <BottomNav />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6c63ff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 18,
    marginBottom: 20,
    marginTop: 8,
  },
  backIcon: { marginRight: 8 },
  headerContent: { flex: 1 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 14, color: '#e0e0ff', marginTop: 4 },
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  editButtons: { flexDirection: 'row', gap: 8 },
  editForm: { gap: 12 },
  input: { backgroundColor: '#fff' },
  userInfo: { gap: 10, marginTop: 4 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  infoLabel: { fontSize: 14, color: '#666', fontWeight: '500' },
  infoValue: { fontSize: 14, color: '#333' },
  configContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  optionInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  optionText: { marginLeft: 10, flex: 1 },
  optionTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  optionDescription: { fontSize: 13, color: '#666', marginTop: 2 },
  divider: { marginLeft: 46, borderColor: '#eee' },
  actions: { marginBottom: 20 },
  button: {
    borderColor: '#6c63ff',
    borderWidth: 1.2,
    borderRadius: 12,
    paddingVertical: 6,
  },
});
