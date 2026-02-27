const appState = {
  token: "",
  user: null,
  evaluation: {
    ideaId: "",
    status: "",
  },
};

const appMessage = document.getElementById("appMessage");
const activeIdentity = document.getElementById("activeIdentity");
const activeAvatar = document.getElementById("activeAvatar");
const innovationScore = document.getElementById("innovationScore");
const chooseAvatarButton = document.getElementById("chooseAvatarButton");
const logoutButton = document.getElementById("logoutButton");

const landingSection = document.getElementById("landingSection");
const submitterSection = document.getElementById("submitterSection");
const adminSection = document.getElementById("adminSection");

const submitterIdeasBody = document.getElementById("submitterIdeasBody");
const adminIdeasBody = document.getElementById("adminIdeasBody");
const ideaAttachmentInput = document.getElementById("ideaAttachment");
const ideaAttachmentName = document.getElementById("ideaAttachmentName");

const loginModal = new bootstrap.Modal(document.getElementById("loginModal"));
const registerModal = new bootstrap.Modal(document.getElementById("registerModal"));
const evaluateModal = new bootstrap.Modal(document.getElementById("evaluateModal"));
const avatarModal = new bootstrap.Modal(document.getElementById("avatarModal"));

const fxCanvas = document.getElementById("fxCanvas");
const fxContext = fxCanvas ? fxCanvas.getContext("2d", { alpha: true }) : null;

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (fxCanvas && fxContext && !prefersReducedMotion) {
  const ripples = [];
  let devicePixelRatioValue = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let pointerActive = false;
  let lastSpawnAt = 0;

  function resizeEffectCanvas() {
    devicePixelRatioValue = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    fxCanvas.width = Math.floor(window.innerWidth * devicePixelRatioValue);
    fxCanvas.height = Math.floor(window.innerHeight * devicePixelRatioValue);
    fxCanvas.style.width = `${window.innerWidth}px`;
    fxCanvas.style.height = `${window.innerHeight}px`;
    fxContext.setTransform(devicePixelRatioValue, 0, 0, devicePixelRatioValue, 0, 0);
  }

  function createRipple(x, y, force = 1) {
    const colorHue = Math.random() > 0.5 ? 188 : 322;
    ripples.push({
      x,
      y,
      radius: 4 + Math.random() * 4,
      growth: 0.55 + Math.random() * 0.65,
      alpha: 0.28 * force,
      blur: 8 + Math.random() * 12,
      hue: colorHue,
    });

    if (ripples.length > 120) {
      ripples.splice(0, ripples.length - 120);
    }
  }

  function drawRipple(ripple) {
    const gradient = fxContext.createRadialGradient(
      ripple.x,
      ripple.y,
      ripple.radius * 0.15,
      ripple.x,
      ripple.y,
      ripple.radius,
    );

    gradient.addColorStop(0, `hsla(${ripple.hue}, 85%, 65%, ${ripple.alpha * 0.35})`);
    gradient.addColorStop(0.5, `hsla(${ripple.hue}, 85%, 60%, ${ripple.alpha * 0.18})`);
    gradient.addColorStop(1, `hsla(${ripple.hue}, 85%, 55%, 0)`);

    fxContext.beginPath();
    fxContext.fillStyle = gradient;
    fxContext.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
    fxContext.fill();

    fxContext.beginPath();
    fxContext.lineWidth = 1.1;
    fxContext.strokeStyle = `hsla(${ripple.hue}, 90%, 68%, ${ripple.alpha * 0.55})`;
    fxContext.shadowBlur = ripple.blur;
    fxContext.shadowColor = `hsla(${ripple.hue}, 90%, 65%, ${ripple.alpha})`;
    fxContext.arc(ripple.x, ripple.y, ripple.radius * 0.75, 0, Math.PI * 2);
    fxContext.stroke();
  }

  function animateEffect(timestamp) {
    fxContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    fxContext.globalCompositeOperation = "screen";

    if (pointerActive && timestamp - lastSpawnAt > 24) {
      createRipple(pointerX, pointerY, 1);
      lastSpawnAt = timestamp;
    }

    for (let index = ripples.length - 1; index >= 0; index -= 1) {
      const ripple = ripples[index];
      ripple.radius += ripple.growth;
      ripple.alpha *= 0.982;
      ripple.blur *= 0.995;

      drawRipple(ripple);

      if (ripple.alpha < 0.015) {
        ripples.splice(index, 1);
      }
    }

    fxContext.shadowBlur = 0;
    requestAnimationFrame(animateEffect);
  }

  window.addEventListener("resize", resizeEffectCanvas);
  window.addEventListener("mousemove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    pointerActive = true;
  });

  window.addEventListener("mouseleave", () => {
    pointerActive = false;
  });

  window.addEventListener("mousedown", (event) => {
    createRipple(event.clientX, event.clientY, 1.45);
  });

  resizeEffectCanvas();
  requestAnimationFrame(animateEffect);
}

