const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

function defaultHashProvider() {
  return {
    hash: async (rawPassword) => bcrypt.hash(rawPassword, 10),
    compare: async (rawPassword, hashedPassword) =>
      bcrypt.compare(rawPassword, hashedPassword),
  };
}

function defaultSessionStore() {
  return {
    createSession: async (userId) => {
      const secret = process.env.JWT_SECRET || "dev-secret";
      return jwt.sign({ sub: userId }, secret, { expiresIn: "1h" });
    },
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function isBlank(value) {
  return typeof value !== "string" || value.trim() === "";
}

function createAuthService({ db, hashProvider, sessionStore } = {}) {
  const hasher = hashProvider || defaultHashProvider();
  const sessions = sessionStore || defaultSessionStore();

  async function register({ email, password, name } = {}) {
    if (isBlank(email)) {
      return { success: false, error: "Validation error: email is required" };
    }

    if (isBlank(password)) {
      return { success: false, error: "Validation error: password is required" };
    }

    if (isBlank(name)) {
      return { success: false, error: "Validation error: name is required" };
    }

    if (!isValidEmail(email.trim())) {
      return { success: false, error: "Validation error: email format is invalid" };
    }

    const normalizedEmail = normalizeEmail(email);
    const existingUser = await db.findUserByEmail(normalizedEmail);
    if (existingUser) {
      return {
        success: false,
        error: "Duplicate email error: email already registered",
      };
    }

    const passwordHash = await hasher.hash(password);
    const createdUser = await db.insertUser({
      email: normalizedEmail,
      passwordHash,
      name: name.trim(),
      role: "submitter",
    });

    if (!createdUser) {
      return {
        success: false,
        error: "Duplicate email error: email already registered",
      };
    }

    return {
      success: true,
      error: "",
      user: {
        id: createdUser.id,
        email: createdUser.email,
        name: createdUser.name,
        role: createdUser.role,
        avatar: createdUser.avatar,
      },
    };
  }

  async function login({ email, password } = {}) {
    const normalizedEmail = normalizeEmail(email || "");
    const user = await db.findUserByEmail(normalizedEmail);

    if (!user) {
      return {
        success: false,
        error: "Authentication failed: invalid email or password",
      };
    }

    const isPasswordValid = await hasher.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return {
        success: false,
        error: "Authentication failed: invalid email or password",
      };
    }

    const sessionToken = await sessions.createSession(user.id);

    return {
      success: true,
      error: "",
      sessionToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
    };
  }

  return {
    register,
    login,
  };
}

module.exports = {
  createAuthService,
};
