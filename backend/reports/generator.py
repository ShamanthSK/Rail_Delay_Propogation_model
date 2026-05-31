from datetime import datetime


def build_report(route_id: str, source_station: str, delay_minutes: float, prediction: dict, simulation: dict, decision: dict) -> dict:
    summary = [
        f"Route {route_id} recorded an input delay of {delay_minutes} minutes at {source_station}.",
        f"Predicted downstream delay is {prediction['predicted_delay']} minutes with {prediction['confidence'] * 100:.0f}% confidence.",
        f"Simulation estimated {simulation['network_impact_minutes']} total impacted minutes across the route.",
        f"Recommended action: {decision['resource_allocation']}.",
    ]
    return {
        "generated_at": datetime.utcnow().isoformat() + "Z",
        "title": f"RailPulse operational report for {route_id}",
        "summary": summary,
        "export_formats": ["pdf", "text"],
    }
