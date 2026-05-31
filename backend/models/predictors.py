from dataclasses import dataclass


@dataclass
class PredictionResult:
    predicted_delay: float
    passenger_count: int
    crowd_level: str
    resource_demand: str
    confidence: float
    delay_range: tuple[float, float]


def predict_transport_state(
    previous_delay: float,
    station_order: int,
    time_of_day: int,
    congestion_factor: float,
    weather_score: float,
) -> PredictionResult:
    rush_multiplier = 1.25 if time_of_day in {8, 9, 10, 17, 18, 19} else 0.95
    predicted_delay = round(
        previous_delay * 0.52
        + station_order * 1.6
        + congestion_factor * 14
        + (weather_score / 100) * 8 * rush_multiplier,
        2,
    )
    passenger_count = int(70 + station_order * 18 + congestion_factor * 120 + rush_multiplier * 35)
    crowd_level = "high" if passenger_count >= 185 else "medium" if passenger_count >= 130 else "low"
    resource_demand = "high" if predicted_delay > 18 or crowd_level == "high" else "normal"
    confidence = round(max(0.61, min(0.96, 0.92 - congestion_factor * 0.12 + station_order * 0.004)), 2)
    margin = round(max(3.0, predicted_delay * 0.18), 2)
    return PredictionResult(
        predicted_delay=predicted_delay,
        passenger_count=passenger_count,
        crowd_level=crowd_level,
        resource_demand=resource_demand,
        confidence=confidence,
        delay_range=(max(0, round(predicted_delay - margin, 2)), round(predicted_delay + margin, 2)),
    )


def detect_anomaly(predicted_delay: float, congestion_factor: float, weather_score: float) -> dict:
    score = round(min(0.99, predicted_delay / 35 + congestion_factor * 0.35 + weather_score / 250), 2)
    return {
        "anomaly_score": score,
        "is_anomaly": score >= 0.85,
    }
