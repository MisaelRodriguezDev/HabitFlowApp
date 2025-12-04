import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import CONFIG from "@/src/config";

const api = axios.create({
  baseURL: CONFIG.apiUrl, 
  timeout: 8000,
  withCredentials: true
});

// Interceptor de solicitudes para incluir el token de autenticación
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("token"); // Recupera el token del almacenamiento local
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // Agrega el token a la cabecera
    }
    return config;
  },
  (error) =>  {
    // Manejo de timeout
    if (error.code === "ECONNABORTED") {
      console.log("Error: la solicitud tardó demasiado y se canceló");
      // Aquí puedes mostrar un mensaje en pantalla, por ejemplo
      // Toast.show({ text: "Servidor lento, inténtalo de nuevo." });
    }

    // Manejo de errores HTTP
    if (error.response) {
      console.log("Error HTTP:", error.response.status);
      // Puedes manejar códigos específicos:
      if (error.response.status === 401) {
        // Token inválido, redirigir al login
        console.log("No autorizado, redirigiendo...");
      }
      if (error.response.status === 500) {
        console.log("Error del servidor, intenta más tarde");
      }
    } else {
      console.log("Error de red o Axios:", error.message);
    }

    // Rechaza la promesa para que los `await` sepan que hubo un error
    return Promise.reject(error);
  
  }
);

// Interceptor de respuestas para manejar errores globales
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorMessage = error.response?.data?.message ?? error.message;
    return Promise.reject(new Error(errorMessage));
  }
);

export default api;