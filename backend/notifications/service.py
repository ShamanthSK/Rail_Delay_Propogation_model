def generate_alerts(station: str, delay_minutes: float, crowd_level: str, anomaly_score: float) -> dict:
    alerts = []
    if delay_minutes >= 10:
        alerts.append(f"Delay alert: {station} is running {delay_minutes} minutes behind schedule.")
    if crowd_level == "high":
        alerts.append(f"Crowd alert: High passenger density detected at {station}.")
    if anomaly_score >= 0.85:
        alerts.append(f"Safety alert: Investigate unusual operating conditions at {station}.")

    if not alerts:
        alerts.append(f"Normal operations at {station}.")

    return {
        "station": station,
        "alerts": alerts,
        "delivery_channels": ["app", "sms-simulation", "dashboard"],
    }
