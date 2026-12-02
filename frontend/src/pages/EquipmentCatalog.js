import { icons } from "../components/icons.js";
import { getStatusBadgeHTML, escapeHtml, showToast } from "../components/toast.js";
import { updateEquipmentStatus } from "../services/api.js";

const STATUS_OPTIONS = [
  "Operational",
  "Under Maintenance",
  "Out of Service",
  "Reserved",
  "Pending Inspection",
  "Retired"
];

export function renderCatalogPage(state) {
  const { equipment, searchQuery, statusFilter, locationFilter, viewMode } = state;

  const locations = [...new Set(equipment.map(e => e.location).filter(Boolean))].sort();

  const filtered = equipment.filter(item => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name?.toLowerCase().includes(q) ||
      item.brand?.toLowerCase().includes(q) ||
      item.model?.toLowerCase().includes(q) ||
      item.official_inventory_number?.toLowerCase().includes(q) ||
      item.internal_lab_number?.toLowerCase().includes(q);

    const matchesStatus = !statusFilter || item.operational_status === statusFilter;
    const matchesLocation = !locationFilter || item.location === locationFilter;

    return matchesSearch && matchesStatus && matchesLocation;
  });

  return `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:14px;">
      <div style="display:flex; align-items:center; gap:10px;">
        <img
          src="/upy-logo.png"
          alt="Logo UPY"
          style="width:36px; height:36px; border-radius:8px; object-fit:contain; flex-shrink:0;"
        />
        <div>
          <h2 style="margin:0; font-size:18px; font-weight:700; color:var(--text-primary);">Equipment Catalog</h2>
          <span style="font-size:12px; color:var(--text-muted);">Universidad Politécnica de Yucatán</span>
        </div>
      </div>
    </div>

    <div class="toolbar">
      <div class="search-box">
        ${icons.search}
        <input
          type="text"
          id="catalog-search"
          class="input"
          placeholder="Search by UPY inventory #, LAB #, name, brand, or model..."
          value="${escapeHtml(searchQuery)}"
        />
      </div>

      <div class="filter-select">
        <select id="filter-status" class="select">
          <option value="">All Statuses (${equipment.length})</option>
          ${STATUS_OPTIONS.map(st => `
            <option value="${st}" ${statusFilter === st ? "selected" : ""}>${st}</option>
          `).join("")}
        </select>
      </div>

      <div class="filter-select">
        <select id="filter-location" class="select">
          <option value="">All Locations</option>
          ${locations.map(loc => `
            <option value="${escapeHtml(loc)}" ${locationFilter === loc ? "selected" : ""}>${escapeHtml(loc)}</option>
          `).join("")}
        </select>
      </div>

      <button class="btn btn-secondary btn-sm" id="reset-filters">Reset</button>

      <div class="view-toggle">
        <button type="button" data-view-mode="table" class="${viewMode === "table" ? "active" : ""}">
          ${icons.table} Table
        </button>
        <button type="button" data-view-mode="grid" class="${viewMode === "grid" ? "active" : ""}">
          ${icons.grid} Cards
        </button>
      </div>

      <button class="btn btn-primary" data-nav="register">
        ${icons.plusCircle} New Equipment
      </button>
    </div>

    ${filtered.length === 0 ? `
      <div class="card">
        <div class="empty-state">
          <p style="font-size:15px; font-weight:700; color:var(--text-primary); margin-bottom:6px;">
            No matching equipment found
          </p>
          <p>Try clearing your search terms or resetting the active filters.</p>
        </div>
      </div>
    ` : viewMode === "grid" ? renderGridCards(filtered) : renderTableView(filtered)}
  `;
}

