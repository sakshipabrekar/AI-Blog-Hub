import api from "./axios";

/** POST /api/ai/titles */
export const generateTitles = (payload) => api.post("/ai/titles", payload);

/** POST /api/ai/content */
export const generateContent = (payload) => api.post("/ai/content", payload);

/** POST /api/ai/seo */
export const generateSeo = (payload) => api.post("/ai/seo", payload);

/** POST /api/ai/summary */
export const generateSummary = (payload) => api.post("/ai/summary", payload);

/** POST /api/ai/grammar */
export const checkGrammar = (payload) => api.post("/ai/grammar", payload);

/** POST /api/ai/hashtags */
export const generateHashtags = (payload) => api.post("/ai/hashtags", payload);

/** GET /api/ai/trending-news?topic=...&pageSize=... */
export const getTrendingNews = (topic, limit = 12) =>
    api.get("/ai/trending-news", {
        params: { topic, pageSize: limit },
    });