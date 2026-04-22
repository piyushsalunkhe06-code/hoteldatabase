// src/api.js — Axios instance pre-configured for the backend

import axios from 'axios'

const api = axios.create({
  baseURL: '/api',          // proxied to http://localhost:5000/api via vite
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000
})

export default api
