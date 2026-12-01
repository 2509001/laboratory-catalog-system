import { icons } from "../components/icons.js";
import { getStatusBadgeHTML, escapeHtml } from "../components/toast.js";

export function renderDashboard(equipmentList) {
  const total = equipmentList.length;
  const operational = equipmentList.filter(e => e.operational_status === "Operational").length;
  const maintenance = equipmentList.filter(e => e.operational_status === "Under Maintenance").length;
  const outOrOther = total - operational - maintenance;
  const opRate = total > 0 ? Math.round((operational / total) * 100) : 0;

  const statuses = [
    { label: "Operational", color: "#10b981" },
    { label: "Under Maintenance", color: "#f59e0b" },
    { label: "Out of Service", color: "#ef4444" },
    { label: "Reserved", color: "#3b82f6" },
    { label: "Pending Inspection", color: "#8b5cf6" },
    { label: "Retired", color: "#6b7280" }
  ];

  const recentItems = equipmentList.slice(0, 5);

  return `
    <div class="hero-banner">
      <div>
        <div class="hero-tag">Universidad Politécnica de Yucatán • Electronics Lab</div>
        <h3>Laboratory Catalog & Asset Control</h3>
        <p>
          Centralized tracking for measurement instruments, embedded development boards,
          soldering stations, and calibration records at UPY.
        </p>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap; z-index:1;">
        <button class="btn btn-gold" data-nav="catalog">${icons.catalog} Browse Catalog</button>
        <button class="btn btn-secondary" data-nav="register">${icons.plusCircle} Register Asset</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-label">Total Lab Assets</span>
          <div class="kpi-icon purple">${icons.catalog}</div>
        </div>
        <div class="kpi-value">${total}</div>
        <div class="kpi-sub">Registered instruments & tools</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-label">Operational Ready</span>
          <div class="kpi-icon green">${icons.checkCircle}</div>
        </div>
        <div class="kpi-value">${operational}</div>
        <div class="kpi-sub">${opRate}% availability rate</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-label">Under Maintenance</span>
          <div class="kpi-icon gold">${icons.wrench}</div>
        </div>
        <div class="kpi-value">${maintenance}</div>
        <div class="kpi-sub">Active preventive/corrective service</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-header">
          <span class="kpi-label">Out of Service / Other</span>
          <div class="kpi-icon red">${icons.alertTriangle}</div>
        </div>
        <div class="kpi-value">${outOrOther}</div>
        <div class="kpi-sub">Unavailable or pending inspection</div>
      </div>
    </div>

    <div class="dashboard-split">
      <div class="card">
        <div class="card-header">
          <h3>Operational Status Distribution</h3>
        </div>
        <div class="card-body">
          <div class="status-bar-list">
            ${statuses.map(st => {
              const count = equipmentList.filter(e => e.operational_status === st.label).length;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return `
                <div class="status-bar-row">
                  <div class="status-bar-meta">
                    <span>${st.label}</span>
                    <span style="color:var(--text-muted)">${count} (${pct}%)</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${pct}%; background:${st.color};"></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Catalog Quick Snapshot</h3>
          <button class="btn btn-secondary btn-sm" data-nav="catalog">View All</button>
        </div>
        <div class="table-wrapper">
          ${recentItems.length === 0 ? `
            <div class="empty-state">No equipment found in database. Register your first instrument!</div>
          ` : `
            <table class="data-table">
              <thead>
                <tr>
                  <th>Inventory #</th>
                  <th>Equipment</th>
                  <th>Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${recentItems.map(item => `
                  <tr>
                    <td>
                      <span class="inv-code">${escapeHtml(item.official_inventory_number || item.internal_lab_number || "N/A")}</span>
                    </td>
                    <td>
                      <div class="equip-name-cell">${escapeHtml(item.name)}</div>
                      <div class="equip-sub-cell">${escapeHtml([item.brand, item.model].filter(Boolean).join(" • ") || "Generic")}</div>
                    </td>
                    <td>${escapeHtml(item.location)}</td>
                    <td>${getStatusBadgeHTML(item.operational_status)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          `}
        </div>
      </div>
    </div>
  `;
}
