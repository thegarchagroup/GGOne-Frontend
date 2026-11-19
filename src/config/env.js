// Single place that reads Vite env vars
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:1803').replace(/\/+$/, '')
export const BASE_PATH = import.meta.env.BASE_URL // from vite `base`
export const TOKEN_KEY = 'tgg_portal_token'
