from data.network import BUS_EDGES, ROUTES


def recommend_actions(source: str, destination: str, delay_minutes: float, crowd_level: str) -> dict:
    alternate_train = None
    for route_id, stations in ROUTES.items():
        if source in stations and destination in stations:
            alternate_train = {
                "route_id": route_id,
                "message": f"Stay on rail corridor {route_id} with monitored transfer control.",
            }
            break

    alternate_buses = [
        {"source": src, "target": dst, "mode": "bus"}
        for src, dst in BUS_EDGES
        if source in {src, dst} or destination in {src, dst}
    ]

    return {
        "alternate_train": alternate_train
        or {"route_id": "bus-transfer", "message": "No direct train fallback found; activate multi-modal transfer."},
        "bus_suggestions": alternate_buses[:3],
        "passenger_reallocation": "Prioritize elderly and long-distance passengers for early boarding lanes.",
        "resource_allocation": "Deploy extra staff" if crowd_level == "high" or delay_minutes > 18 else "Standard staffing",
        "missed_connection_alert": delay_minutes > 15,
        "safety_alert": crowd_level == "high" and delay_minutes > 12,
    }
