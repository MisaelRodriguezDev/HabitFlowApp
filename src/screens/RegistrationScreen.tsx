import { useRouter } from 'expo-router';
import React from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, Alert } from 'react-native';
import { Button, Text, TextInput, useTheme, HelperText } from 'react-native-paper';
import { z } from 'zod';
import { UserCreateSchema } from '@/src/schemas/user.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { registerRequest } from '../services/auth';

type UserCreateForm = z.infer<typeof UserCreateSchema>;

export const RegistrationScreen = () => {
  const theme = useTheme();
  const router = useRouter();

  const { control, handleSubmit, watch, setError, formState: { errors } } = useForm<UserCreateForm>({
    resolver: zodResolver(UserCreateSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      username: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const goToLogin = () => {
    router.push('/login');
  };
  const onSubmit = async (data: UserCreateForm) => {
    console.log("reg")
    if (data.password !== data.confirmPassword) {
      setError('confirmPassword', { message: 'Las contraseñas no coinciden' });
      return;
    }

    try {
      console.log("registrando", data)
      const res = await registerRequest(data);
      console.log(res)
      Alert.alert('Registro exitoso', `Bienvenido, ${data.first_name}!`);
      router.push('/login');
    } catch (error: any) {
      console.error(error)
      Alert.alert('Error en el registro', error?.message || error?.detail || 'Algo salió mal');
    }
  };

  const confirmPassword = watch('confirmPassword');
  const password = watch('password');

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Image source={require('@/src/assets/icon.png')} style={styles.logo} />

        <Text variant="titleLarge" style={styles.title}>Bienvenido a HabitFlow</Text>
        <Text style={styles.subtitle}>Crea tu cuenta para comenzar a construir mejores hábitos</Text>

        <Controller
          control={control}
          name="first_name"
          render={({ field: { onChange, value } }) => (
            <>
              <TextInput
                label="Nombre"
                value={value}
                onChangeText={onChange}
                mode="outlined"
                style={styles.input}
                left={<TextInput.Icon icon="account" />}
                error={!!errors.first_name}
              />
              {errors.first_name && <HelperText type="error">{errors.first_name.message}</HelperText>}
            </>
          )}
        />

        <Controller
          control={control}
          name="last_name"
          render={({ field: { onChange, value } }) => (
            <>
              <TextInput
                label="Apellido"
                value={value}
                onChangeText={onChange}
                mode="outlined"
                style={styles.input}
                left={<TextInput.Icon icon="account" />}
                error={!!errors.last_name}
              />
              {errors.last_name && <HelperText type="error">{errors.last_name.message}</HelperText>}
            </>
          )}
        />

        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, value } }) => (
            <>
              <TextInput
                label="Usuario"
                value={value}
                onChangeText={onChange}
                mode="outlined"
                style={styles.input}
                left={<TextInput.Icon icon="account" />}
                error={!!errors.username}
              />
              {errors.username && <HelperText type="error">{errors.username.message}</HelperText>}
            </>
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <>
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
              {errors.email && <HelperText type="error">{errors.email.message}</HelperText>}
            </>
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <>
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
              {errors.password && <HelperText type="error">{errors.password.message}</HelperText>}
            </>
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, value } }) => (
            <>
              <TextInput
                label="Confirmar contraseña"
                value={value}
                onChangeText={onChange}
                mode="outlined"
                secureTextEntry
                style={styles.input}
                left={<TextInput.Icon icon="lock-check" />}
                error={!!errors.confirmPassword || (!!confirmPassword && confirmPassword !== password)}
              />
              {errors.confirmPassword && <HelperText type="error">{errors.confirmPassword.message}</HelperText>}
              {confirmPassword && confirmPassword !== password && !errors.confirmPassword && (
                <HelperText type="error">Las contraseñas no coinciden</HelperText>
              )}
            </>
          )}
        />

        <Button
          mode="contained"
          onPress={handleSubmit(onSubmit)}
          style={styles.button}
          contentStyle={{ paddingVertical: 8 }}
        >
          Registrarse
        </Button>

        <View style={styles.footer}>
          <Text>
            ¿Ya tienes cuenta?{' '}
            <Text style={{ color: theme.colors.primary }} onPress={goToLogin}>
              Inicia sesión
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
