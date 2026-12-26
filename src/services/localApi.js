import { monitor } from './feedback'
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:3001',
  timeout: 6000,
})

monitor(api, 'JSON Server (port 3001)')
export default api
