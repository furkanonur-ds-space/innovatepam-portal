const { createAuthService } = require("../../src/services/authService");

function createInMemoryDb() {
  const usersByEmail = new Map();
  let nextId = 1;

  return {
    async findUserByEmail(email) {
      const key = email.trim().toLowerCase();
      return usersByEmail.get(key) || null;
    },

    async insertUser({ email, passwordHash, name, role }) {
      const key = email.trim().toLowerCase();
      const existing = usersByEmail.get(key);
      if (existing) {
        return null;
      }

      const user = {
        id: String(nextId++),
        email: key,
        passwordHash,
        name,
        role,
      };

      usersByEmail.set(key, user);
      return user;
    },
  };
}

function createHashProvider() {
  return {
    async hash(rawPassword) {
      return `hashed::${rawPassword}`;
    },
    async compare(rawPassword, hashedPassword) {
      return hashedPassword === `hashed::${rawPassword}`;
    },
  };
}

function createSessionStore() {
  let nextToken = 1;

  return {
    async createSession(userId) {
      return `session-${userId}-${nextToken++}`;
    },
  };
}

describe("AuthService unit tests (MVP User Management)", () => {
  let db;
  let hashProvider;
  let sessionStore;
  let authService;

  beforeEach(() => {
    db = createInMemoryDb();
    hashProvider = createHashProvider();
    sessionStore = createSessionStore();

    authService = createAuthService({
      db,
      hashProvider,
      sessionStore,
    });
  });

  describe("Register", () => {
    it.each([
      { payload: { email: "", password: "P@ss1234", name: "Alice" }, expectedError: "Validation error: email is required" },
      { payload: { email: "alice@example.com", password: "", name: "Alice" }, expectedError: "Validation error: password is required" },
      { payload: { email: "alice@example.com", password: "P@ss1234", name: "" }, expectedError: "Validation error: name is required" },
      { payload: { email: "   ", password: "P@ss1234", name: "Alice" }, expectedError: "Validation error: email is required" },
      { payload: { email: "alice@example.com", password: "P@ss1234", name: "   " }, expectedError: "Validation error: name is required" },
    ])("returns exact validation error for required fields %#", async ({ payload, expectedError }) => {
      const arrangePayload = payload;

      const actResult = await authService.register(arrangePayload);

      expect(actResult.success).toBe(false);
      expect(actResult.error).toBe(expectedError);
    });

    it("rejects invalid email format with exact error", async () => {
      const arrangePayload = {
        email: "invalid-email-format",
        password: "P@ss1234",
        name: "Alice",
      };

      const actResult = await authService.register(arrangePayload);

      expect(actResult.success).toBe(false);
      expect(actResult.error).toBe("Validation error: email format is invalid");
    });

    it("registers successfully with exact success response", async () => {
      const arrangePayload = {
        email: "alice@example.com",
        password: "P@ss1234",
        name: "Alice",
      };

      const actResult = await authService.register(arrangePayload);

      expect(actResult.success).toBe(true);
      expect(actResult.error).toBe("");
      expect(actResult.user.email).toBe("alice@example.com");
      expect(actResult.user.name).toBe("Alice");
      expect(actResult.user.role).toBe("submitter");
    });

    it("rejects duplicate email registration with exact error", async () => {
      const arrangePayload = {
        email: "alice@example.com",
        password: "P@ss1234",
        name: "Alice",
      };
      await authService.register(arrangePayload);

      const actResult = await authService.register({
        email: "ALICE@EXAMPLE.COM",
        password: "OtherPass123",
        name: "Alice 2",
      });

      expect(actResult.success).toBe(false);
      expect(actResult.error).toBe("Duplicate email error: email already registered");
    });
  });

  describe("Login", () => {
    it("authenticates with correct credentials and returns exact session token", async () => {
      const arrangeUser = {
        email: "bob@example.com",
        password: "StrongPass1",
        name: "Bob",
      };
      await authService.register(arrangeUser);

      const actResult = await authService.login({
        email: "bob@example.com",
        password: "StrongPass1",
      });

      expect(actResult.success).toBe(true);
      expect(actResult.error).toBe("");
      expect(actResult.user.email).toBe("bob@example.com");
      expect(actResult.user.role).toBe("submitter");
      expect(actResult.sessionToken).toBe("session-1-1");
    });

    it("rejects wrong password with exact authentication error", async () => {
      const arrangeUser = {
        email: "bob@example.com",
        password: "StrongPass1",
        name: "Bob",
      };
      await authService.register(arrangeUser);

      const actResult = await authService.login({
        email: "bob@example.com",
        password: "WrongPassword",
      });

      expect(actResult.success).toBe(false);
      expect(actResult.error).toBe("Authentication failed: invalid email or password");
    });
  });

  describe("Role", () => {
    it("assigns submitter as the default role on registration", async () => {
      const arrangePayload = {
        email: "carol@example.com",
        password: "P@ss1234",
        name: "Carol",
      };

      const actResult = await authService.register(arrangePayload);

      expect(actResult.success).toBe(true);
      expect(actResult.user.role).toBe("submitter");
    });
  });
});
