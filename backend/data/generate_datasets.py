import csv
import random
from datetime import datetime, timedelta
from pathlib import Path

from network import BUS_EDGES, DISTRICT_COORDS, DISTRICTS, ROUTES


BASE_DIR = Path(__file__).resolve().parent
OUT_DIR = BASE_DIR / "generated"


def ensure_dir() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)


def write_csv(name: str, fieldnames: list[str], rows: list[dict]) -> None:
    with (OUT_DIR / name).open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def generate_station_network() -> None:
    rows = []
    for district in DISTRICTS:
        lat, lon = DISTRICT_COORDS[district]
        rows.append(
            {
                "district": district,
                "latitude": lat,
                "longitude": lon,
                "station_type": "major" if district in {"Bengaluru", "Hubballi", "Mysuru", "Mangaluru"} else "connector",
            }
        )
    write_csv("station_network.csv", ["district", "latitude", "longitude", "station_type"], rows)


def generate_bus_routes() -> None:
    rows = []
    for idx, (source, target) in enumerate(BUS_EDGES, start=1):
        rows.append(
            {
                "bus_route_id": f"B{idx}",
                "source": source,
                "target": target,
                "travel_minutes": random.randint(120, 360),
                "capacity": random.choice([40, 50, 60]),
                "frequency_minutes": random.choice([20, 30, 45]),
            }
        )
    write_csv(
        "bus_routes.csv",
        ["bus_route_id", "source", "target", "travel_minutes", "capacity", "frequency_minutes"],
        rows,
    )


def generate_schedule() -> None:
    rows = []
    base_time = datetime(2026, 4, 1, 6, 0)
    for route_id, stations in ROUTES.items():
        for trip in range(1, 31):
            start = base_time + timedelta(minutes=trip * 45)
            for order, station in enumerate(stations, start=1):
                rows.append(
                    {
                        "route_id": route_id,
                        "trip_id": f"{route_id}-T{trip:02d}",
                        "station": station,
                        "station_order": order,
                        "scheduled_arrival": (start + timedelta(minutes=(order - 1) * 55)).isoformat(),
                    }
                )
    write_csv(
        "train_schedule.csv",
        ["route_id", "trip_id", "station", "station_order", "scheduled_arrival"],
        rows,
    )


def generate_dynamic_data() -> None:
    delay_rows = []
    passenger_rows = []
    anomaly_rows = []
    weather_rows = []
    crowd_rows = []
    start = datetime(2026, 4, 1, 5, 0)

    for day in range(10):
        for route_id, stations in ROUTES.items():
            for trip in range(1, 18):
                trip_start = start + timedelta(days=day, minutes=trip * 60)
                carried_delay = random.randint(0, 18)
                weather_score = random.randint(0, 100)
                for order, station in enumerate(stations, start=1):
                    hour = (trip_start.hour + order) % 24
                    congestion = round(random.uniform(0.2, 0.95), 2)
                    peak_hour = hour in {7, 8, 9, 17, 18, 19}
                    delay_reason = random.choices(
                        ["normal", "track_repair", "signal_congestion", "weather_slowdown", "platform_hold"],
                        weights=[58, 12, 14, 8, 8],
                        k=1,
                    )[0]
                    reason_pressure = {
                        "normal": 0,
                        "track_repair": 11,
                        "signal_congestion": 7,
                        "weather_slowdown": 5,
                        "platform_hold": 4,
                    }[delay_reason]
                    operational_pressure = congestion * 9 + weather_score * 0.06 + (4 if peak_hour else 0) + reason_pressure
                    previous_delay = max(round(carried_delay, 2), 0)

                    if previous_delay <= 5 and operational_pressure < 9:
                        current_delay = previous_delay * random.uniform(0.35, 0.7) + random.uniform(0, 2)
                    elif previous_delay >= 18 and operational_pressure >= 15:
                        current_delay = previous_delay * random.uniform(1.05, 1.28) + random.uniform(2, 8)
                    else:
                        current_delay = previous_delay * random.uniform(0.72, 0.95) + operational_pressure * random.uniform(0.18, 0.42)
                    current_delay = round(min(max(current_delay, 0), 65), 2)
                    carried_delay = max(current_delay - random.uniform(0, 3), 0)
                    predicted_passengers = int(80 + order * 20 + congestion * 140 + random.randint(-15, 25))
                    crowd_level = "high" if predicted_passengers > 190 else "medium" if predicted_passengers > 130 else "low"
                    anomaly_score = round(random.uniform(0.01, 0.98), 2)
                    timestamp = (trip_start + timedelta(minutes=order * 55)).isoformat()

                    delay_rows.append(
                        {
                            "route_id": route_id,
                            "trip_id": f"{route_id}-D{day + 1:02d}-T{trip:02d}",
                            "timestamp": timestamp,
                            "station": station,
                            "station_order": order,
                            "previous_delay": previous_delay,
                            "current_delay": current_delay,
                            "time_of_day": hour,
                            "congestion_factor": congestion,
                            "weather_score": weather_score,
                            "delay_reason": delay_reason,
                        }
                    )
                    passenger_rows.append(
                        {
                            "route_id": route_id,
                            "station": station,
                            "timestamp": timestamp,
                            "predicted_passengers": predicted_passengers,
                            "resource_demand": "high" if predicted_passengers > 180 else "normal",
                        }
                    )
                    crowd_rows.append(
                        {
                            "route_id": route_id,
                            "station": station,
                            "timestamp": timestamp,
                            "crowd_level": crowd_level,
                            "crowd_index": round(min(predicted_passengers / 240, 1.0), 2),
                        }
                    )
                    anomaly_rows.append(
                        {
                            "route_id": route_id,
                            "station": station,
                            "timestamp": timestamp,
                            "anomaly_score": anomaly_score,
                            "is_anomaly": int(anomaly_score > 0.85 or current_delay > 25),
                        }
                    )
                    weather_rows.append(
                        {
                            "district": station,
                            "timestamp": timestamp,
                            "weather_score": weather_score,
                            "condition": "rain" if weather_score > 70 else "cloudy" if weather_score > 40 else "clear",
                        }
                    )
    write_csv(
        "train_delays.csv",
        [
            "route_id",
            "trip_id",
            "timestamp",
            "station",
            "station_order",
            "previous_delay",
            "current_delay",
            "time_of_day",
            "congestion_factor",
            "weather_score",
            "delay_reason",
        ],
        delay_rows,
    )
    write_csv(
        "passenger_demand.csv",
        ["route_id", "station", "timestamp", "predicted_passengers", "resource_demand"],
        passenger_rows,
    )
    write_csv(
        "crowd_levels.csv",
        ["route_id", "station", "timestamp", "crowd_level", "crowd_index"],
        crowd_rows,
    )
    write_csv(
        "anomalies.csv",
        ["route_id", "station", "timestamp", "anomaly_score", "is_anomaly"],
        anomaly_rows,
    )
    write_csv("weather.csv", ["district", "timestamp", "weather_score", "condition"], weather_rows)


def main() -> None:
    random.seed(42)
    ensure_dir()
    generate_station_network()
    generate_bus_routes()
    generate_schedule()
    generate_dynamic_data()
    print(f"Synthetic datasets generated at {OUT_DIR}")


if __name__ == "__main__":
    main()
