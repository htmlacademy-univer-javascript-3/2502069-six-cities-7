import axios from 'axios';
import {getToken} from './token';

const API_URL = 'https://14.design.htmlacademy.pro/six-cities';
const REQUEST_TIMEOUT_MS = 5000;

export function createApi() {
  const api = axios.create({
    baseURL: API_URL,
    timeout: REQUEST_TIMEOUT_MS,
  });

  api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
      config.headers.set('X-Token', token);
    }
    return config;
  });

  return api;
}
