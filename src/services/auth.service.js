const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { ROLES, USER_STATUS, ERROR_CODES } = require("../config/constants");
const { createUser, findUserByEmail } = require("../models/user.model");
const AppError = require("../utils/appError");

function issueToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

async function registerUser(payload) {
  const existing = findUserByEmail(payload.email);
  if (existing) {
    throw new AppError(409, ERROR_CODES.CONFLICT, "Email already exists");
  }

  const password = await bcrypt.hash(payload.password, 10);
  const user = createUser({
    name: payload.name,
    email: payload.email,
    password,
    role: ROLES.VIEWER,
    status: USER_STATUS.ACTIVE,
  });

  return user;
}

async function loginUser({ email, password }) {
  const user = findUserByEmail(email);
  if (!user) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Invalid email or password");
  }

  if (user.status !== USER_STATUS.ACTIVE) {
    throw new AppError(403, ERROR_CODES.FORBIDDEN, "User account is inactive");
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Invalid email or password");
  }

  const token = issueToken(user);
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  };
}

module.exports = {
  registerUser,
  loginUser,
};
