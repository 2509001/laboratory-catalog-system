# UPY Lab Catalog — Electronics Laboratory Asset & Inventory System

Sistema web integral para la gestión, consulta y control de estado operativo del equipamiento e infraestructura del **Laboratorio de Electrónica de la Universidad Politécnica de Yucatán (UPY)**.

## Características Principales

* **Panel de Control (Dashboard):** Visualización en tiempo real del total de activos registrados (`14`), tasa de disponibilidad operativa y distribución por estado (*Operational*, *Under Maintenance*, *Out of Service*, *Reserved*, *Pending Inspection*, *Retired*).
* **Catálogo Interactivo de Equipos:** Búsqueda instantánea por número de inventario oficial (`UPY-EL-XXX`), identificador interno (`LAB-XXX-XX`), nombre, marca o modelo, con filtros por estado y ubicación física, y vista dual (**Tabla** y **Tarjetas**).
* **Actualización Rápida de Estado:** Cambio directo del estado operativo desde el catálogo sincronizado con la base de datos en PostgreSQL.
* **Perfil Técnico e Historial:** Ficha detallada por equipo con registro de mantenimiento preventivo/correctivo y visor de hojas de datos técnicas (*datasheets* en formato PDF local `/docs/` o enlaces externos).
* **Control de Roles y Registro:** Alta de nuevos instrumentos y gestión de permisos para estudiantes, personal técnico y coordinadores de laboratorio.

## Stack Tecnológico

* **Backend:** Python, FastAPI, Uvicorn, Pydantic, SQLAlchemy
* **Base de Datos:** PostgreSQL
* **Frontend:** HTML5, CSS3, JavaScript (ES Modules), Vite
* **Pruebas Automatizadas:** `pytest` (22 pruebas unitarias y de integración)

## Estructura del Proyecto

```text
laboratory-catalog-system/
├── api/                  # Backend FastAPI, esquemas, rutas y pruebas (pytest)
│   ├── app/              # Lógica principal de la API (main.py, modelos, endpoints)
│   ├── tests/            # Suite de pruebas automatizadas
│   └── requirements.txt  # Dependencias de Python
├── database/             # Scripts SQL de estructura y datos iniciales
├── docs/                 # Documentación complementaria del proyecto
├── frontend/             # Interfaz web en Vite / JavaScript
│   ├── public/           # Recursos estáticos (/upy-emblem.png y /docs/*.pdf)
│   └── src/              # Vistas (Dashboard, EquipmentCatalog, EquipmentForm, RolesView)
├── LICENSE               # Licencia del repositorio
└── README.md             # Documentación principal del repositorio
```

## Instalación y Ejecución Local

### 1. Requisitos Previos
* Python 3.10 o superior
* Node.js 18 o superior
* PostgreSQL en ejecución con la base de datos configurada

### 2. Levantar el Backend (`api/`)
Abre una terminal en la carpeta `api/`, activa tu entorno virtual e inicia el servidor:

```bash
cd api
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```
La API quedará disponible en `http://127.0.0.1:8000` (documentación interactiva Swagger en `http://127.0.0.1:8000/docs`).

### 3. Ejecutar Pruebas Automatizadas
Dentro de `api/`, ejecuta:

```bash
pytest
```

### 4. Levantar el Frontend (`frontend/`)
En una segunda terminal, entra a `frontend/` e inicia el servidor de desarrollo:

```bash
cd frontend
npm install
npm run dev
```
Abre `http://localhost:5173` en tu navegador y verifica que el indicador superior muestre **API Connected (8000)**.

## Contexto Académico

* **Institución:** Universidad Politécnica de Yucatán (UPY) — Ingeniería en Sistemas Computacionales Embebidos
* **Asignatura:** Programación Avanzada (Grupo 3A)
* **Docente:** Didier Gamboa
* **Equipo de Desarrollo:**
  * Fernando Antuan Alvarado López
  * Ariana Karina Aguilar Campos
  * Adrian Garcia
  * Andrea Argaez