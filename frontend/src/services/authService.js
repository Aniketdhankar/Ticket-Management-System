import api from './api';

// Login
export const login = async (email, password) => {
  const response = await api.post('/login', { email, password });
  return response.data;
};

// Logout
export const logout = async () => {
  const response = await api.post('/logout');
  return response.data;
};

// Register
export const register = async (userData) => {
  const response = await api.post('/register', userData);
  return response.data;
};

// Guest Login
export const guestLogin = async (name, email) => {
  const response = await api.post('/guest-login', { name, email });
  return response.data;
};

// Verify Email with OTP
export const verifyEmail = async (email, otp) => {
  const response = await api.post('/auth/verify-email', { email, otp });
  return response.data;
};

// Resend Verification OTP
export const resendVerificationOTP = async (email) => {
  const response = await api.post('/auth/resend-verification', { email });
  return response.data;
};

// Check Verification Status
export const checkVerificationStatus = async () => {
  const response = await api.get('/auth/verification-status');
  return response.data;
};
