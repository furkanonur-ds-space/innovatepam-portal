const express = require("express");
const path = require("path");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const multer = require("multer");
const sqlite3 = require("sqlite3").verbose();

const { createAuthService } = require("./src/services/authService");
const { createIdeaService } = require("./src/services/ideaService");

function createSqliteDb({ dbFilePath }) {
  const sqlite = new sqlite3.Database(dbFilePath);

  function run(sql, params = []) {
    return new Promise((resolve, reject) => {
      sqlite.run(sql, params, function onRun(error) {
        if (error) {
          reject(error);
          return;
        }

        resolve({ lastID: this.lastID, changes: this.changes });
      });
    });
  }

  function get(sql, params = []) {
    return new Promise((resolve, reject) => {
      sqlite.get(sql, params, (error, row) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(row || null);
      });
    });
  }

  function all(sql, params = []) {
    return new Promise((resolve, reject) => {
      sqlite.all(sql, params, (error, rows) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(Array.isArray(rows) ? rows : []);
      });
    });
  }

  return {
    async initialize() {
      await run(
        `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT NOT NULL UNIQUE,
          passwordHash TEXT NOT NULL,
          name TEXT NOT NULL,
          role TEXT NOT NULL,
          avatar TEXT NOT NULL DEFAULT '/assets/avatars/monster-1.png'
        )`,
      );

      const userColumns = await all("PRAGMA table_info(users)");
      const hasAvatarColumn = userColumns.some((column) => column.name === "avatar");
      if (!hasAvatarColumn) {
        await run("ALTER TABLE users ADD COLUMN avatar TEXT NOT NULL DEFAULT '/assets/avatars/monster-1.png'");
      }

      await run(
        `CREATE TABLE IF NOT EXISTS ideas (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          category TEXT NOT NULL,
          attachmentName TEXT,
          attachmentPath TEXT,
          createdByUserId TEXT,
          status TEXT NOT NULL DEFAULT 'submitted',
          evaluationComment TEXT,
          evaluatedBy TEXT,
          evaluatedAt TEXT,
          createdAt TEXT NOT NULL
        )`,
      );

      const ideaColumns = await all("PRAGMA table_info(ideas)");
      const hasCreatedByUserIdColumn = ideaColumns.some((column) => column.name === "createdByUserId");
      if (!hasCreatedByUserIdColumn) {
        await run("ALTER TABLE ideas ADD COLUMN createdByUserId TEXT");
      }
    },

    async findUserByEmail(email) {
      const key = String(email || "").trim().toLowerCase();
      const row = await get("SELECT id, email, passwordHash, name, role, avatar FROM users WHERE email = ?", [key]);
      return row
        ? {
            id: String(row.id),
            email: row.email,
            passwordHash: row.passwordHash,
            name: row.name,
            role: row.role,
            avatar: row.avatar,
          }
        : null;
    },

    async findUserById(id) {
      const row = await get("SELECT id, email, passwordHash, name, role, avatar FROM users WHERE id = ?", [Number(id)]);
      return row
        ? {
            id: String(row.id),
            email: row.email,
            passwordHash: row.passwordHash,
            name: row.name,
            role: row.role,
            avatar: row.avatar,
          }
        : null;
    },

    async insertUser({ email, passwordHash, name, role, avatar }) {
      const key = String(email || "").trim().toLowerCase();
      const userAvatar = avatar || "/assets/avatars/monster-1.png";

      try {
        const result = await run(
          "INSERT INTO users (email, passwordHash, name, role, avatar) VALUES (?, ?, ?, ?, ?)",
          [key, passwordHash, name, role, userAvatar],
        );

        return {
          id: String(result.lastID),
          email: key,
          passwordHash,
          name,
          role,
          avatar: userAvatar,
        };
      } catch (error) {
        if (String(error.message || "").includes("UNIQUE")) {
          return null;
        }

        throw error;
      }
    },

    async insertIdea({ title, description, category, attachmentName, attachmentPath, createdByUserId }) {
      const now = new Date().toISOString();

      const result = await run(
        `INSERT INTO ideas (
          title,
          description,
          category,
          attachmentName,
          attachmentPath,
          createdByUserId,
          status,
          evaluationComment,
          evaluatedBy,
          evaluatedAt,
          createdAt
        ) VALUES (?, ?, ?, ?, ?, ?, 'submitted', NULL, NULL, NULL, ?)`,
        [title, description, category, attachmentName || null, attachmentPath || null, createdByUserId || null, now],
      );

      return {
        id: String(result.lastID),
        title,
        description,
        category,
        attachmentName: attachmentName || null,
        attachmentPath: attachmentPath || null,
        createdByUserId: createdByUserId || null,
        status: "submitted",
        evaluationComment: null,
        evaluatedBy: null,
        evaluatedAt: null,
        createdAt: now,
      };
    },

    async findAllIdeas() {
      const rows = await all(
        `SELECT
          id,
          title,
          description,
          category,
          attachmentName,
          attachmentPath,
          createdByUserId,
          status,
          evaluationComment,
          evaluatedBy,
          evaluatedAt,
          createdAt
        FROM ideas
        ORDER BY datetime(createdAt) DESC`,
      );

      return rows.map((row) => ({
        id: String(row.id),
        title: row.title,
        description: row.description,
        category: row.category,
        attachmentName: row.attachmentName,
        attachmentPath: row.attachmentPath,
        createdByUserId: row.createdByUserId,
        status: row.status,
        evaluationComment: row.evaluationComment,
        evaluatedBy: row.evaluatedBy,
        evaluatedAt: row.evaluatedAt,
        createdAt: row.createdAt,
      }));
    },

    async findIdeaById(id) {
      const row = await get(
        `SELECT
          id,
          title,
          description,
          category,
          attachmentName,
          attachmentPath,
          createdByUserId,
          status,
          evaluationComment,
          evaluatedBy,
          evaluatedAt,
          createdAt
        FROM ideas
        WHERE id = ?`,
        [Number(id)],
      );

      return row
        ? {
            id: String(row.id),
            title: row.title,
            description: row.description,
            category: row.category,
            attachmentName: row.attachmentName,
            attachmentPath: row.attachmentPath,
            createdByUserId: row.createdByUserId,
            status: row.status,
            evaluationComment: row.evaluationComment,
            evaluatedBy: row.evaluatedBy,
            evaluatedAt: row.evaluatedAt,
            createdAt: row.createdAt,
          }
        : null;
    },

    async updateIdeaEvaluation({ id, status, evaluationComment, evaluatedBy, evaluatedAt }) {
      await run(
        `UPDATE ideas
        SET status = ?, evaluationComment = ?, evaluatedBy = ?, evaluatedAt = ?
        WHERE id = ?`,
        [status, evaluationComment, evaluatedBy, evaluatedAt, Number(id)],
      );

      return this.findIdeaById(id);
    },

    async deleteIdea(id) {
      const result = await run("DELETE FROM ideas WHERE id = ?", [Number(id)]);
      return result.changes > 0;
    },

    async updateUserAvatar({ userId, avatar }) {
      await run("UPDATE users SET avatar = ? WHERE id = ?", [avatar, Number(userId)]);
      return this.findUserById(userId);
    },

    async enforceAdminDisplayName() {
      await run("UPDATE users SET name = 'EPAM System Admin' WHERE email = 'admin@epam.com'");
    },
  };
}

