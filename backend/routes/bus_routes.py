from __future__ import annotations

import csv
from pathlib import Path

from fastapi import APIRouter, HTTPException

from utils.schemas import BusRouteCreateRequest, BusRouteUpdateRequest


router = APIRouter(prefix="/bus-routes", tags=["bus-routes"])

BUS_ROUTES_PATH = Path(__file__).resolve().parent.parent / "data" / "generated" / "bus_routes.csv"
FIELDNAMES = [
    "bus_route_id",
    "source",
    "target",
    "distance",
    "travel_minutes",
    "capacity",
    "frequency_minutes",
    "status",
]

DISTANCE_LOOKUP = {
    ("Mysuru", "Mangaluru"): 255.0,
    ("Hubballi", "Shivamogga"): 195.0,
    ("Kalaburagi", "Belagavi"): 502.0,
    ("Kolar", "Tumakuru"): 140.0,
    ("Chikkaballapur", "Bengaluru"): 60.0,
}


def _load_routes() -> list[dict]:
    if not BUS_ROUTES_PATH.exists():
        return []

    with BUS_ROUTES_PATH.open("r", newline="", encoding="utf-8") as file:
        reader = csv.DictReader(file)
        routes = []
        for row in reader:
            source = row.get("source", "")
            target = row.get("target", "")
            distance = float(row.get("distance", 0) or 0)
            if distance == 0:
                distance = DISTANCE_LOOKUP.get((source, target), 0.0)
            routes.append(
                {
                    "bus_route_id": row.get("bus_route_id", ""),
                    "source": source,
                    "target": target,
                    "distance": distance,
                    "travel_minutes": int(row.get("travel_minutes", 0) or 0),
                    "capacity": int(row.get("capacity", 0) or 0),
                    "frequency_minutes": int(row.get("frequency_minutes", 0) or 0),
                    "status": row.get("status", "Active") or "Active",
                }
            )
        return routes


def _save_routes(routes: list[dict]) -> None:
    BUS_ROUTES_PATH.parent.mkdir(parents=True, exist_ok=True)
    with BUS_ROUTES_PATH.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=FIELDNAMES)
        writer.writeheader()
        writer.writerows(routes)


def _next_id(routes: list[dict]) -> str:
    numbers = []
    for route in routes:
        route_id = route.get("bus_route_id", "")
        if route_id.startswith("B") and route_id[1:].isdigit():
            numbers.append(int(route_id[1:]))
    return f"B{(max(numbers) + 1) if numbers else 1}"


@router.get("")
def list_bus_routes() -> dict:
    return {"items": _load_routes()}


@router.post("")
def create_bus_route(payload: BusRouteCreateRequest) -> dict:
    routes = _load_routes()
    route = {
        "bus_route_id": _next_id(routes),
        "source": payload.source,
        "target": payload.target,
        "distance": payload.distance,
        "travel_minutes": payload.travel_minutes,
        "capacity": 50,
        "frequency_minutes": payload.frequency_minutes,
        "status": payload.status,
    }
    routes.append(route)
    _save_routes(routes)
    return route


@router.put("/{route_id}")
def update_bus_route(route_id: str, payload: BusRouteUpdateRequest) -> dict:
    routes = _load_routes()
    for route in routes:
        if route["bus_route_id"] == route_id:
            updates = payload.model_dump(exclude_none=True)
            route.update(updates)
            _save_routes(routes)
            return route
    raise HTTPException(status_code=404, detail="Bus route not found")


@router.delete("/{route_id}")
def delete_bus_route(route_id: str) -> dict:
    routes = _load_routes()
    filtered = [route for route in routes if route["bus_route_id"] != route_id]
    if len(filtered) == len(routes):
        raise HTTPException(status_code=404, detail="Bus route not found")
    _save_routes(filtered)
    return {"deleted": route_id}
