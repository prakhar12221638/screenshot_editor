import api from "./api";

export const signup = async(payload) => {
    const response = await api.post("/auth/register", payload);
    return response.data;
};

export const login = async(payload) => {
    const response = await api.post("/auth/login", payload);
    return response.data;
};

export const refreshUser = async() => {
    const response = await api.get("/auth/me");
    return response.data;
};