function showMessage(type, text) {
  appMessage.className = `alert alert-${type}`;
  appMessage.textContent = text;
}

function clearMessage() {
  appMessage.className = "alert d-none";
  appMessage.textContent = "";
}

function setupEnglishValidationMessages() {
  const requiredFields = document.querySelectorAll("input[required], textarea[required], select[required]");

  requiredFields.forEach((field) => {
    field.addEventListener("invalid", () => {
      if (field.tagName.toLowerCase() === "select") {
        field.setCustomValidity("Please select an item from the list.");
        return;
      }

      field.setCustomValidity("Please fill out this field.");
    });

    field.addEventListener("input", () => {
      field.setCustomValidity("");
    });

    field.addEventListener("change", () => {
      field.setCustomValidity("");
    });
  });
}

function escapeHtml(text) {
  return String(text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setSession(token, user) {
  appState.token = token;
  appState.user = user;
  activeIdentity.textContent = `${user.name} (${user.role})`;
  activeAvatar.src = user.avatar || "/assets/avatars/monster-1.png";
  activeAvatar.classList.remove("d-none");
  innovationScore.classList.remove("d-none");
  innovationScore.textContent = "⚡ 0 XP";
  chooseAvatarButton.classList.remove("d-none");
  activeIdentity.classList.remove("d-none");
  logoutButton.classList.remove("d-none");
}

function clearSession() {
  appState.token = "";
  appState.user = null;
  appState.evaluation.ideaId = "";
  appState.evaluation.status = "";
  activeAvatar.src = "/assets/avatars/monster-1.png";
  activeAvatar.classList.add("d-none");
  innovationScore.classList.add("d-none");
  innovationScore.textContent = "⚡ 0 XP";
  chooseAvatarButton.classList.add("d-none");
  activeIdentity.textContent = "";
  activeIdentity.classList.add("d-none");
  logoutButton.classList.add("d-none");
}

function showRoleView() {
  const role = appState.user?.role;

  if (!role) {
    landingSection.classList.remove("d-none");
    submitterSection.classList.add("d-none");
    adminSection.classList.add("d-none");
    return;
  }

  landingSection.classList.add("d-none");

  if (role === "admin") {
    submitterSection.classList.add("d-none");
    adminSection.classList.remove("d-none");
    return;
  }

  adminSection.classList.add("d-none");
  submitterSection.classList.remove("d-none");
}

async function apiRequest(url, options = {}) {
  const headers = {
    ...(options.headers || {}),
  };

  if (appState.token) {
    headers.Authorization = `Bearer ${appState.token}`;
  }

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({ success: false, error: "Unexpected response format" }));

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

function statusBadge(status) {
  if (status === "accepted") {
    return '<span class="status-pill status-accepted">accepted</span>';
  }

  if (status === "rejected") {
    return '<span class="status-pill status-rejected">rejected</span>';
  }

  return '<span class="status-pill status-submitted">submitted</span>';
}

function formatRelativeTime(isoTimestamp) {
  if (!isoTimestamp) {
    return "Unknown";
  }

  const targetTime = new Date(isoTimestamp).getTime();
  if (Number.isNaN(targetTime)) {
    return "Unknown";
  }

  const now = Date.now();
  const seconds = Math.max(0, Math.floor((now - targetTime) / 1000));

  if (seconds < 10) {
    return "Just now";
  }

  if (seconds < 60) {
    return `${seconds} seconds ago`;
  }

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  }

  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

function attachmentMarkup(idea) {
  if (!idea.attachmentPath || !idea.attachmentName) {
    return '<span class="text-secondary">No attachment</span>';
  }

  return `<a class="attachment-link" href="${escapeHtml(idea.attachmentPath)}" target="_blank" rel="noopener noreferrer">📎 View Attachment</a>`;
}

function renderSubmitterIdeas(ideas) {
  if (!ideas.length) {
    submitterIdeasBody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary">No ideas submitted yet.</td></tr>';
    return;
  }

  submitterIdeasBody.innerHTML = ideas
    .map(
      (idea) => `
      <tr>
        <td>${escapeHtml(idea.title)}</td>
        <td>${statusBadge(idea.status)}</td>
        <td>${attachmentMarkup(idea)}</td>
        <td>${formatRelativeTime(idea.createdAt)}</td>
        <td>${escapeHtml(idea.evaluationComment || "-")}</td>
      </tr>
    `,
    )
    .join("");
}

function renderAdminIdeas(ideas) {
  if (!ideas.length) {
    adminIdeasBody.innerHTML = '<tr><td colspan="7" class="text-center text-secondary">No ideas available.</td></tr>';
    return;
  }

  adminIdeasBody.innerHTML = ideas
    .map((idea) => {
      const isFinal = idea.status === "accepted" || idea.status === "rejected";
      const actionCell = isFinal
        ? `
          <div class="d-flex gap-2">
            <span class="text-secondary align-self-center">Completed</span>
            <button class="btn btn-danger btn-sm" data-action="delete" data-idea-id="${escapeHtml(idea.id)}">Delete</button>
          </div>
        `
        : `
          <div class="d-flex gap-2">
            <button class="btn btn-success btn-sm" data-action="accepted" data-idea-id="${escapeHtml(idea.id)}">Accept</button>
            <button class="btn btn-danger btn-sm" data-action="rejected" data-idea-id="${escapeHtml(idea.id)}">Reject</button>
            <button class="btn btn-danger btn-sm" data-action="delete" data-idea-id="${escapeHtml(idea.id)}">Delete</button>
          </div>
        `;

      return `
        <tr>
          <td>${escapeHtml(idea.title)}</td>
          <td>${escapeHtml(idea.category)}</td>
          <td>${statusBadge(idea.status)}</td>
          <td>${attachmentMarkup(idea)}</td>
          <td>${formatRelativeTime(idea.createdAt)}</td>
          <td>${escapeHtml(idea.evaluationComment || "-")}</td>
          <td>${actionCell}</td>
        </tr>
      `;
    })
    .join("");
}

async function refreshIdeas() {
  if (!appState.token || !appState.user) {
    renderSubmitterIdeas([]);
    renderAdminIdeas([]);
    return;
  }

  const result = await apiRequest("/api/ideas", { method: "GET" });
  const ideas = Array.isArray(result.ideas) ? result.ideas : [];

  const ownIdeas = ideas.filter(
    (idea) => idea.createdByUserId === appState.user.id || (!idea.createdByUserId && appState.user.role !== "admin"),
  );
  const xpValue = ownIdeas.length * 10;
  innovationScore.textContent = `⚡ ${xpValue} XP`;

  if (appState.user.role === "admin") {
    renderAdminIdeas(ideas);
    return;
  }

  renderSubmitterIdeas(ownIdeas);
}

document.getElementById("registerForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  try {
    const payload = {
      name: document.getElementById("registerName").value,
      email: document.getElementById("registerEmail").value,
      password: document.getElementById("registerPassword").value,
    };

    const result = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    showMessage("success", `Registration successful for ${result.user.email}. You can now login.`);
    event.target.reset();
    registerModal.hide();
  } catch (error) {
    showMessage("danger", error.message);
  }
});

