import axios from "axios";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const departmentApiInstance = axios.create({
  baseURL: `${API_BASE}/api/department`,
  withCredentials: true,
});

export const createDepartment = async ({ name, code, description }) => {
  const response = await departmentApiInstance.post("/", {
    name,
    code,
    description,
  });
  return response.data;
};

export const getAllDepartment = async () => {
  const response = await departmentApiInstance.get("/");
  return response.data;
};

export const getDepartmentById = async (id) => {
  const response = await departmentApiInstance.get(`/${id}`);
  return response.data;
};

export const updateDepartment = async (id, departmentData) => {
  const response = await departmentApiInstance.patch(`/${id}`, departmentData);
  return response.data;
};

export const updateDepartmentStatus = async (id, isActive) => {
  const response = await departmentApiInstance.patch(`/${id}/status`, {
    isActive,
  });
  return response.data;
};