function renderTableView(items) {
  return `
    <div class="card">
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Official Inv.</th>
              <th>Lab ID</th>
              <th>Equipment & Brand</th>
              <th>Location</th>
              <th>Operational Status</th>
              <th>Quick Status</th>
              <th style="text-align:right;">Details</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td>
                  ${item.official_inventory_number
                    ? `<span class="inv-code">${escapeHtml(item.official_inventory_number)}</span>`
                    : `<span style="color:var(--text-muted); font-size:12px;">—</span>`}
                </td>
                <td>
                  ${item.internal_lab_number
                    ? `<span class="lab-code">${escapeHtml(item.internal_lab_number)}</span>`
                    : `<span style="color:var(--text-muted); font-size:12px;">—</span>`}
                </td>
                <td>
                  <div class="equip-name-cell">${escapeHtml(item.name)}</div>
                  <div class="equip-sub-cell">${escapeHtml([item.brand, item.model].filter(Boolean).join(" • ") || "No brand/model")}</div>
                </td>
                <td>${escapeHtml(item.location)}</td>
                <td>${getStatusBadgeHTML(item.operational_status)}</td>
                <td>
                  <select class="select quick-status-select" data-id="${item.equipment_id}" style="padding:5px 8px; font-size:12px; width:165px;">
                    ${STATUS_OPTIONS.map(st => `
                      <option value="${st}" ${item.operational_status === st ? "selected" : ""}>${st}</option>
                    `).join("")}
                  </select>
                </td>
                <td style="text-align:right;">
                  <button class="btn btn-secondary btn-sm" data-open-profile="${item.equipment_id}">
                    ${icons.eye} Profile
                  </button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderGridCards(items) {
  return `
    <div class="equipment-grid">
      ${items.map(item => `
        <div class="equip-card">
          <div>
            <div class="equip-card-top">
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${item.official_inventory_number ? `<span class="inv-code">${escapeHtml(item.official_inventory_number)}</span>` : ""}
                ${item.internal_lab_number ? `<span class="lab-code">${escapeHtml(item.internal_lab_number)}</span>` : ""}
              </div>
              ${getStatusBadgeHTML(item.operational_status)}
            </div>
            <h4 class="equip-card-title">${escapeHtml(item.name)}</h4>
            <p class="equip-sub-cell" style="margin-bottom:12px;">
              ${escapeHtml([item.brand, item.model].filter(Boolean).join(" — ") || "Standard Lab Instrument")}
            </p>
            <div class="equip-card-meta">
              <div><strong>Location:</strong> ${escapeHtml(item.location)}</div>
              <div><strong>UUID:</strong> <span style="font-family:var(--font-mono); font-size:11px;">${item.equipment_id.slice(0, 8)}...</span></div>
            </div>
          </div>

          <div class="equip-card-actions">
            <select class="select quick-status-select" data-id="${item.equipment_id}" style="padding:5px 8px; font-size:12px; max-width:165px;">
              ${STATUS_OPTIONS.map(st => `
                <option value="${st}" ${item.operational_status === st ? "selected" : ""}>${st}</option>
              `).join("")}
            </select>
            <button class="btn btn-primary btn-sm" data-open-profile="${item.equipment_id}">
              ${icons.eye} View
            </button>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

export function bindCatalogEvents(state, rerender, openProfileModal, reloadData) {
  const searchInput = document.getElementById("catalog-search");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      const cursorPos = e.target.selectionStart;
      rerender();
      const nextInput = document.getElementById("catalog-search");
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(cursorPos, cursorPos);
      }
    });
  }

  const statusSelect = document.getElementById("filter-status");
  if (statusSelect) {
    statusSelect.addEventListener("change", (e) => {
      state.statusFilter = e.target.value;
      rerender();
    });
  }

  const locationSelect = document.getElementById("filter-location");
  if (locationSelect) {
    locationSelect.addEventListener("change", (e) => {
      state.locationFilter = e.target.value;
      rerender();
    });
  }

  const resetBtn = document.getElementById("reset-filters");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.searchQuery = "";
      state.statusFilter = "";
      state.locationFilter = "";
      rerender();
    });
  }

  document.querySelectorAll("[data-view-mode]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.viewMode = btn.getAttribute("data-view-mode");
      rerender();
    });
  });

  document.querySelectorAll(".quick-status-select").forEach(sel => {
    sel.addEventListener("change", async (e) => {
      const id = sel.getAttribute("data-id");
      const newStatus = e.target.value;
      try {
        await updateEquipmentStatus(id, newStatus);
        showToast(`Status updated to "${newStatus}"`, "success");
        await reloadData();
      } catch (err) {
        showToast(err.message, "error");
        await reloadData();
      }
    });
  });

  document.querySelectorAll("[data-open-profile]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open-profile");
      openProfileModal(id);
    });
  });
}