from fastapi import APIRouter
from datetime import datetime

from chatbot.assistant import build_chat_response
from data.network import BUS_EDGES, DISTRICT_COORDS, DISTRICTS, ROUTES
from data.repository import load_datasets
from decision.engine import recommend_actions
from explain.shap_explainer import explain_prediction
from models.propagation_analysis import build_propagation_report
from models.predictors import detect_anomaly, predict_transport_state
from models.tracking import track_train_details
from notifications.service import generate_alerts
from reports.generator import build_report
from simulation.engine import simulate_delay_propagation
from utils.schemas import (
    AlertRequest,
    ChatRequest,
    DelayPredictionRequest,
    ExplainRequest,
    RecommendationRequest,
    ReportRequest,
    SimulationRequest,
    TrackTrainRequest,
)


router = APIRouter()


@router.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "RailPulse Intelligence"}


@router.get("/network")
def network() -> dict:
    return {
        "districts": DISTRICTS,
        "coordinates": DISTRICT_COORDS,
        "routes": ROUTES,
        "bus_edges": BUS_EDGES,
    }


@router.get("/dashboard")
def dashboard() -> dict:
    datasets = load_datasets()
    latest_delay = datasets["delays"].tail(20)
    latest_crowd = datasets["crowd"].tail(20)
    latest_anomalies = datasets["anomalies"].sort_values("anomaly_score", ascending=False).head(5)

    return {
        "kpis": {
            "average_delay_minutes": round(float(datasets["delays"]["current_delay"].mean()), 2),
            "average_passengers": int(datasets["passengers"]["predicted_passengers"].mean()),
            "anomaly_count": int(datasets["anomalies"]["is_anomaly"].sum()),
            "simulated_delay_reduction_percent": 18,
            "passenger_time_saved_minutes": 1240,
            "resource_optimization_percent": 13,
        },
        "recent_delays": latest_delay.to_dict(orient="records"),
        "crowd_heatmap": latest_crowd.to_dict(orient="records"),
        "top_anomalies": latest_anomalies.to_dict(orient="records"),
    }


@router.get("/ml-propagation-insights")
def ml_propagation_insights() -> dict:
    return build_propagation_report()


@router.post("/predict-delay")
def predict_delay(payload: DelayPredictionRequest) -> dict:
    prediction = predict_transport_state(
        previous_delay=payload.previous_delay,
        station_order=payload.station_order,
        time_of_day=payload.time_of_day,
        congestion_factor=payload.congestion_factor,
        weather_score=payload.weather_score,
    )
    anomaly = detect_anomaly(prediction.predicted_delay, payload.congestion_factor, payload.weather_score)
    return {
        "station": payload.station,
        **prediction.__dict__,
        **anomaly,
    }


@router.post("/simulate")
def simulate(payload: SimulationRequest) -> dict:
    return simulate_delay_propagation(payload.route_id, payload.source_station, payload.delay_minutes)


@router.post("/recommend")
def recommend(payload: RecommendationRequest) -> dict:
    return recommend_actions(payload.source, payload.destination, payload.delay_minutes, payload.crowd_level)


@router.post("/alerts")
def alerts(payload: AlertRequest) -> dict:
    return generate_alerts(payload.station, payload.delay_minutes, payload.crowd_level, payload.anomaly_score)


@router.post("/explain")
def explain(payload: ExplainRequest) -> dict:
    return explain_prediction(
        previous_delay=payload.previous_delay,
        station_order=payload.station_order,
        time_of_day=payload.time_of_day,
        congestion_factor=payload.congestion_factor,
        weather_score=payload.weather_score,
    )


@router.post("/chat")
def chat(payload: ChatRequest) -> dict:
    return build_chat_response(payload.message, payload.language)


@router.post("/report")
def report(payload: ReportRequest) -> dict:
    current_hour = datetime.now().hour
    prediction = predict_transport_state(
        previous_delay=payload.delay_minutes,
        station_order=1,
        time_of_day=current_hour,
        congestion_factor=0.6,
        weather_score=40,
    ).__dict__
    simulation = simulate_delay_propagation(payload.route_id, payload.source_station, payload.delay_minutes)
    decision = recommend_actions(payload.source_station, "Hubballi", payload.delay_minutes, "medium")
    return build_report(payload.route_id, payload.source_station, payload.delay_minutes, prediction, simulation, decision)


@router.post("/track-train")
def track_train(payload: TrackTrainRequest) -> dict:
    tracking = track_train_details(payload.pnr_or_train)
    current_hour = datetime.now().hour
    route_stations = ROUTES.get(tracking["route_id"], [])
    destination = route_stations[-1] if route_stations else "Hubballi"
    current_station = tracking["current_station"]
    prediction = predict_transport_state(
        previous_delay=tracking["delay_minutes"],
        station_order=2,
        time_of_day=current_hour,
        congestion_factor=0.72,
        weather_score=41,
    ).__dict__
    simulation = simulate_delay_propagation(tracking["route_id"], tracking["current_station"], tracking["delay_minutes"])
    explanation = explain_prediction(
        previous_delay=tracking["delay_minutes"],
        station_order=2,
        time_of_day=current_hour,
        congestion_factor=0.72,
        weather_score=41,
    )
    decision = recommend_actions(current_station, destination, tracking["delay_minutes"], prediction["crowd_level"])
    return {
        "tracking": tracking,
        "prediction": prediction,
        "propagation": simulation,
        "explanation": explanation,
        "decision": decision,
    }
