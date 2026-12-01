import { createEquipment } from "../services/api.js";
import { showToast, escapeHtml } from "../components/toast.js";
import { icons } from "../components/icons.js";

const STATUS_OPTIONS = [
  "Operational",
  "Under Maintenance",
  "Out of Service",
  "Reserved",
  "Pending Inspection",
  "Retired"
];

export function renderEquipmentFormPage(categories) {
  return `
    <div class="card form-card">
      <div class="card-header">
        <h3>Register New Laboratory Equipment</h3>
        <button class="btn btn-secondary btn-sm" data-nav="catalog">Back to Catalog</button>
      </div>
      <div class="card-body">
        <div class="alert alert-info">
          ${icons.shield}
          <span>
            Per UPY Laboratory rules, every asset must have at least one identifier:
            an <strong>Official Inventory Number</strong> (e.g., UPY-015) or an <strong>Internal Lab Number</strong> (e.g., LAB-015).
          </span>
        </div>

        <div id="form-error-box"></div>

        <form id="equipment-create-form">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label" for="official_inventory_number">Official Inventory Number</label>
              <input class="input" type="text" id="official_inventory_number" placeholder="e.g. UPY-EL-001" />
              <span class="form-hint">Institutional UPY asset tag</span>
            </div>

            <div class="form-group">
              <label class="form-label" for="internal_lab_number">Internal Lab Number</label>
              <input class="input" type="text" id="internal_lab_number" placeholder="e.g. LAB-OSC-01" />
              <span class="form-hint">Local electronics bench code</span>
            </div>

            <div class="form-group full">
              <label class="form-label" for="name">Equipment Name <span class="req">*</span></label>
              <input class="input" type="text" id="name" required placeholder="e.g. Digital Storage Oscilloscope 100MHz" />
            </div>

            <div class="form-group">
              <label class="form-label" for="brand">Brand</label>
              <input class="input" type="text" id="brand" placeholder="e.g. Tektronix, Rigol, Fluke" />
            </div>

            <div class="form-group">
              <label class="form-label" for="model">Model</label>
              <input class="input" type="text" id="model" placeholder="e.g. TBS1102C" />
            </div>

            <div class="form-group">
              <label class="form-label" for="location">Location <span class="req">*</span></label>
              <input class="input" type="text" id="location" required value="Electronics Lab - Bench A" />
            </div>

            <div class="form-group">
              <label class="form-label" for="operational_status">Operational Status <span class="req">*</span></label>
              <select class="select" id="operational_status" required>
                ${STATUS_OPTIONS.map(st => `<option value="${st}">${st}</option>`).join("")}
              </select>
            </div>

            <div class="form-group full">
              <label class="form-label" for="category_id">Equipment Category <span class="req">*</span></label>
              <select class="select" id="category_id" required>
                ${categories.length === 0
                  ? `<option value="">No categories loaded (check database seed.sql)</option>`
                  : categories.map(cat => `
                      <option value="${cat.category_id}">${escapeHtml(cat.name)} — ${escapeHtml(cat.description || "")}</option>
                    `).join("")}
              </select>
            </div>
          </div>

          <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:24px; padding-top:16px; border-top:1px solid var(--border-color);">
            <button type="button" class="btn btn-secondary" data-nav="catalog">Cancel</button>
            <button type="submit" class="btn btn-primary">${icons.plusCircle} Save Equipment</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function bindEquipmentFormEvents(onCreated) {
  const form = document.getElementById("equipment-create-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorBox = document.getElementById("form-error-box");
    errorBox.innerHTML = "";

    const officialInv = document.getElementById("official_inventory_number").value.trim() || null;
    const internalLab = document.getElementById("internal_lab_number").value.trim() || null;

    if (!officialInv && !internalLab) {
      errorBox.innerHTML = `<div class="alert alert-error">${icons.alertTriangle}<span>Provide at least an Official Inventory Number or an Internal Lab Number.</span></div>`;
      return;
    }

    const payload = {
      official_inventory_number: officialInv,
      internal_lab_number: internalLab,
      name: document.getElementById("name").value.trim(),
      brand: document.getElementById("brand").value.trim() || null,
      model: document.getElementById("model").value.trim() || null,
      location: document.getElementById("location").value.trim(),
      operational_status: document.getElementById("operational_status").value,
      category_id: document.getElementById("category_id").value
    };

    try {
      await createEquipment(payload);
      showToast("Equipment registered successfully!", "success");
      await onCreated();
    } catch (err) {
      errorBox.innerHTML = `<div class="alert alert-error">${icons.alertTriangle}<span>${escapeHtml(err.message)}</span></div>`;
      showToast("Could not register equipment", "error");
    }
  });
}
