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
        createdAt: "2026-02-27T10:00:00.000Z",
      };

      ideas.push(idea);
      return idea;
    },

    async findAllIdeas() {
      return [...ideas];
    },
  };
}

describe("IdeaService unit tests (MVP Idea Submission)", () => {
  let db;
  let ideaService;

  beforeEach(() => {
    db = createInMemoryIdeaDb();

    ideaService = createIdeaService({
      db,
    });
  });

  describe("Submit Idea", () => {
    it("submits idea successfully with title, description, category and single file", async () => {
      const arrangePayload = {
        title: "Improve onboarding checklist",
        description: "Create a unified onboarding checklist for all teams to reduce ramp-up time.",
        category: "Process Improvement",
        attachments: [
          {
            originalname: "onboarding-checklist.pdf",
            path: "uploads/onboarding-checklist.pdf",
          },
        ],
      };

      const actResult = await ideaService.submitIdea(arrangePayload);

      expect(actResult.success).toBe(true);
      expect(actResult.error).toBe("");
      expect(actResult.idea.title).toBe("Improve onboarding checklist");
      expect(actResult.idea.description).toBe("Create a unified onboarding checklist for all teams to reduce ramp-up time.");
      expect(actResult.idea.category).toBe("Process Improvement");
      expect(actResult.idea.attachmentName).toBe("onboarding-checklist.pdf");
    });

    it.each([
      {
        payload: {
          title: "",
          description: "A valid description with enough details.",
          category: "Quality",
          attachments: [],
        },
        expectedError: "Validation error: title is required",
      },
      {
        payload: {
          title: "Valid title",
          description: "   ",
          category: "Quality",
          attachments: [],
        },
        expectedError: "Validation error: description is required",
      },
      {
        payload: {
          title: "Valid title",
          description: "A valid description with enough details.",
          category: "",
          attachments: [],
        },
        expectedError: "Validation error: category is required",
      },
    ])("returns exact validation error for required fields %#", async ({ payload, expectedError }) => {
      const arrangePayload = payload;

      const actResult = await ideaService.submitIdea(arrangePayload);

      expect(actResult.success).toBe(false);
      expect(actResult.error).toBe(expectedError);
    });
  });

  describe("List Ideas", () => {
    it("returns submitted ideas for listing view", async () => {
      const arrangeFirstIdea = {
        title: "Idea A",
        description: "Description A with enough detail for validation.",
        category: "Operations",
        attachments: [
          {
            originalname: "idea-a.txt",
            path: "uploads/idea-a.txt",
          },
        ],
      };

      const arrangeSecondIdea = {
        title: "Idea B",
        description: "Description B with enough detail for validation.",
        category: "Culture",
        attachments: [],
      };

      await ideaService.submitIdea(arrangeFirstIdea);
      await ideaService.submitIdea(arrangeSecondIdea);

      const actResult = await ideaService.listIdeas();

      expect(actResult.success).toBe(true);
      expect(actResult.error).toBe("");
      expect(Array.isArray(actResult.ideas)).toBe(true);
      expect(actResult.ideas.length).toBe(2);
      expect(actResult.ideas[0].title).toBe("Idea A");
      expect(actResult.ideas[0].description).toBe("Description A with enough detail for validation.");
      expect(actResult.ideas[0].category).toBe("Operations");
      expect(actResult.ideas[0].attachmentName).toBe("idea-a.txt");
      expect(actResult.ideas[1].title).toBe("Idea B");
      expect(actResult.ideas[1].attachmentName).toBe(null);
    });
  });
});
