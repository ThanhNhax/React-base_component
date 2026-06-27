import axios from "axios";
import APIClient from "./APIClient";

const axiosInstance = axios.create({
  baseURL: window.CONFIG.API_URL,
  timeout: 100000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token") ?? localStorage.getItem("e_token");
    const organizationCode = localStorage.getItem("OrganizationCode");
    const userSource = localStorage.getItem("UserSource");
    const language = localStorage.getItem("i18nextLng") ?? "en";
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      config.headers.OrganizationCode = organizationCode;
      config.headers.UserSource = userSource;
      config.headers["Accept-Language"] = `${language}`;
      config.headers.Language = `${language}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const authClient = new APIClient(axiosInstance, null, ""); 

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, config } = error || {};
    const isAuthError =
      response?.status === 401 &&
      !config?._retry &&
      !config?.url?.includes("/connect/token"); // tránh lặp vô hạn

    if (!isAuthError) return Promise.reject(error);

    config._retry = true;
    try {
      const refreshed = await authClient.refreshToken();
      if (refreshed?.status !== 200) throw new Error("Refresh failed");
      const newToken = localStorage.getItem("token");
      config.headers.Authorization = `Bearer ${newToken}`;
      return axiosInstance(config); // replay request gốc
    } catch (e) {
     
      return Promise.reject(e);
    }
  }
);

export default axiosInstance;