document.getElementById("loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  try {
    const payload = {
      email: document.getElementById("loginEmail").value,
      password: document.getElementById("loginPassword").value,
    };

    const result = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    setSession(result.sessionToken, result.user);
    showRoleView();
    await refreshIdeas();
    showMessage("success", `Welcome back, ${result.user.name}.`);
    event.target.reset();
    loginModal.hide();
  } catch (error) {
    showMessage("danger", error.message);
  }
});

document.getElementById("ideaForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  try {
    const payload = new FormData();
    payload.append("title", document.getElementById("ideaTitle").value);
    payload.append("description", document.getElementById("ideaDescription").value);
    payload.append("category", document.getElementById("ideaCategory").value);

    const selectedFile = document.getElementById("ideaAttachment").files[0];
    if (selectedFile) {
      payload.append("attachment", selectedFile);
    }

    await apiRequest("/api/ideas", {
      method: "POST",
      body: payload,
    });

    showMessage("success", "Idea submitted successfully.");
    event.target.reset();
    ideaAttachmentName.textContent = "No file chosen";
    await refreshIdeas();
  } catch (error) {
    showMessage("danger", error.message);
  }
});

ideaAttachmentInput.addEventListener("change", () => {
  const selectedFile = ideaAttachmentInput.files && ideaAttachmentInput.files[0];
  ideaAttachmentName.textContent = selectedFile ? selectedFile.name : "No file chosen";
});

