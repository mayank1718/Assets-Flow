import mongoose from "mongoose";
import assetModel from "../models/asset.model.js";
import userModel from "../models/user.model.js";

const ALLOWED_ASSET_FIELDS = [
  "assetTag",
  "name",
  "description",
  "category",
  "department",
  "serialNumber",
  "manufacturer",
  "modelNumber",
  "purchaseDate",
  "purchaseCost",
  "location",
  "status",
  "condition",
];

const pickAssetFields = (body) => {
  const data = {};
  for (const field of ALLOWED_ASSET_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }
  if (data.department === "") data.department = null;
  if (data.serialNumber === "") data.serialNumber = undefined;
  return data;
};

// Create asset
export const createAsset = async (req, res, next) => {
  try {
    const assetData = pickAssetFields(req.body);

    if (!assetData.assetTag?.trim()) {
      assetData.assetTag = `AST-${Date.now().toString(36).toUpperCase()}`;
    }

    const asset = await assetModel.create({
      ...assetData,
      createdBy: req.user._id,
    });

    const populated = await assetModel
      .findById(asset._id)
      .populate("department", "name code")
      .populate("assignedTo", "fullName email employeeId");

    res.status(201).json({
      success: true,
      message: "Asset created successfully",
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// Get all assets
export const getAssets = async (req, res, next) => {
  try {
    const assets = await assetModel
      .find()
      .populate("department", "name code")
      .populate("assignedTo", "fullName email employeeId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      results: assets.length,
      data: assets,
    });
  } catch (error) {
    next(error);
  }
};

// Get single asset
export const getAssetById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
    }

    const asset = await assetModel
      .findById(req.params.id)
      .populate("department", "name code")
      .populate("assignedTo", "fullName email employeeId");

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    res.status(200).json({
      success: true,
      data: asset,
    });
  } catch (error) {
    next(error);
  }
};

// Update asset
export const updateAsset = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
    }

    const updates = pickAssetFields(req.body);

    const asset = await assetModel
      .findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      })
      .populate("department", "name code")
      .populate("assignedTo", "fullName email employeeId");

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Asset updated successfully",
      data: asset,
    });
  } catch (error) {
    next(error);
  }
};

// Allocate asset to an employee
export const allocateAsset = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { employeeId, department } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
    }

    if (!employeeId || !mongoose.isValidObjectId(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid employee",
      });
    }

    const asset = await assetModel.findById(id);
    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    if (asset.status === "retired" || asset.status === "maintenance") {
      return res.status(400).json({
        success: false,
        message: `Cannot allocate an asset that is currently in ${asset.status} status`,
      });
    }

    if (asset.status === "allocated" && asset.assignedTo) {
      return res.status(409).json({
        success: false,
        message: "Asset is already allocated. Return it before reallocating.",
      });
    }

    const employee = await userModel.findById(employeeId);
    if (!employee || employee.isActive === false) {
      return res.status(404).json({
        success: false,
        message: "Active employee not found",
      });
    }

    asset.assignedTo = employee._id;
    asset.allocatedDate = new Date();
    asset.status = "allocated";
    if (department && mongoose.isValidObjectId(department)) {
      asset.department = department;
    } else if (!asset.department && employee.department) {
      asset.department = employee.department;
    }

    await asset.save();

    const populated = await assetModel
      .findById(asset._id)
      .populate("department", "name code")
      .populate("assignedTo", "fullName email employeeId");

    res.status(200).json({
      success: true,
      message: "Asset allocated successfully",
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// Return allocated asset
export const returnAsset = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
    }

    const asset = await assetModel.findById(id);
    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    if (asset.status !== "allocated" && !asset.assignedTo) {
      return res.status(400).json({
        success: false,
        message: "Asset is not currently allocated",
      });
    }

    asset.assignedTo = null;
    asset.allocatedDate = null;
    asset.status = "available";
    await asset.save();

    const populated = await assetModel
      .findById(asset._id)
      .populate("department", "name code")
      .populate("assignedTo", "fullName email employeeId");

    res.status(200).json({
      success: true,
      message: "Asset returned successfully",
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// Delete asset
export const deleteAsset = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
    }

    const asset = await assetModel.findByIdAndDelete(req.params.id);

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Asset deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
