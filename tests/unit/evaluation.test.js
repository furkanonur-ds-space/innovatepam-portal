const { createIdeaService } = require("../../src/services/ideaService");

function createInMemoryIdeaDb() {
  const ideas = [];
  let nextId = 1;

  return {
    async insertIdea({ title, description, category, attachmentName, attachmentPath }) {
      const idea = {
        id: String(nextId++),
        title,
        description,
        category,
        attachmentName: attachmentName || null,
        attachmentPath: attachmentPath || null,
        status: "submitted",
        evaluationComment: null,
        evaluatedBy: null,
        evaluatedAt: null,
        createdAt: "2026-02-27T10:00:00.000Z",
      };

      ideas.push(idea);
      return idea;
    },

    async findAllIdeas() {
      return [...ideas];
    },

    async findIdeaById(id) {
      return ideas.find((idea) => idea.id === id) || null;
    },

    async updateIdeaEvaluation({ id, status, evaluationComment, evaluatedBy, evaluatedAt }) {
      const target = ideas.find((idea) => idea.id === id);
      if (!target) {
        return null;
      }

      target.status = status;
      target.evaluationComment = evaluationComment;
      target.evaluatedBy = evaluatedBy;
      target.evaluatedAt = evaluatedAt;
      return { ...target };
    },
  };
}

describe("Evaluation Workflow unit tests (RED)", () => {
  let db;
  let ideaService;

  beforeEach(() => {
    db = createInMemoryIdeaDb();
    ideaService = createIdeaService({ db });
  });

  async function createSubmittedIdea() {
    const createResult = await ideaService.submitIdea({
      title: "Unified onboarding playbook",
      description: "Prepare a standardized onboarding flow for all teams to reduce adaptation time.",
      category: "Process Improvement",
      attachments: [],
    });

    return createResult.idea.id;
  }

  describe("Default status", () => {
    it("sets idea status to submitted by default", async () => {
      const arrangePayload = {
        title: "Internal mentorship program",
        description: "Define mentor-mentee matching rules and monthly feedback checkpoints.",
        category: "Culture",
        attachments: [],
      };

      const actResult = await ideaService.submitIdea(arrangePayload);

      expect(actResult.success).toBe(true);
      expect(actResult.error).toBe("");
      expect(actResult.idea.status).toBe("submitted");
      expect(actResult.idea.evaluationComment).toBe(null);
    });
  });

  describe("Admin evaluation", () => {
    it("allows admin to accept an idea with exact comment", async () => {
      const arrangeIdeaId = await createSubmittedIdea();

      const actResult = await ideaService.evaluateIdea({
        ideaId: arrangeIdeaId,
        status: "accepted",
        comment: "Feasible and aligned with quarterly goals.",
        actor: { id: "admin-1", role: "admin" },
      });

      expect(actResult.success).toBe(true);
      expect(actResult.error).toBe("");
      expect(actResult.idea.id).toBe(arrangeIdeaId);
      expect(actResult.idea.status).toBe("accepted");
      expect(actResult.idea.evaluationComment).toBe("Feasible and aligned with quarterly goals.");
      expect(actResult.idea.evaluatedBy).toBe("admin-1");
      expect(typeof actResult.idea.evaluatedAt).toBe("string");
    });

    it("allows admin to reject an idea with exact comment", async () => {
      const arrangeIdeaId = await createSubmittedIdea();

      const actResult = await ideaService.evaluateIdea({
        ideaId: arrangeIdeaId,
        status: "rejected",
        comment: "Insufficient implementation details for MVP timeline.",
        actor: { id: "admin-2", role: "admin" },
      });

      expect(actResult.success).toBe(true);
      expect(actResult.error).toBe("");
      expect(actResult.idea.id).toBe(arrangeIdeaId);
      expect(actResult.idea.status).toBe("rejected");
      expect(actResult.idea.evaluationComment).toBe("Insufficient implementation details for MVP timeline.");
      expect(actResult.idea.evaluatedBy).toBe("admin-2");
      expect(typeof actResult.idea.evaluatedAt).toBe("string");
    });
  });

  describe("Authorization", () => {
    it("rejects submitter evaluation attempt with exact authorization error", async () => {
      const arrangeIdeaId = await createSubmittedIdea();

      const actResult = await ideaService.evaluateIdea({
        ideaId: arrangeIdeaId,
        status: "accepted",
        comment: "Looks good.",
        actor: { id: "user-1", role: "submitter" },
      });

      expect(actResult.success).toBe(false);
      expect(actResult.error).toBe("Authorization error: admin role is required for evaluation");
    });
  });
});