document.getElementById("refreshSubmitterIdeas").addEventListener("click", async () => {
  clearMessage();

  try {
    await refreshIdeas();
  } catch (error) {
    showMessage("danger", error.message);
  }
});

document.getElementById("refreshAdminIdeas").addEventListener("click", async () => {
  clearMessage();

  try {
    await refreshIdeas();
  } catch (error) {
    showMessage("danger", error.message);
  }
});

adminIdeasBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action][data-idea-id]");
  if (!button) {
    return;
  }

  if (button.getAttribute("data-action") === "delete") {
    const ideaId = button.getAttribute("data-idea-id") || "";
    if (!ideaId) {
      return;
    }

    apiRequest(`/api/ideas/${ideaId}`, {
      method: "DELETE",
    })
      .then(async () => {
        showMessage("success", "Idea deleted successfully.");
        await refreshIdeas();
      })
      .catch((error) => {
        showMessage("danger", error.message);
      });

    return;
  }

  appState.evaluation.ideaId = button.getAttribute("data-idea-id") || "";
  appState.evaluation.status = button.getAttribute("data-action") || "";

  document.getElementById("evaluationIdeaId").value = appState.evaluation.ideaId;
  document.getElementById("evaluationStatus").value = appState.evaluation.status;
  document.getElementById("evaluationComment").value = "";

  evaluateModal.show();
});

document.getElementById("evaluateForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  try {
    const ideaId = document.getElementById("evaluationIdeaId").value;
    const status = document.getElementById("evaluationStatus").value;
    const comment = document.getElementById("evaluationComment").value;

    await apiRequest(`/api/ideas/${ideaId}/evaluate`, {
      method: "PUT",
      body: JSON.stringify({ status, comment }),
    });

    evaluateModal.hide();
    showMessage("success", `Idea has been ${status}.`);
    await refreshIdeas();
  } catch (error) {
    showMessage("danger", error.message);
  }
});

logoutButton.addEventListener("click", () => {
  clearMessage();
  clearSession();
  showRoleView();
  renderSubmitterIdeas([]);
  renderAdminIdeas([]);
  showMessage("info", "You have been logged out.");
});

document.getElementById("avatarGrid").addEventListener("click", async (event) => {
  const avatarButton = event.target.closest(".avatar-option[data-avatar]");
  if (!avatarButton || !appState.token) {
    return;
  }

  const avatar = avatarButton.getAttribute("data-avatar");

  try {
    const result = await apiRequest("/api/users/me/avatar", {
      method: "PUT",
      body: JSON.stringify({ avatar }),
    });

    appState.user = result.user;
    activeAvatar.src = result.user.avatar;
    avatarModal.hide();
    showMessage("success", "Avatar updated successfully.");
  } catch (error) {
    showMessage("danger", error.message);
  }
});

setupEnglishValidationMessages();

showRoleView();
