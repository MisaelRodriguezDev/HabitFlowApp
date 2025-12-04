import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import { useRouter } from "expo-router";
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { loginRequest } from "@/src/services/auth";
import { getUserRequest } from "@/src/services/user";
import type { userReadData, userLoginData } from "@/src/schemas/user.schema";

interface AuthContextType {
  user: userReadData | null;
  loading: boolean;
  error: string | null;
  setUser: (data: userReadData | null) => void;
  login: (data: userLoginData) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const router = useRouter();
  const [user, setUser] = useState<userReadData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (loginData: userLoginData) => {
    try {
      console.log("authp login")
      setLoading(true);
      setError(null);

      // Llamada al endpoint de autenticación
      // response es {access_token: "frvfrg", token_type: "Bearer"}
      const response = await loginRequest(loginData);
      console.log(response)

      // Guardar token (opcional: usar AsyncStorage o SecureStore)
      //@ts-ignore
      await AsyncStorage.setItem("token", response.access_token);
      // Obtener el perfil del usuario autenticado
      const data = await getUserRequest();
      console.log(data)
      //@ts-ignore
      setUser(data);
      //@ts-ignore
      Alert.alert('Login exitoso', `Bienvenido ${data.email}`);

      router.replace("/home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de autenticación");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const logout = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem("token"); // opcional
    router.replace("/");
  }, [router]);

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      setUser,
      login,
      logout,
    }),
    [user, loading, error, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
