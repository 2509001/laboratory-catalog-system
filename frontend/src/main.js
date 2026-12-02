import "./style.css";
import { icons } from "./components/icons.js";
import { showToast } from "./components/toast.js";
import {
  checkApiHealth,
  getEquipment,
  getCategories,
  getRoles
} from "./services/api.js";
import { renderDashboard } from "./pages/Dashboard.js";
import { renderCatalogPage, bindCatalogEvents } from "./pages/EquipmentCatalog.js";
import { renderEquipmentFormPage, bindEquipmentFormEvents } from "./pages/EquipmentForm.js";
import { renderEquipmentProfileModal } from "./pages/EquipmentProfile.js";
import { renderRolesPage, bindRolesEvents } from "./pages/RolesView.js";

const state = {
  activePage: "dashboard",
  apiOnline: false,
  equipment: [],
  categories: [],
  roles: [],
  searchQuery: "",
  statusFilter: "",
  locationFilter: "",
  viewMode: "table",
  mobileMenuOpen: false
};

const PAGE_META = {
  dashboard: {
    title: "Laboratory Overview",
    subtitle: "Real-time status of UPY Electronics Laboratory instruments & tools"
  },
  catalog: {
    title: "Equipment Catalog",
    subtitle: "Search, filter, inspect, and update operational status of lab equipment"
  },
  register: {
    title: "Register New Equipment",
    subtitle: "Add a new instrument or tool to the UPY PostgreSQL inventory"
  },
  roles: {
    title: "Roles & Access Control",
    subtitle: "Manage user roles across students, staff, and lab coordinators"
  }
};

async function loadAllData(notify = false) {
  state.apiOnline = await checkApiHealth();
  if (state.apiOnline) {
    const [eq, cats, roles] = await Promise.all([
      getEquipment().catch(() => []),
      getCategories().catch(() => []),
      getRoles().catch(() => [])
    ]);
    state.equipment = Array.isArray(eq) ? eq : [];
    state.categories = Array.isArray(cats) ? cats : [];
    state.roles = Array.isArray(roles) ? roles : [];
    if (notify) showToast("Synchronized with FastAPI backend", "success");
  } else if (notify) {
    showToast("Backend offline. Start Uvicorn on port 8000.", "error");
  }
  renderApp();
}

function renderApp() {
  const app = document.getElementById("app");
  const meta = PAGE_META[state.activePage] || PAGE_META.dashboard;

  let pageContent = "";
  if (state.activePage === "dashboard") {
    pageContent = renderDashboard(state.equipment);
  } else if (state.activePage === "catalog") {
    pageContent = renderCatalogPage(state);
  } else if (state.activePage === "register") {
    pageContent = renderEquipmentFormPage(state.categories);
  } else if (state.activePage === "roles") {
    pageContent = renderRolesPage(state.roles);
  }

  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar ${state.mobileMenuOpen ? "open" : ""}" id="sidebar">
        <div class="sidebar-brand">
          <div class="brand-emblem" style="padding: 0; overflow: hidden; background: transparent;">
            <img
              src="/upy-emblem.png"
              alt="Logo UPY"
              style="width: 38px; height: 38px; border-radius: 8px; object-fit: cover; display: block;"
            />
          </div>
          <div class="brand-text">
            <h1>UPY Lab Catalog</h1>
            <span>Electronics Laboratory</span>
          </div>
        </div>

        <div class="sidebar-section-label">Main Menu</div>
        <nav class="sidebar-nav">
          <button class="nav-item ${state.activePage === "dashboard" ? "active" : ""}" data-nav="dashboard">
            <span class="nav-item-left">${icons.dashboard} Dashboard</span>
          </button>

          <button class="nav-item ${state.activePage === "catalog" ? "active" : ""}" data-nav="catalog">
            <span class="nav-item-left">${icons.catalog} Equipment Catalog</span>
            <span class="nav-badge">${state.equipment.length}</span>
          </button>

          <button class="nav-item ${state.activePage === "register" ? "active" : ""}" data-nav="register">
            <span class="nav-item-left">${icons.plusCircle} Register Equipment</span>
          </button>

          <button class="nav-item ${state.activePage === "roles" ? "active" : ""}" data-nav="roles">
            <span class="nav-item-left">${icons.shield} Roles & Access</span>
          </button>
        </nav>

        <div class="sidebar-footer">
          <div class="upy-campus-card">
            <span class="upy-campus-dot"></span>
            <div>
              <strong style="display:block; color:#fff;">Universidad Politécnica</strong>
              <span>de Yucatán • Mérida, Yuc.</span>
            </div>
          </div>
        </div>
      </aside>

      <div class="main-wrapper">
        <header class="topbar">
          <div class="topbar-left">
            <button class="mobile-menu-btn" id="toggle-mobile-menu" aria-label="Menu">
              ${icons.menu}
            </button>
            <div class="page-title-group">
              <h2>${meta.title}</h2>
              <p>${meta.subtitle}</p>
            </div>
          </div>

          <div class="topbar-right">
            <div class="api-status-pill ${state.apiOnline ? "online" : "offline"}">
              <span class="status-pulse"></span>
              <span>${state.apiOnline ? "API Connected (8000)" : "API Offline"}</span>
            </div>
            <button class="btn btn-secondary btn-sm" id="sync-btn" title="Refresh data from PostgreSQL">
              ${icons.refresh} Sync
            </button>
          </div>
        </header>

        <main class="main-content">
          ${!state.apiOnline ? `
            <div class="alert alert-error">
              ${icons.alertTriangle}
              <span>
                Cannot reach FastAPI at <strong>http://127.0.0.1:8000</strong>. Make sure Uvicorn is running
                (<code>python -m uvicorn app.main:app --reload</code> inside <code>api/</code>) and click <strong>Sync</strong>.
              </span>
            </div>
          ` : ""}
          ${pageContent}
        </main>
      </div>
    </div>
  `;

  bindGlobalEvents();
}

function bindGlobalEvents() {
  document.querySelectorAll("[data-nav]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.activePage = btn.getAttribute("data-nav");
      state.mobileMenuOpen = false;
      renderApp();
    });
  });

  const mobileBtn = document.getElementById("toggle-mobile-menu");
  if (mobileBtn) {
    mobileBtn.addEventListener("click", () => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
      renderApp();
    });
  }

  const syncBtn = document.getElementById("sync-btn");
  if (syncBtn) {
    syncBtn.addEventListener("click", () => loadAllData(true));
  }

  if (state.activePage === "catalog") {
    bindCatalogEvents(
      state,
      renderApp,
      (id) => renderEquipmentProfileModal(id, null, () => loadAllData(false)),
      () => loadAllData(false)
    );
  } else if (state.activePage === "register") {
    bindEquipmentFormEvents(async () => {
      state.activePage = "catalog";
      await loadAllData(false);
    });
  } else if (state.activePage === "roles") {
    bindRolesEvents(() => loadAllData(false));
  }
}

loadAllData(false);