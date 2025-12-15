import api from './index';

// 로그인
export const login = (data) => {
  return api.post('/api/auth/login', data);
};

// 회원가입 (있다면)
export const register = (data) => {
  return api.post('/api/auth/register', data);
};
