import {
  getEquipmentById,
  getEquipmentMaintenance,
  createMaintenanceRecord,
  getEquipmentDatasheets,
  uploadEquipmentDatasheet
} from "../services/api.js";
import { icons } from "../components/icons.js";
import { getStatusBadgeHTML, escapeHtml, showToast } from "../components/toast.js";

export async function renderEquipmentProfileModal(equipmentId, onClose, onDataUpdated) {
  const root = document.getElementById("modal-root");
  if (!root) return;

  root.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal-panel" style="padding:40px; text-align:center;">
        <p style="font-weight:600; color:var(--upy-purple);">Loading equipment profile...</p>
      </div>
    </div>
  `;

  try {
    const [item, maintenanceList, datasheetRes] = await Promise.all([
      getEquipmentById(equipmentId),
      getEquipmentMaintenance(equipmentId).catch(() => []),
      getEquipmentDatasheets(equipmentId).catch(() => ({ datasheets: [] }))
    ]);

    const datasheets = datasheetRes?.datasheets || [];
    const today = new Date().toISOString().split("T")[0];

    root.innerHTML = `
      <div class="modal-backdrop" id="profile-backdrop">
        <div class="modal-panel">
          <div class="modal-header">
            <div>
              <span style="font-size:11px; text-transform:uppercase; letter-spacing:0.06em; color:var(--upy-gold-bright); font-weight:700;">
                Equipment Technical Profile
              </span>
              <h3>${escapeHtml(item.name)}</h3>
            </div>
            <button class="modal-close" id="close-profile-modal" title="Close">${icons.close}</button>
          </div>

          <div class="modal-body">
            <div class="detail-grid">
              <div class="detail-item">
                <span>Official Inventory #</span>
                <strong>${escapeHtml(item.official_inventory_number || "Not assigned")}</strong>
              </div>
              <div class="detail-item">
                <span>Internal Lab #</span>
                <strong>${escapeHtml(item.internal_lab_number || "Not assigned")}</strong>
              </div>
              <div class="detail-item">
                <span>Current Status</span>
                <div>${getStatusBadgeHTML(item.operational_status)}</div>
              </div>
              <div class="detail-item">
                <span>Brand</span>
                <strong>${escapeHtml(item.brand || "—")}</strong>
              </div>
              <div class="detail-item">
                <span>Model</span>
                <strong>${escapeHtml(item.model || "—")}</strong>
              </div>
              <div class="detail-item">
                <span>Location</span>
                <strong>${escapeHtml(item.location)}</strong>
              </div>
            </div>

            <!-- Maintenance Section -->
            <div class="section-box">
              <h4>${icons.wrench} Maintenance History & Log</h4>
              ${maintenanceList.length === 0 ? `
                <p style="font-size:13px; color:var(--text-muted); margin-bottom:14px;">
                  No maintenance records logged for this asset yet.
                </p>
              ` : `
                <div class="timeline-list">
                  ${maintenanceList.map(m => `
                    <div class="timeline-item">
                      <div class="timeline-item-header">
                        <span>${escapeHtml(m.maintenance_type)} Maintenance</span>
                        <span>${escapeHtml(m.maintenance_date)}</span>
                      </div>
                      <div style="font-size:13px; color:var(--text-primary);">${escapeHtml(m.description)}</div>
                    </div>
                  `).join("")}
                </div>
              `}

              <form id="modal-maintenance-form" style="display:grid; grid-template-columns: 1fr 1fr 2fr auto; gap:10px; align-items:end; padding-top:12px; border-top:1px solid var(--border-color);">
                <div class="form-group">
                  <label class="form-label" style="font-size:12px;">Date</label>
                  <input class="input" type="date" id="maint-date" value="${today}" required />
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size:12px;">Type</label>
                  <select class="select" id="maint-type" required>
                    <option value="Preventive">Preventive</option>
                    <option value="Corrective">Corrective</option>
                    <option value="Calibration">Calibration</option>
                    <option value="Inspection">Inspection</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size:12px;">Description</label>
                  <input class="input" type="text" id="maint-desc" placeholder="Probe calibration, firmware check..." required />
                </div>
                <button type="submit" class="btn btn-primary">Add Log</button>
              </form>
            </div>

            <!-- Datasheets Section -->
            <div class="section-box">
              <h4>${icons.fileText} Technical Datasheets & Manuals</h4>
              <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
                ${datasheets.length === 0 ? `
                  <p style="font-size:13px; color:var(--text-muted);">No datasheets attached.</p>
                ` : datasheets.map(ds => `
                  <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; background:var(--bg-subtle); border-radius:8px; border:1px solid var(--border-color);">
                    <div>
                      <strong style="font-size:13px;">${escapeHtml(ds.document_name)}</strong>
                      <div style="font-family:var(--font-mono); font-size:11.5px; color:var(--text-muted);">${escapeHtml(ds.file_path)}</div>
                    </div>
                    <span class="badge status-inspection">PDF / Doc</span>
                  </div>
                `).join("")}
              </div>

              <form id="modal-datasheet-form" style="display:grid; grid-template-columns: 1.2fr 1.5fr auto; gap:10px; align-items:end; padding-top:12px; border-top:1px solid var(--border-color);">
                <div class="form-group">
                  <label class="form-label" style="font-size:12px;">Document Name</label>
                  <input class="input" type="text" id="ds-name" placeholder="e.g. User Manual v2.1" required />
                </div>
                <div class="form-group">
                  <label class="form-label" style="font-size:12px;">File Path / URL</label>
                  <input class="input" type="text" id="ds-path" placeholder="/docs/manual.pdf" required />
                </div>
                <button type="submit" class="btn btn-secondary">Attach</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    `;

    const closeModal = () => {
      root.innerHTML = "";
      if (onClose) onClose();
    };

    document.getElementById("close-profile-modal").addEventListener("click", closeModal);
    document.getElementById("profile-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "profile-backdrop") closeModal();
    });

    document.getElementById("modal-maintenance-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await createMaintenanceRecord(equipmentId, {
          maintenance_date: document.getElementById("maint-date").value,
          maintenance_type: document.getElementById("maint-type").value,
          description: document.getElementById("maint-desc").value.trim()
        });
        showToast("Maintenance record added!", "success");
        await renderEquipmentProfileModal(equipmentId, onClose, onDataUpdated);
        if (onDataUpdated) await onDataUpdated();
      } catch (err) {
        showToast(err.message, "error");
      }
    });

    document.getElementById("modal-datasheet-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await uploadEquipmentDatasheet(equipmentId, {
          document_name: document.getElementById("ds-name").value.trim(),
          file_path: document.getElementById("ds-path").value.trim()
        });
        showToast("Datasheet registered!", "success");
        await renderEquipmentProfileModal(equipmentId, onClose, onDataUpdated);
      } catch (err) {
        showToast(err.message, "error");
      }
    });
  } catch (err) {
    root.innerHTML = "";
    showToast(`Failed to load profile: ${err.message}`, "error");
  }
}
