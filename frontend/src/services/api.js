import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8000",

  timeout: 300000,

  headers: {
    "Content-Type": "application/json",
  },
});

const ACCESS_KEY = "civilassist_demo_password";

export const saveDemoPassword = (password) => {
  sessionStorage.setItem(ACCESS_KEY, password);
};

export const getDemoPassword = () => {
  return sessionStorage.getItem(ACCESS_KEY) || "";
};

export const clearDemoPassword = () => {
  sessionStorage.removeItem(ACCESS_KEY);
};

api.interceptors.request.use((config) => {
  const password = getDemoPassword();

  if (password && !config.headers["X-Demo-Password"]) {
    config.headers["X-Demo-Password"] = password;
  }

  return config;
});

export const verifyDemoAccess = async (password) => {
  const response = await api.get("/api/auth/verify", {
    headers: {
      "X-Demo-Password": password,
    },
  });

  return response.data;
};

export const getHealth = async () => {
  const response = await api.get("/api/health");
  return response.data;
};

export const getKnowledgeStatus = async () => {
  const response = await api.get(
    "/api/knowledge/status"
  );

  return response.data;
};

export const getSkills = async () => {
  const response = await api.get("/api/skills");
  return response.data;
};

export const askKnowledgeAssistant = async (message) => {
  const response = await api.post("/api/rag/chat", {
    message,
  });

  return response.data;
};

export const searchKnowledge = async (
  query,
  topK = 5
) => {
  const response = await api.post(
    "/api/knowledge/search",
    {
      query,
      top_k: topK,
    }
  );

  return response.data;
};

export const executeSkill = async (
  skillId,
  userInput
) => {
  const response = await api.post(
    "/api/skills/execute",
    {
      skill_id: skillId,
      user_input: userInput,
    }
  );

  return response.data;
};

export const getErrorMessage = (error) => {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (error.code === "ECONNABORTED") {
    return "The request timed out. Please try again.";
  }

  if (!error.response) {
    return "Unable to connect to the backend. Please try again.";
  }

  return "Something went wrong. Please try again.";
};

export default api;