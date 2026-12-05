import api from "./axios";

/** GET /api/users/{username} */
export const getUserByUsername = (username) => api.get(`/users/${username}`);

/** GET /api/users/me */
export const getMe = () => api.get("/users/me");

/** PUT /api/users/me */
export const updateMe = (payload) => api.put("/users/me", payload);

/** POST /api/users/me/avatar — multipart/form-data */
export const updateAvatar = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/users/me/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

/** POST /api/users/me/change-password */
export const changePassword = (payload) =>
  api.post("/users/me/change-password", payload);

/** POST /api/users/{userId}/follow */
export const toggleFollow = (userId) => api.post(`/users/${userId}/follow`);
