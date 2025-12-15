import api from './index';

export const getCandidates = () => api.get('/api/matches/candidates');

export const swipe = (data) => api.post('/api/matches/swipe', data);
