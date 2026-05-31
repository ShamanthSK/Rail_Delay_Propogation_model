def explain_prediction(previous_delay: float, station_order: int, time_of_day: int, congestion_factor: float, weather_score: float) -> dict:
    time_effect = 3.5 if time_of_day in {8, 9, 10, 17, 18, 19} else 1.2
    contributions = {
        "previous_delay": round(previous_delay * 0.52, 2),
        "station_order": round(station_order * 1.6, 2),
        "congestion_factor": round(congestion_factor * 14, 2),
        "weather_score": round((weather_score / 100) * 8, 2),
        "time_of_day": time_effect,
    }
    top_feature = max(contributions, key=contributions.get)
    total = sum(contributions.values()) or 1
    return {
        "method": "feature-contribution heuristic",
        "feature_contributions": contributions,
        "feature_percentages": {feature: round((value / total) * 100, 2) for feature, value in contributions.items()},
        "top_feature": top_feature,
        "summary": f"The strongest contributor to the current delay estimate is {top_feature}.",
        "note": "This endpoint gives fast operational explanations. The ML propagation endpoint exposes model feature importance from the trained XGBoost pipeline.",
    }
