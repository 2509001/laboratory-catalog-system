export function showToast(message, type = "info") {
  const root = document.getElementById("toast-root");
  if (!root) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  root.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "all 0.2s ease";
    setTimeout(() => toast.remove(), 220);
  }, 3400);
}

export function getStatusBadgeHTML(status) {
  const map = {
    "Operational": "status-operational",
    "Under Maintenance": "status-maintenance",
    "Out of Service": "status-out",
    "Reserved": "status-reserved",
    "Pending Inspection": "status-inspection",
    "Retired": "status-retired"
  };
  const cls = map[status] || "status-retired";
  return `<span class="badge ${cls}"><span class="badge-dot"></span>${escapeHtml(status || "Unknown")}</span>`;
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
