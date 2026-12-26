import { monitor } from './feedback'
import axios from 'axios'

const rawgApi = axios.create({
  baseURL: import.meta.env.VITE_RAWG_BASE_URL || 'https://api.rawg.io/api',

  timeout: 10000,

  params: {
    key: import.meta.env.VITE_RAWG_API_KEY,
  },
})

monitor(rawgApi, 'RAWG')
rawgApi.interceptors.request.use((config) => {
  if (!import.meta.env.VITE_RAWG_API_KEY) {
    throw Object.assign(new Error('Missing RAWG key'), { configMissing: true })
  }
  return config
})

export default rawgApi
