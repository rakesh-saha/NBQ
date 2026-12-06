export const ENV = {
  USE_MOCK_API: process.env.NEXT_PUBLIC_USE_MOCK_API !== 'false',
  API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080',
};