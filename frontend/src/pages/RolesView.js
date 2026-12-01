import { createRole } from "../services/api.js";
import { escapeHtml, showToast } from "../components/toast.js";
import { icons } from "../components/icons.js";

export function renderRolesPage(roles) {
  return `
    <div class="roles-grid">
      ${roles.map(role => `
        <div class="role-card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <h4>${escapeHtml(role.name)}</h4>
            <span class="inv-code" style="font-size:11px;">UPY RBAC</span>
          </div>
          <p>${escapeHtml(role.description || "Laboratory system role")}</p>
        </div>
      `).join("")}
    </div>

    <div class="card" style="max-width:620px;">
      <div class="card-header">
        <h3>Create New System Role</h3>
      </div>
      <div class="card-body">
        <form id="role-create-form" style="display:flex; flex-direction:column; gap:14px;">
          <div class="form-group">
            <label class="form-label" for="role-name">Role Name <span class="req">*</span></label>
            <input class="input" type="text" id="role-name" placeholder="e.g. Lab Teaching Assistant" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="role-desc">Description <span class="req">*</span></label>
            <input class="input" type="text" id="role-desc" placeholder="Permissions and scope inside the electronics lab" required />
          </div>
          <div>
            <button type="submit" class="btn btn-primary">${icons.plusCircle} Add Role</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function bindRolesEvents(reloadRoles) {
  const form = document.getElementById("role-create-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await createRole({
        name: document.getElementById("role-name").value.trim(),
        description: document.getElementById("role-desc").value.trim()
      });
      showToast("Role created successfully!", "success");
      await reloadRoles();
    } catch (err) {
      showToast(err.message, "error");
    }
  });
}
