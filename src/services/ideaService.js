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
  async function submitIdea({ title, description, category, attachments } = {}) {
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
    });

    return {
      success: true,
      error: "",
      idea: createdIdea,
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

  return {
    submitIdea,
    listIdeas,
  };
}

module.exports = {
  createIdeaService,
};