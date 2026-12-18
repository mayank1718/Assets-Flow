import jwt from "jsonwebtoken";
import { config } from "../config/config.js";

export const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

export const sendToken = (user, res) => {
  const token = jwt.sign(
    {
      userId: user._id,
      email: user.email,
    },
    config.JWT_SECRET,
    { expiresIn: "7d" },
  );
  res.cookie("token", token, getCookieOptions());
};
