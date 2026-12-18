import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAssets } from "../hooks/useAssets";
import { useEmployee } from "../../employees/hooks/useEmployee";
import { useDepartment } from "../../departments/hooks/useDepartment";
import {
  PageLayout,
  PageHeader,
  Card,
  FormSelect,
  PrimaryButton,
  SecondaryButton,
  ErrorBanner,
  PageSpinner,
  BackLink,
  Badge,
  DetailRow,
} from "../../shared/components/AdminUI";

const AssetAllocationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    fetchAssetDetailHandler,
    allocateAssetHandler,
    returnAssetHandler,
    loading,
    error,
  } = useAssets();
  const { employees, fetchEmployeesHandler } = useEmployee();
  const { departments, fetchDepartmentsHandler } = useDepartment();

  const [asset, setAsset] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [employeeId, setEmployeeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [fieldError, setFieldError] = useState("");

  useEffect(() => {
    const load = async () => {
      setInitialLoading(true);
      await Promise.all([fetchEmployeesHandler(), fetchDepartmentsHandler()]);
      const data = await fetchAssetDetailHandler(id);
      if (data) {
        setAsset(data);
        const deptId =
          data.department && typeof data.department === "object"
            ? data.department._id
            : data.department || "";
        setDepartmentId(deptId);
      } else {
        setFetchError("Asset not found or could not be loaded.");
      }
      setInitialLoading(false);
    };
    load();
  }, [id, fetchAssetDetailHandler, fetchEmployeesHandler, fetchDepartmentsHandler]);

  const activeEmployees = (employees || []).filter(
    (emp) => emp.isActive !== false,
  );

  const handleAllocate = async (e) => {
    e.preventDefault();
    if (!employeeId) {
      setFieldError("Please select an employee to allocate this asset to.");
      return;
    }
    setFieldError("");
    const updated = await allocateAssetHandler(id, {
      employeeId,
      department: departmentId || undefined,
    });
    if (updated) {
      navigate(`/assets/${id}`);
    }
  };

  const handleReturn = async () => {
    const updated = await returnAssetHandler(id);
    if (updated) {
      navigate(`/assets/${id}`);
    }
  };

  if (initialLoading) {
    return (
      <PageLayout>
        <PageSpinner />
      </PageLayout>
    );
  }

  if (fetchError || !asset) {
    return (
      <PageLayout>
        <BackLink to="/assets" label="Back to Assets" />
        <ErrorBanner message={fetchError || "Asset not found."} />
      </PageLayout>
    );
  }

  const isAllocated = asset.status === "allocated" || Boolean(asset.assignedTo);
  const isUnavailable =
    asset.status === "retired" || asset.status === "maintenance";

  return (
    <PageLayout>
      <BackLink to={`/assets/${id}`} label="Back to Asset" />
      <PageHeader
        title={isAllocated ? "Return Allocated Asset" : "Allocate Asset"}
        description={
          isAllocated
            ? "Return this asset to available inventory."
            : "Assign this asset to an active employee and department."
        }
      />

      <div className="max-w-2xl space-y-6">
        {error && <ErrorBanner message={error} />}

        <Card>
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {asset.name}
              </h2>
              {asset.assetTag && (
                <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded mt-1 inline-block">
                  {asset.assetTag}
                </span>
              )}
            </div>
            <Badge
              variant={
                isAllocated
                  ? "blue"
                  : asset.status === "available"
                    ? "emerald"
                    : "amber"
              }
            >
              {asset.status}
            </Badge>
          </div>

          <div className="px-6 py-5">
            {isAllocated ? (
              <div className="space-y-5">
                <dl>
                  <DetailRow
                    label="Assigned To"
                    value={
                      asset.assignedTo?.fullName ||
                      asset.assignedTo?.email ||
                      "Assigned Employee"
                    }
                  />
                  <DetailRow
                    label="Employee Email"
                    value={asset.assignedTo?.email || "—"}
                  />
                  <DetailRow
                    label="Allocated Date"
                    value={
                      asset.allocatedDate
                        ? new Date(asset.allocatedDate).toLocaleDateString(
                            "en-GB",
                            { day: "numeric", month: "short", year: "numeric" },
                          )
                        : "—"
                    }
                  />
                </dl>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <PrimaryButton
                    type="button"
                    loading={loading}
                    disabled={loading}
                    onClick={handleReturn}
                  >
                    Return Asset to Inventory
                  </PrimaryButton>
                  <SecondaryButton
                    type="button"
                    disabled={loading}
                    onClick={() => navigate(`/assets/${id}`)}
                  >
                    Cancel
                  </SecondaryButton>
                </div>
              </div>
            ) : isUnavailable ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">
                  This asset is currently in{" "}
                  <strong className="capitalize">{asset.status}</strong> status
                  and cannot be allocated. Update the asset status to{" "}
                  <strong>available</strong> first.
                </p>
                <SecondaryButton
                  type="button"
                  onClick={() => navigate(`/assets/${id}`)}
                >
                  Back to Asset
                </SecondaryButton>
              </div>
            ) : (
              <form onSubmit={handleAllocate} noValidate className="space-y-5">
                <FormSelect
                  id="alloc-employee"
                  name="employeeId"
                  label="Assign to Employee"
                  required
                  value={employeeId}
                  onChange={(e) => {
                    setEmployeeId(e.target.value);
                    if (fieldError) setFieldError("");
                  }}
                  error={fieldError}
                  disabled={loading}
                >
                  <option value="">Select an active employee</option>
                  {activeEmployees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.fullName || emp.email}
                      {emp.employeeId ? ` (${emp.employeeId})` : ""}
                    </option>
                  ))}
                </FormSelect>

                <FormSelect
                  id="alloc-department"
                  name="departmentId"
                  label="Department (Optional)"
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  disabled={loading}
                >
                  <option value="">Keep current / employee department</option>
                  {(departments || []).map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </FormSelect>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <PrimaryButton
                    type="submit"
                    loading={loading}
                    disabled={loading}
                  >
                    Confirm Allocation
                  </PrimaryButton>
                  <SecondaryButton
                    type="button"
                    disabled={loading}
                    onClick={() => navigate(`/assets/${id}`)}
                  >
                    Cancel
                  </SecondaryButton>
                </div>
              </form>
            )}
          </div>
        </Card>
      </div>
    </PageLayout>
  );
};

export default AssetAllocationPage;
