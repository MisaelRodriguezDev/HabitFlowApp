import axios from "axios";
import CONFIG from "@/src/config";

const api = axios.create({
  baseURL: CONFIG.apiUrl, 
  withCredentials: true,
});

// Interceptor de solicitudes para incluir el token de autenticación
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) =>  Promise.reject(new Error(error))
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