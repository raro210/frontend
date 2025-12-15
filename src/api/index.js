import axios from 'axios';

// ✅ Render에 배포된 백엔드 주소 (없으면 로컬 개발용)
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// ✅ 요청 인터셉터 (요청 나가기 직전에 실행됨)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // 🔥 여기 중요

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
