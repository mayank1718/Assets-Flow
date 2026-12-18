import { useCallback, useContext } from "react";
import { DepartmentContext } from "../context/department.context";
import {
  createDepartment,
  getAllDepartment,
  getDepartmentById,
  updateDepartment,
  updateDepartmentStatus,
} from "../services/department.service";

export const useDepartment = () => {
  const context = useContext(DepartmentContext);
  if (!context) {
    throw new Error("department state is empty");
  }
  const { loading, setLoading, error, setError, departments, setDepartments } =
    context;

  const createDepartmentHandler = useCallback(
    async (departmentData) => {
      setLoading(true);
      setError(null);

      try {
        const val = await createDepartment(departmentData);
        setDepartments((prevDepartments) => [...prevDepartments, val.data]);
        return val.success;
      } catch (err) {
        console.error("Failed to create department:", err);
        setError(
          err.response?.data?.message ||
            err.response?.data?.errors?.[0]?.msg ||
            "Failed to create department",
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setDepartments, setError, setLoading],
  );

  const fetchDepartmentsHandler = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const val = await getAllDepartment();
      setDepartments(val.data);
      return val.success;
    } catch (err) {
      console.error("Failed to fetch departments:", err);
      setError(err.response?.data?.message || "Failed to fetch departments");
      return false;
    } finally {
      setLoading(false);
    }
  }, [setDepartments, setError, setLoading]);

  const fetchDepartmentByIdHandler = useCallback(
    async (id) => {
      setLoading(true);
      setError(null);

      try {
        const val = await getDepartmentById(id);
        return val.data;
      } catch (err) {
        console.error("Failed to fetch department:", err);
        setError(err.response?.data?.message || "Failed to fetch department");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [setError, setLoading],
  );

  const updateDepartmentHandler = useCallback(
    async (id, departmentData) => {
      setLoading(true);
      setError(null);

      try {
        const val = await updateDepartment(id, departmentData);
        setDepartments((prevDepartments) =>
          prevDepartments.map((department) =>
            department._id === id ? val.data : department,
          ),
        );
        return val.success;
      } catch (err) {
        console.error("Failed to update department:", err);
        setError(
          err.response?.data?.message ||
            err.response?.data?.errors?.[0]?.msg ||
            "Failed to update department",
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setDepartments, setError, setLoading],
  );

  const updateDepartmentStatusHandler = useCallback(
    async (id, isActive) => {
      setLoading(true);
      setError(null);

      try {
        const val = await updateDepartmentStatus(id, isActive);
        setDepartments((prevDepartments) =>
          prevDepartments.map((department) =>
            department._id === id ? val.data : department,
          ),
        );
        return val.success;
      } catch (err) {
        console.error("Failed to update department status:", err);
        setError(
          err.response?.data?.message ||
            err.response?.data?.errors?.[0]?.msg ||
            "Failed to update department status",
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setDepartments, setError, setLoading],
  );

  return {
    loading,
    error,
    departments,
    createDepartmentHandler,
    fetchDepartmentsHandler,
    fetchDepartmentByIdHandler,
    updateDepartmentHandler,
    updateDepartmentStatusHandler,
  };
};
