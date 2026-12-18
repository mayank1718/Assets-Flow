import { useCallback, useContext } from "react";
import { AssetsContext } from "../context/assets.context";
import {
  allocateAsset,
  createAsset,
  deleteAsset,
  getAssetDetail,
  getAssets,
  returnAsset,
  updateAsset,
} from "../services/asset.service";

export const useAssets = () => {
  const context = useContext(AssetsContext);
  if (!context) {
    throw new Error("state is empty");
  }
  const { loading, setLoading, error, setError, assets, setAssets } = context;

  const createAssetHandler = useCallback(
    async (assetData) => {
      setLoading(true);
      setError(null);

      try {
        const val = await createAsset(assetData);
        setAssets((prevAssets) => [val.data, ...prevAssets]);
        return val.success;
      } catch (err) {
        console.error("Failed to create asset:", err);
        setError(err.response?.data?.message || "Failed to create asset");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAssets, setError, setLoading],
  );

  const fetchAssetsHandler = useCallback(
    async (params = {}) => {
      setLoading(true);
      setError(null);

      try {
        const val = await getAssets(params);
        setAssets(val.data);
        return val.success;
      } catch (err) {
        console.error("Failed to fetch assets:", err);
        setError(err.response?.data?.message || "Failed to fetch assets");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAssets, setError, setLoading],
  );

  const fetchAssetDetailHandler = useCallback(
    async (id) => {
      setLoading(true);
      setError(null);

      try {
        const val = await getAssetDetail(id);
        return val.data;
      } catch (err) {
        console.error("Failed to fetch asset:", err);
        setError(err.response?.data?.message || "Failed to fetch asset");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [setError, setLoading],
  );

  const updateAssetHandler = useCallback(
    async (id, assetData) => {
      setLoading(true);
      setError(null);

      try {
        const val = await updateAsset(id, assetData);
        setAssets((prevAssets) =>
          prevAssets.map((asset) => (asset._id === id ? val.data : asset)),
        );
        return val.success;
      } catch (err) {
        console.error("Failed to update asset:", err);
        setError(err.response?.data?.message || "Failed to update asset");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAssets, setError, setLoading],
  );

  const allocateAssetHandler = useCallback(
    async (id, allocationData) => {
      setLoading(true);
      setError(null);

      try {
        const val = await allocateAsset(id, allocationData);
        setAssets((prevAssets) =>
          prevAssets.map((asset) => (asset._id === id ? val.data : asset)),
        );
        return val.data;
      } catch (err) {
        console.error("Failed to allocate asset:", err);
        setError(err.response?.data?.message || "Failed to allocate asset");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [setAssets, setError, setLoading],
  );

  const returnAssetHandler = useCallback(
    async (id) => {
      setLoading(true);
      setError(null);

      try {
        const val = await returnAsset(id);
        setAssets((prevAssets) =>
          prevAssets.map((asset) => (asset._id === id ? val.data : asset)),
        );
        return val.data;
      } catch (err) {
        console.error("Failed to return asset:", err);
        setError(err.response?.data?.message || "Failed to return asset");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [setAssets, setError, setLoading],
  );

  const deleteAssetHandler = useCallback(
    async (id) => {
      setLoading(true);
      setError(null);

      try {
        const val = await deleteAsset(id);
        setAssets((prevAssets) =>
          prevAssets.filter((asset) => asset._id !== id),
        );
        return val.success;
      } catch (err) {
        console.error("Failed to delete asset:", err);
        setError(err.response?.data?.message || "Failed to delete asset");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAssets, setError, setLoading],
  );

  return {
    loading,
    error,
    assets,
    createAssetHandler,
    fetchAssetsHandler,
    fetchAssetDetailHandler,
    updateAssetHandler,
    allocateAssetHandler,
    returnAssetHandler,
    deleteAssetHandler,
  };
};
