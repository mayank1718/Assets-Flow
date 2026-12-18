import bcrypt from "bcrypt";
import userModel from "../models/user.model.js";
import { getCookieOptions, sendToken } from "../utils/token.utils.js";
import { redis } from "../database/cache.js";

const formatUserResponse = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  department: user.department,
  employeeId: user.employeeId,
  designation: user.designation,
  isActive: user.isActive ?? true,
});

export const registerController = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;
    const isUser = await userModel.findOne({ email });
    if (isUser) {
      return res.status(409).json({
        message: "User already registered",
        success: false,
      });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await userModel.create({
      fullName,
      email,
      password: hash,
      role: "employee",
    });

    sendToken(user, res);

    return res.status(201).json({
      message: "User registered successfully",
      success: true,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.log("registration failed:", error);
    next(error);
  }
};

export const loginController = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Contact an administrator.",
      });
    }
    const isPasswordMatched = await bcrypt.compare(password, user.password);
    if (!isPasswordMatched) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
    sendToken(user, res);

    return res.status(200).json({
      success: true,
      message: "User logged in successfully",
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.log("failed to login user", error);
    next(error);
  }
};

export const getMeController = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      user: formatUserResponse(req.user),
    });
  } catch (error) {
    next(error);
  }
};

export const logoutController = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    await redis.set(token, "blacklisted", "EX", 7 * 24 * 60 * 60);

    const { maxAge: _maxAge, ...clearOptions } = getCookieOptions();
    res.clearCookie("token", clearOptions);

    return res.status(200).json({
      success: true,
      message: "User logged out successfully",
    });
  } catch (error) {
    console.log("failed to logout user", error);
    next(error);
  }
};
