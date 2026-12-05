import api from "./axios";

/**
 * POST /api/auth/register
 * body: { username, email, password, fullName }
 */
export const registerUser = (payload) => {
  return api.post("/auth/register", {
    username: payload.username,
    email: payload.email,
    password: payload.password,
    fullName: payload.fullName,
  });
};

/**
 * POST /api/auth/login
 * body: { emailOrUsername, password }
 */
export const loginUser = (payload) => {
  return api.post("/auth/login", {
    emailOrUsername: payload.emailOrUsername,
    password: payload.password,
  });
};

/**
 * POST /api/auth/refresh
 * body: { refreshToken }
 */
export const refreshToken = (refreshTokenValue) => {
  return api.post("/auth/refresh", { refreshToken: refreshTokenValue });
};

/**
 * POST /api/auth/forgot-password
 * body: { email }
 */
export const forgotPassword = (email) => {
  return api.post("/auth/forgot-password", { email });
};

/**
 * POST /api/auth/reset-password
 * body: { token, newPassword }
 */
export const resetPassword = ({ token, newPassword }) => {
  return api.post("/auth/reset-password", { token, newPassword });
};

/**
 * GET /api/auth/verify-email?token=...
 */
export const verifyEmail = (token) => {
  return api.get("/auth/verify-email", { params: { token } });
};
