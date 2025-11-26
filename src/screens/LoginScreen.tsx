import { useRouter } from 'expo-router';
import React from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, Alert } from 'react-native';
import { Button, Text, TextInput, useTheme } from 'react-native-paper';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { UserLoginSchema, userLoginData } from '@/src/schemas/user.schema'; // tu esquema Zod
import { useAuth } from '../context/AuthProvider';


export const LoginScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const {login, user} = useAuth();

  const { control, handleSubmit, formState: { errors } } = useForm<userLoginData>({
    resolver: zodResolver(UserLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  const goToRegister = () => router.push('/');

  const onSubmit = (data: userLoginData) => {
    login(data)
    Alert.alert('Login exitoso', `Bienvenido ${data.email}`);
    router.replace('/home');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Image source={require('@/src/assets/icon.png')} style={styles.logo} />

        <Text variant="titleLarge" style={styles.title}>Bienvenido a HabitFlow</Text>
        <Text style={styles.subtitle}>Ingresa tu cuenta para continuar construyendo mejores hábitos</Text>

        {/** Email */}
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <TextInput
              label="Correo electrónico"
              value={value}
              onChangeText={onChange}
              mode="outlined"
              keyboardType="email-address"
              style={styles.input}
              left={<TextInput.Icon icon="email" />}
              error={!!errors.email}
            />
          )}
        />
        {errors.email && <Text style={{ color: 'red', marginBottom: 8 }}>{errors.email.message}</Text>}

        {/** Password */}
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <TextInput
              label="Contraseña"
              value={value}
              onChangeText={onChange}
              mode="outlined"
              secureTextEntry
              style={styles.input}
              left={<TextInput.Icon icon="lock" />}
              error={!!errors.password}
            />
          )}
        />
        {errors.password && <Text style={{ color: 'red', marginBottom: 8 }}>{errors.password.message}</Text>}

        <Button
          mode="contained"
          onPress={handleSubmit(onSubmit)}
          style={styles.button}
          contentStyle={{ paddingVertical: 8 }}
        >
          Iniciar sesión
        </Button>

        <View style={styles.footer}>
          <Text>
            ¿No tienes cuenta?{' '}
            <Text style={{ color: theme.colors.primary }} onPress={goToRegister}>
              Regístrate
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  scrollContainer: { padding: 20, justifyContent: 'center', flexGrow: 1 },
  logo: { width: 100, height: 100, borderRadius: 50, alignSelf: 'center', marginBottom: 20 },
  title: { fontSize: 24, marginBottom: 15, textAlign: 'center', color: '#333' },
  subtitle: { textAlign: 'center', fontSize: 16, color: '#474545ff', marginHorizontal: 15, marginBottom: 20 },
  input: { marginBottom: 15, backgroundColor: '#fff' },
  button: { marginTop: 10, borderRadius: 8, backgroundColor: '#6c63ff' },
  footer: { marginTop: 20, alignItems: 'center' },
});
