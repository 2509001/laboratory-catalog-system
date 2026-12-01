from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.db.database import engine
from app.schemas.equipment import (
    EquipmentCreate,
    EquipmentStatusUpdate,
    MaintenanceCreate
)

router = APIRouter()

VALID_STATUSES = {
    "Operational",
    "Under Maintenance",
    "Out of Service",
    "Reserved",
    "Pending Inspection",
    "Retired",
}

VALID_MAINTENANCE_TYPES = {
    "Preventive",
    "Corrective",
    "Calibration",
    "Inspection",
}


@router.get("/equipment")
def get_equipment():

    with engine.connect() as connection:

        result = connection.execute(
            text("""
                SELECT
                    equipment_id,
                    official_inventory_number,
                    internal_lab_number,
                    name,
                    brand,
                    model,
                    location,
                    operational_status
                FROM equipment
            """)
        )

        rows = result.mappings().all()

        return rows


@router.get("/equipment/{equipment_id}")
def get_equipment_by_id(equipment_id: UUID):

    with engine.connect() as connection:

        result = connection.execute(
            text("""
                SELECT
                    equipment_id,
                    official_inventory_number,
                    internal_lab_number,
                    name,
                    brand,
                    model,
                    location,
                    operational_status
                FROM equipment
                WHERE equipment_id = :equipment_id
            """),
            {
                "equipment_id": str(equipment_id)
            }
        )

        row = result.mappings().first()

        if row is None:
            raise HTTPException(status_code=404, detail="Equipment not found")

        return row


@router.post("/equipment")
def create_equipment(equipment: EquipmentCreate):

    equipment_id = str(uuid4())

    with engine.connect() as connection:

        connection.execute(
            text("""
                INSERT INTO equipment (
                    equipment_id,
                    official_inventory_number,
                    internal_lab_number,
                    name,
                    brand,
                    model,
                    location,
                    operational_status,
                    category_id
                )
                VALUES (
                    :equipment_id,
                    :official_inventory_number,
                    :internal_lab_number,
                    :name,
                    :brand,
                    :model,
                    :location,
                    :operational_status,
                    :category_id
                )
            """),
            {
                "equipment_id": equipment_id,
                "official_inventory_number": equipment.official_inventory_number,
                "internal_lab_number": equipment.internal_lab_number,
                "name": equipment.name,
                "brand": equipment.brand,
                "model": equipment.model,
                "location": equipment.location,
                "operational_status": equipment.operational_status,
                "category_id": equipment.category_id
            }
        )

        connection.commit()

    return {
        "message": "Equipment created successfully",
        "equipment_id": equipment_id
    }


@router.patch("/equipment/{equipment_id}/status")
def update_equipment_status(
    equipment_id: UUID,
    status_update: EquipmentStatusUpdate
):

    if status_update.operational_status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail="Invalid operational status")

    with engine.connect() as connection:

        result = connection.execute(
            text("""
                UPDATE equipment
                SET operational_status = :status
                WHERE equipment_id = :equipment_id
            """),
            {
                "status": status_update.operational_status,
                "equipment_id": str(equipment_id)
            }
        )

        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Equipment not found")

        connection.commit()

    return {
        "message": "Equipment status updated",
        "equipment_id": str(equipment_id),
        "new_status": status_update.operational_status
    }


@router.post("/equipment/{equipment_id}/maintenance")
def create_maintenance(
    equipment_id: UUID,
    maintenance: MaintenanceCreate
):

    maintenance_id = str(uuid4())

    with engine.connect() as connection:

        exists = connection.execute(
            text("SELECT 1 FROM equipment WHERE equipment_id = :equipment_id"),
            {"equipment_id": str(equipment_id)}
        ).first()

        if exists is None:
            raise HTTPException(status_code=404, detail="Equipment not found")

        if maintenance.maintenance_type not in VALID_MAINTENANCE_TYPES:
            raise HTTPException(status_code=400, detail="Invalid maintenance type")

        connection.execute(
            text("""
                INSERT INTO maintenance_records (
                    maintenance_id,
                    equipment_id,
                    maintenance_date,
                    maintenance_type,
                    description
                )
                VALUES (
                    :maintenance_id,
                    :equipment_id,
                    :maintenance_date,
                    :maintenance_type,
                    :description
                )
            """),
            {
                "maintenance_id": maintenance_id,
                "equipment_id": str(equipment_id),
                "maintenance_date": maintenance.maintenance_date,
                "maintenance_type": maintenance.maintenance_type,
                "description": maintenance.description
            }
        )

        connection.commit()

    return {
        "message": "Maintenance record created",
        "maintenance_id": maintenance_id,
        "equipment_id": str(equipment_id)
    }


@router.get("/categories")
def get_categories():
    with engine.connect() as connection:
        result = connection.execute(
            text("""
                SELECT
                    category_id,
                    name,
                    description
                FROM categories
                ORDER BY name
            """)
        )
        return result.mappings().all()


@router.get("/equipment/{equipment_id}/maintenance")
def get_equipment_maintenance(equipment_id: UUID):
    with engine.connect() as connection:
        exists = connection.execute(
            text("SELECT 1 FROM equipment WHERE equipment_id = :equipment_id"),
            {"equipment_id": str(equipment_id)}
        ).first()

        if exists is None:
            raise HTTPException(status_code=404, detail="Equipment not found")

        result = connection.execute(
            text("""
                SELECT
                    maintenance_id,
                    equipment_id,
                    maintenance_date,
                    maintenance_type,
                    description
                FROM maintenance_records
                WHERE equipment_id = :equipment_id
                ORDER BY maintenance_date DESC, created_at DESC
            """),
            {"equipment_id": str(equipment_id)}
        )
        return result.mappings().all()