function createApp({ authService, ideaService, db }) {
  const app = express();
  const uploadsDirPath = path.join(__dirname, "uploads");
  fs.mkdirSync(uploadsDirPath, { recursive: true });
  const storage = multer.diskStorage({
    destination: (_req, _file, callback) => {
      callback(null, uploadsDirPath);
    },
    filename: (_req, file, callback) => {
      const originalExtension = path.extname(file.originalname || "");
      const safeExtension = originalExtension ? originalExtension.toLowerCase() : "";
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExtension}`;
      callback(null, uniqueName);
    },
  });
  const upload = multer({ storage });

  app.use(express.json());
  app.use("/uploads", express.static(uploadsDirPath));
  app.use(express.static(path.join(__dirname, "public")));

  async function authMiddleware(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";

    if (!token) {
      return res.status(401).json({ success: false, error: "Authentication required" });
    }

    try {
      const secret = process.env.JWT_SECRET || "dev-secret";
      const payload = jwt.verify(token, secret);
      const user = await db.findUserById(payload.sub);

      if (!user) {
        return res.status(401).json({ success: false, error: "Authentication required" });
      }

      req.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      };

      return next();
    } catch (error) {
      return res.status(401).json({ success: false, error: "Authentication required" });
    }
  }

  app.post("/api/auth/register", async (req, res) => {
    const result = await authService.register(req.body || {});
    if (!result.success) {
      const status = result.error.startsWith("Duplicate email") ? 409 : 400;
      return res.status(status).json(result);
    }

    return res.status(201).json(result);
  });

  app.post("/api/auth/login", async (req, res) => {
    const result = await authService.login(req.body || {});
    if (!result.success) {
      return res.status(401).json(result);
    }

    return res.status(200).json(result);
  });

  app.post("/api/ideas", authMiddleware, upload.single("attachment"), async (req, res) => {
    const payload = {
      title: req.body?.title,
      description: req.body?.description,
      category: req.body?.category,
      createdByUserId: req.user.id,
      attachments: req.file
        ? [
            {
              originalname: req.file.originalname,
              path: `/uploads/${req.file.filename}`,
            },
          ]
        : [],
    };

    const result = await ideaService.submitIdea(payload);
    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(201).json(result);
  });

  app.get("/api/ideas", authMiddleware, async (_req, res) => {
    const result = await ideaService.listIdeas();
    return res.status(200).json(result);
  });

  app.delete("/api/ideas/:id", authMiddleware, async (req, res) => {
    const result = await ideaService.deleteIdea({
      ideaId: req.params.id,
      actor: req.user,
    });

    if (!result.success) {
      if (result.error.startsWith("Authorization error")) {
        return res.status(403).json(result);
      }

      if (result.error.startsWith("Not found error")) {
        return res.status(404).json(result);
      }

      return res.status(400).json(result);
    }

    return res.status(200).json(result);
  });

  app.put("/api/users/me/avatar", authMiddleware, async (req, res) => {
    const allowedAvatars = [
      "/assets/avatars/monster-1.png",
      "/assets/avatars/monster-2.png",
      "/assets/avatars/monster-3.png",
      "/assets/avatars/monster-4.png",
      "/assets/avatars/monster-5.png",
    ];

    const avatar = req.body?.avatar;
    if (!allowedAvatars.includes(avatar)) {
      return res.status(400).json({ success: false, error: "Validation error: invalid avatar selection" });
    }

    const updatedUser = await db.updateUserAvatar({
      userId: req.user.id,
      avatar,
    });

    return res.status(200).json({
      success: true,
      error: "",
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
      },
    });
  });

  app.put("/api/ideas/:id/evaluate", authMiddleware, async (req, res) => {
    const result = await ideaService.evaluateIdea({
      ideaId: req.params.id,
      status: req.body?.status,
      comment: req.body?.comment,
      actor: req.user,
    });

    if (!result.success) {
      if (result.error.startsWith("Authorization error")) {
        return res.status(403).json(result);
      }

      if (result.error.startsWith("Not found error")) {
        return res.status(404).json(result);
      }

      if (result.error.startsWith("Validation error")) {
        return res.status(400).json(result);
      }

      return res.status(500).json(result);
    }

    return res.status(200).json(result);
  });

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ success: true, error: "" });
  });

  return app;
}

async function bootstrap() {
  const dbFolderPath = path.join(__dirname, "data");
  fs.mkdirSync(dbFolderPath, { recursive: true });

  const db = createSqliteDb({
    dbFilePath: path.join(dbFolderPath, "innovatepam.db"),
  });
  await db.initialize();

  const defaultAdminEmail = "admin@epam.com";
  const defaultAdminPassword = "Admin123!";

  const existingAdmin = await db.findUserByEmail(defaultAdminEmail);
  if (!existingAdmin) {
    const adminHash = await bcrypt.hash(defaultAdminPassword, 10);
    await db.insertUser({
      email: defaultAdminEmail,
      passwordHash: adminHash,
      name: "EPAM System Admin",
      role: "admin",
    });
  }

  await db.enforceAdminDisplayName();

  const authService = createAuthService({ db });
  const ideaService = createIdeaService({ db });

  return { app: createApp({ authService, ideaService, db }) };
}

if (require.main === module) {
  bootstrap()
    .then(({ app }) => {
      const port = Number(process.env.PORT || 3000);
      app.listen(port, () => {
        console.log(`InnovatEPAM demo server is running on http://localhost:${port}`);
      });
    })
    .catch((error) => {
      console.error("Failed to start server", error);
      process.exit(1);
    });
}

module.exports = {
  createSqliteDb,
  createApp,
  bootstrap,
};
