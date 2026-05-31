from data.network import ROUTES


def simulate_delay_propagation(route_id: str, source_station: str, delay_minutes: float) -> dict:
    stations = ROUTES.get(route_id, [])
    if source_station not in stations:
        stations = [source_station, *stations]

    source_index = stations.index(source_station)
    propagation = []

    for offset, station in enumerate(stations[source_index:], start=0):
        propagated = round(max(0, delay_minutes - offset * 2.5), 2)
        propagation.append(
            {
                "station": station,
                "propagated_delay": propagated,
                "impact_level": "high" if propagated >= 15 else "medium" if propagated >= 7 else "low",
            }
        )

    return {
        "route_id": route_id,
        "source_station": source_station,
        "input_delay": delay_minutes,
        "propagation": propagation,
        "network_impact_minutes": round(sum(item["propagated_delay"] for item in propagation), 2),
    }
