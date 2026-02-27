function isBlank(value) {
  return typeof value !== "string" || value.trim() === "";
}

function getSingleAttachment(attachments) {
  if (!Array.isArray(attachments) || attachments.length === 0) {
    return { attachmentName: null, attachmentPath: null };
  }

  const first = attachments[0] || {};
  return {
    attachmentName: first.originalname || null,
    attachmentPath: first.path || null,
  };
}

function createIdeaService({ db } = {}) {
  async function submitIdea({ title, description, category, attachments, createdByUserId } = {}) {
    if (isBlank(title)) {
      return { success: false, error: "Validation error: title is required" };
    }

    if (isBlank(description)) {
      return { success: false, error: "Validation error: description is required" };
    }

    if (isBlank(category)) {
      return { success: false, error: "Validation error: category is required" };
    }

    const { attachmentName, attachmentPath } = getSingleAttachment(attachments);

    const createdIdea = await db.insertIdea({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      attachmentName,
      attachmentPath,
      createdByUserId: createdByUserId || null,
    });

    const ideaWithDefaultStatus = {
      ...createdIdea,
      status: createdIdea.status || "submitted",
      evaluationComment: createdIdea.evaluationComment || null,
      evaluatedBy: createdIdea.evaluatedBy || null,
      evaluatedAt: createdIdea.evaluatedAt || null,
    };

    return {
      success: true,
      error: "",
      idea: ideaWithDefaultStatus,
    };
  }

  async function listIdeas() {
    const ideas = await db.findAllIdeas();
    return {
      success: true,
      error: "",
      ideas,
    };
  }

  async function evaluateIdea({ ideaId, status, comment, actor } = {}) {
    if (!actor || actor.role !== "admin") {
      return {
        success: false,
        error: "Authorization error: admin role is required for evaluation",
      };
    }

    if (status !== "accepted" && status !== "rejected") {
      return {
        success: false,
        error: "Validation error: status must be accepted or rejected",
      };
    }

    if (isBlank(comment)) {
      return {
        success: false,
        error: "Validation error: comment is required",
      };
    }

    const targetIdea = await db.findIdeaById(ideaId);
    if (!targetIdea) {
      return {
        success: false,
        error: "Not found error: idea not found",
      };
    }

    const updatedIdea = await db.updateIdeaEvaluation({
      id: ideaId,
      status,
      evaluationComment: comment.trim(),
      evaluatedBy: actor.id || null,
      evaluatedAt: new Date().toISOString(),
    });

    return {
      success: true,
      error: "",
      idea: updatedIdea,
    };
  }

  async function deleteIdea({ ideaId, actor } = {}) {
    if (!actor || actor.role !== "admin") {
      return {
        success: false,
        error: "Authorization error: admin role is required for deletion",
      };
    }

    const targetIdea = await db.findIdeaById(ideaId);
    if (!targetIdea) {
      return {
        success: false,
        error: "Not found error: idea not found",
      };
    }

    await db.deleteIdea(ideaId);

    return {
      success: true,
      error: "",
    };
  }

  return {
    submitIdea,
    listIdeas,
    evaluateIdea,
    deleteIdea,
  };
}

module.exports = {
  createIdeaService,
};