const API_URL = "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail = data?.detail || data?.message || `HTTP Error ${response.status}`;
    const msg = Array.isArray(detail)
      ? detail.map(d => `${d.loc?.slice(-1)[0] || "field"}: ${d.msg}`).join(", ")
      : detail;
    throw new Error(msg);
  }

  return data;
}

export async function checkApiHealth() {
  try {
    const res = await fetch(`${API_URL}/`);
    return res.ok;
  } catch {
    return false;
  }
}

export function getEquipment() {
  return request("/equipment");
}

export function getEquipmentById(equipmentId) {
  return request(`/equipment/${equipmentId}`);
}

export function createEquipment(payload) {
  return request("/equipment", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateEquipmentStatus(equipmentId, operationalStatus) {
  return request(`/equipment/${equipmentId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ operational_status: operationalStatus })
  });
}

export function getEquipmentMaintenance(equipmentId) {
  return request(`/equipment/${equipmentId}/maintenance`);
}

export function createMaintenanceRecord(equipmentId, payload) {
  return request(`/equipment/${equipmentId}/maintenance`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getEquipmentDatasheets(equipmentId) {
  return request(`/equipment/${equipmentId}/datasheets`);
}

export function uploadEquipmentDatasheet(equipmentId, payload) {
  return request(`/equipment/${equipmentId}/datasheets`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getCategories() {
  return request("/categories");
}

export function getRoles() {
  return request("/roles");
}

export function createRole(payload) {
  return request("/roles", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
