import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// Adjuntar token JWT automáticamente a cada petición
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

export const authAPI = {
  login:    (data) => api.post('/auth/login',    data),
  register: (data) => api.post('/auth/register', data),
}

export const recomAPI = {
  manual: (data) => api.post('/recomendacion/manual', data),
  auto:   (data) => api.post('/recomendacion/auto',   data),
}

export const historialAPI = {
  guardar:      (data) => api.post('/historial/guardar',       data),
  misConsultas: ()     => api.get('/historial/mis-consultas'),
}

export default api
