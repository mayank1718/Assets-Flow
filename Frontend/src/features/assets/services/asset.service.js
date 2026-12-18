import axios from "axios";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const assetApiInstance = axios.create({
  baseURL: `${API_BASE}/api/assets`,
  withCredentials: true,
});

export const createAsset = async (assetData) => {
  const response = await assetApiInstance.post("/", assetData);
  return response.data;
};

export const getAssets = async () => {
  const response = await assetApiInstance.get("/");
  return response.data;
};

export const getAssetDetail = async (id) => {
  const response = await assetApiInstance.get(`/${id}`);
  return response.data;
};

export const updateAsset = async (id, assetData) => {
  const response = await assetApiInstance.patch(`/${id}`, assetData);
  return response.data;
};

export const allocateAsset = async (id, allocationData) => {
  const response = await assetApiInstance.post(
    `/${id}/allocate`,
    allocationData,
  );
  return response.data;
};

export const returnAsset = async (id) => {
  const response = await assetApiInstance.post(`/${id}/return`);
  return response.data;
};

export const deleteAsset = async (id) => {
  const response = await assetApiInstance.delete(`/${id}`);
  return response.data;
};
