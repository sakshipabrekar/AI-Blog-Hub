import api from "./axios";

/** GET /api/admin/dashboard */
export const getAdminDashboard = () => api.get("/admin/dashboard");

/** GET /api/admin/users */
export const getAdminUsers = (params = {}) =>
  api.get("/admin/users", { params });

/** PUT /api/admin/users/{userId}/status */
export const updateUserStatus = (userId, payload) =>
  api.put(`/admin/users/${userId}/status`, payload);

/** GET /api/admin/blogs/pending */
export const getPendingBlogs = () => api.get("/admin/blogs/pending");

/** PUT /api/admin/blogs/{blogId}/approve */
export const approveBlog = (blogId) =>
  api.put(`/admin/blogs/${blogId}/approve`);

/** PUT /api/admin/blogs/{blogId}/reject */
export const rejectBlog = (blogId, payload) =>
  api.put(`/admin/blogs/${blogId}/reject`, payload);

/** DELETE /api/admin/blogs/{blogId} */
export const adminDeleteBlog = (blogId) =>
  api.delete(`/admin/blogs/${blogId}`);
