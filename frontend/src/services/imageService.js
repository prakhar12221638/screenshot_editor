import api from "./api";

export const uploadImageWithMeta = async(file, meta = {}) => {
    const form = new FormData();

    form.append("image", file); // ✅ FIXED
    form.append("meta", JSON.stringify(meta));

    const response = await api.post("/images/upload", form);
    return response.data;
};

export const fetchHistory = async() => {
    const response = await api.get("/images/history");
    return response.data;
};

export const fetchImageDetails = async(imageId) => {
    const response = await api.get(`/images/${imageId}`);
    return response.data;
};