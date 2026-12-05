import api from "./axios";

/** GET /api/blogs — supports query params like page, search, category, tag */
export const getBlogs = (params = {}) => api.get("/blogs", { params });

/** POST /api/blogs */
export const createBlog = (payload) => api.post("/blogs", payload);

/** GET /api/blogs/trending */
export const getTrendingBlogs = () => api.get("/blogs/trending");

/** GET /api/blogs/{slug} */
export const getBlogBySlug = (slug) => api.get(`/blogs/${slug}`);

/** PUT /api/blogs/{id} */
export const updateBlog = (id, payload) => api.put(`/blogs/${id}`, payload);

/** DELETE /api/blogs/{id} */
export const deleteBlog = (id) => api.delete(`/blogs/${id}`);

/** POST /api/blogs/{id}/like */
export const likeBlog = (id) => api.post(`/blogs/${id}/like`);

/** POST /api/blogs/{id}/save */
export const saveBlog = (id) => api.post(`/blogs/${id}/save`);

/** GET /api/blogs/saved */
export const getSavedBlogs = () => api.get("/blogs/saved");
