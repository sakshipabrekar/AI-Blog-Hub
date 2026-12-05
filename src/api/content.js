import api from "./axios";

/** GET /api/categories */
export const getCategories = () => api.get("/categories");

/** GET /api/tags */
export const getTags = () => api.get("/tags");

/** GET /api/blogs/{blogId}/comments */
export const getComments = (blogId) => api.get(`/blogs/${blogId}/comments`);

/** POST /api/blogs/{blogId}/comments */
export const addComment = (blogId, payload) =>
  api.post(`/blogs/${blogId}/comments`, payload);

/** DELETE /api/blogs/{blogId}/comments/{commentId} */
export const deleteComment = (blogId, commentId) =>
  api.delete(`/blogs/${blogId}/comments/${commentId}`);

/** POST /api/upload/image — multipart/form-data */
export const uploadImage = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/upload/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
