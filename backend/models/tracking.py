from datetime import datetime, timedelta

ROUTE_LIBRARY = {
    "R1": [
        {"name": "Bengaluru", "distance": 0},
        {"name": "Tumakuru", "distance": 70},
        {"name": "Chitradurga", "distance": 200},
        {"name": "Davanagere", "distance": 265},
        {"name": "Hubballi", "distance": 410},
        {"name": "Belagavi", "distance": 510},
    ],
    "R2": [
        {"name": "Bengaluru", "distance": 0},
        {"name": "Mandya", "distance": 98},
        {"name": "Mysuru", "distance": 143},
    ],
    "R3": [
        {"name": "Bengaluru", "distance": 0},
        {"name": "Hassan", "distance": 187},
        {"name": "Mangaluru", "distance": 352},
    ],
    "R4": [
        {"name": "Kalaburagi", "distance": 0},
        {"name": "Ballari", "distance": 210},
        {"name": "Hubballi", "distance": 380},
    ],
    "R5": [
        {"name": "Davanagere", "distance": 0},
        {"name": "Shivamogga", "distance": 55},
    ],
}

REASONS = [
    ("track repair", "Track repair work is underway near the active section, so the train has been held before proceeding safely."),
    ("signal check", "Signal verification is in progress, so operations control has temporarily held the train."),
    ("congestion", "High corridor congestion reduced headway and forced a short operational hold."),
    ("late arrival", "The train arrived late from the previous section and has not yet recovered schedule padding."),
]


def _format_clock(value: datetime) -> str:
    return value.strftime("%I:%M %p").lstrip("0")


def _score(value: str) -> int:
    return sum((index + 1) * ord(char) for index, char in enumerate(value))


def track_train_details(pnr_or_train: str) -> dict:
    normalized = pnr_or_train.strip().upper()
    looks_like_pnr = normalized.startswith("RP")
    looks_like_train = normalized.startswith("R") and not looks_like_pnr
    route_id = normalized.split("-")[0] if looks_like_train and normalized.split("-")[0] in ROUTE_LIBRARY else "R1"
    route = ROUTE_LIBRARY.get(route_id, ROUTE_LIBRARY["R1"])
    seed = _score(normalized or "R1")
    active_index = min(len(route) - 2, 1 + (seed % max(1, len(route) - 2))) if len(route) > 2 else min(1, len(route) - 1)
    current_station = route[active_index]
    previous_station = route[max(0, active_index - 1)]
    base_delay = 8 + (seed % 19)
    reason_key, reason_description = REASONS[seed % len(REASONS)]
    actual = datetime.now()
    scheduled = actual - timedelta(minutes=base_delay)
    expected_clearance = actual + timedelta(minutes=base_delay + 5)

    return {
        "query": normalized,
        "train_number": normalized if looks_like_train else "R1-204",
        "pnr": normalized if looks_like_pnr else "RP782451",
        "route_id": route_id,
        "current_station": current_station["name"],
        "scheduled_time": _format_clock(scheduled),
        "actual_time": _format_clock(actual),
        "delay_minutes": base_delay,
        "current_status": f"Train delayed by {base_delay} minutes",
        "tracking_summary": f"Tracking system detected late arrival against the scheduled {current_station['name']} stop.",
        "delay_reason": reason_key,
        "delay_description": reason_description,
        "maintenance_zone": f"{current_station['name']} outer section",
        "stopped_at": current_station["name"],
        "stopped_between": f"{previous_station['name']} -> {current_station['name']} corridor",
        "expected_clearance": _format_clock(expected_clearance),
        "stop_coordinates": {"longitude": 77.1010, "latitude": 13.3409},
    }
