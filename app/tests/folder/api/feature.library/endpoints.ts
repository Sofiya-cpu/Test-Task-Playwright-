const BASE_URL = "http://localhost:3001";

export const endpoints = {
  login: `${BASE_URL}/auth/login`,
  features: `${BASE_URL}/features`,
  deleteFeature: (id: string) => `${BASE_URL}/features/${id}`,
  featureById: (id: string) => `${BASE_URL}/features/${id}`,
};
