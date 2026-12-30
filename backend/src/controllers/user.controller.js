const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/user.model");

const ALLOWED_ROLES = Array.isArray(User.USER_ROLES) && User.USER_ROLES.length > 0
  ? User.USER_ROLES
  : ["user", "advisor", "admin"];

const USER_PUBLIC_FIELDS =
  "_id name email role isActive isEmailVerified lastLoginAt createdAt updatedAt";

function getRequesterId(req) {
  if (!req || !req.user) return null;
  return String(req.user.sub || req.user.id || req.user._id || "");
}

// =========================================
// Lấy danh sách users
// =========================================
const getUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};

    if (role && role !== "ALL") {
      if (!ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Role lọc không hợp lệ",
        });
      }
      filter.role = role;
    }

    if (search && String(search).trim()) {
      const keyword = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: keyword, $options: "i" } },
        { email: { $regex: keyword, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select(USER_PUBLIC_FIELDS)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    return next(error);
  }
};

// =========================================
// Tạo user
// =========================================
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role = "advisor", isActive = true } = req.body || {};

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!cleanName || !cleanEmail || !rawPassword || !role) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ thông tin",
      });
    }

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Họ tên phải từ 2 đến 100 ký tự",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Email không hợp lệ",
      });
    }

    if (rawPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu phải có ít nhất 8 ký tự",
      });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role không hợp lệ",
      });
    }

    const existingUser = await User.findOne({ email: cleanEmail }).select("_id");
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email đã được sử dụng",
      });
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role,
      isActive: Boolean(isActive),
      isEmailVerified: true,
    });

    return res.status(201).json({
      success: true,
      message: "Tạo tài khoản thành công",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        isEmailVerified: user.isEmailVerified,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email đã được sử dụng",
      });
    }
    return next(error);
  }
};

// =========================================
// Cập nhật vai trò / trạng thái user
// =========================================
const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, isActive } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID tài khoản không hợp lệ",
      });
    }

    const updates = {};

    if (role !== undefined) {
      if (!ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Role không hợp lệ",
        });
      }
      updates.role = role;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Trạng thái isActive phải là boolean",
        });
      }
      updates.isActive = isActive;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Không có trường hợp lệ để cập nhật",
      });
    }

    const requesterId = getRequesterId(req);
    if (requesterId && requesterId === id && updates.isActive === false) {
      return res.status(400).json({
        success: false,
        message: "Bạn không thể tự vô hiệu hóa tài khoản của mình",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select(USER_PUBLIC_FIELDS);

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Cập nhật tài khoản thành công",
      data: updatedUser,
    });
  } catch (error) {
    return next(error);
  }
};

// =========================================
// Xóa user
// =========================================
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID tài khoản không hợp lệ",
      });
    }

    const user = await User.findById(id).select("_id");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản",
      });
    }

    const requesterId = getRequesterId(req);
    if (requesterId && requesterId === user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "Bạn không thể tự xóa tài khoản của mình",
      });
    }

    await User.deleteOne({ _id: user._id });

    return res.status(200).json({
      success: true,
      message: "Đã xóa tài khoản",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUserRole,
  deleteUser,
};
