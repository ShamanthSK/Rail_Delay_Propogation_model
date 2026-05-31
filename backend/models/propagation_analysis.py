from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import GroupKFold, GroupShuffleSplit, train_test_split
from xgboost import XGBRegressor


DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "generated" / "train_delays.csv"

FEATURE_COLUMNS = [
    "previous_delay",
    "current_delay",
    "station_order",
    "time_of_day",
    "congestion_factor",
    "weather_score",
    "predicted_passengers",
    "crowd_index",
    "crowd_level_score",
    "anomaly_score",
    "is_anomaly",
    "station_type_score",
    "scheduled_hour",
    "peak_hour",
    "delay_delta",
    "delay_ratio",
    "prev_delay_x_congestion",
    "current_delay_x_congestion",
    "congestion_weather_pressure",
    "track_repair_flag",
    "operational_hold_flag",
]


@dataclass
class PropagationModelBundle:
    model: Any
    dataset: pd.DataFrame
    metrics: dict[str, Any]
    feature_importance: list[dict[str, float]]
    model_comparison: list[dict[str, float | str]]
    cross_validation: dict[str, float | list[dict[str, float]]]


def load_delay_data(path: Path = DATA_PATH) -> pd.DataFrame:
    frame = pd.read_csv(path)
    frame["timestamp"] = pd.to_datetime(frame["timestamp"])
    return frame.sort_values(["route_id", "trip_id", "station_order"]).reset_index(drop=True)


def load_connected_data() -> pd.DataFrame:
    data_dir = DATA_PATH.parent
    delays = load_delay_data()
    schedule = pd.read_csv(data_dir / "train_schedule.csv")
    passengers = pd.read_csv(data_dir / "passenger_demand.csv")
    crowd = pd.read_csv(data_dir / "crowd_levels.csv")
    anomalies = pd.read_csv(data_dir / "anomalies.csv")
    network = pd.read_csv(data_dir / "station_network.csv")

    for frame in [schedule, passengers, crowd, anomalies]:
        if "timestamp" in frame.columns:
            frame["timestamp"] = pd.to_datetime(frame["timestamp"])
    schedule["scheduled_arrival"] = pd.to_datetime(schedule["scheduled_arrival"])
    schedule["schedule_trip_number"] = schedule["trip_id"].str.extract(r"T(\d+)").astype(int)
    delays["schedule_trip_number"] = delays["trip_id"].str.extract(r"T(\d+)").astype(int)

    data = delays.merge(
        schedule[["route_id", "schedule_trip_number", "station", "scheduled_arrival"]],
        on=["route_id", "schedule_trip_number", "station"],
        how="left",
    )
    data = data.merge(
        passengers[["route_id", "station", "timestamp", "predicted_passengers"]],
        on=["route_id", "station", "timestamp"],
        how="left",
    )
    data = data.merge(
        crowd[["route_id", "station", "timestamp", "crowd_level", "crowd_index"]],
        on=["route_id", "station", "timestamp"],
        how="left",
    )
    data = data.merge(
        anomalies[["route_id", "station", "timestamp", "anomaly_score", "is_anomaly"]],
        on=["route_id", "station", "timestamp"],
        how="left",
    )
    data = data.merge(network[["district", "station_type"]], left_on="station", right_on="district", how="left")
    data = data.drop(columns=["district", "schedule_trip_number"], errors="ignore")
    return data.sort_values(["route_id", "trip_id", "station_order"]).reset_index(drop=True)


def build_propagation_dataset(frame: pd.DataFrame | None = None) -> pd.DataFrame:
    data = load_connected_data() if frame is None else frame.copy()
    data["next_delay"] = data.groupby(["route_id", "trip_id"])["current_delay"].shift(-1)
    data["next_station"] = data.groupby(["route_id", "trip_id"])["station"].shift(-1)
    data = data.dropna(subset=["next_delay"]).copy()

    data["scheduled_hour"] = pd.to_datetime(data["scheduled_arrival"], errors="coerce").dt.hour.fillna(data["time_of_day"])
    data["crowd_level_score"] = data["crowd_level"].map({"low": 0, "medium": 1, "high": 2}).fillna(1)
    data["station_type_score"] = data["station_type"].map({"connector": 0, "major": 1}).fillna(0)
    for column in ["predicted_passengers", "crowd_index", "anomaly_score", "is_anomaly"]:
        data[column] = data[column].fillna(data[column].median())
    data["peak_hour"] = data["time_of_day"].isin([7, 8, 9, 17, 18, 19]).astype(int)
    data["delay_delta"] = data["current_delay"] - data["previous_delay"]
    data["delay_ratio"] = data["current_delay"] / (data["previous_delay"] + 1)
    data["prev_delay_x_congestion"] = data["previous_delay"] * data["congestion_factor"]
    data["current_delay_x_congestion"] = data["current_delay"] * data["congestion_factor"]
    data["congestion_weather_pressure"] = data["congestion_factor"] * (data["weather_score"] / 100)
    if "delay_reason" not in data.columns:
        data["delay_reason"] = "normal"
    data["track_repair_flag"] = (data["delay_reason"] == "track_repair").astype(int)
    data["operational_hold_flag"] = data["delay_reason"].isin(["track_repair", "signal_congestion", "platform_hold"]).astype(int)
    return data


def _score_predictions(y_true: pd.Series, predictions: Any) -> dict[str, float]:
    return {
        "mae": round(float(mean_absolute_error(y_true, predictions)), 3),
        "rmse": round(float(root_mean_squared_error(y_true, predictions)), 3),
        "r2_score": round(float(r2_score(y_true, predictions)), 3),
    }


def _candidate_models(random_state: int) -> dict[str, Any]:
    return {
        "XGBoost tuned": XGBRegressor(
            objective="reg:squarederror",
            n_estimators=180,
            max_depth=3,
            learning_rate=0.055,
            subsample=0.9,
            colsample_bytree=0.9,
            reg_lambda=1.8,
            random_state=random_state,
        ),
        "XGBoost compact": XGBRegressor(
            objective="reg:squarederror",
            n_estimators=110,
            max_depth=2,
            learning_rate=0.08,
            subsample=0.92,
            colsample_bytree=0.9,
            reg_lambda=2.2,
            random_state=random_state,
        ),
        "Gradient Boosting": GradientBoostingRegressor(random_state=random_state, n_estimators=140, max_depth=3),
        "Random Forest": RandomForestRegressor(
            random_state=random_state,
            n_estimators=120,
            max_depth=9,
            min_samples_leaf=3,
            n_jobs=-1,
        ),
    }


def _group_split(dataset: pd.DataFrame, random_state: int) -> tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series]:
    x = dataset[FEATURE_COLUMNS]
    y = dataset["next_delay"]
    groups = dataset["trip_id"]
    if groups.nunique() >= 8:
        splitter = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=random_state)
        train_idx, test_idx = next(splitter.split(x, y, groups=groups))
        return x.iloc[train_idx], x.iloc[test_idx], y.iloc[train_idx], y.iloc[test_idx]
    return train_test_split(x, y, test_size=0.2, random_state=random_state)


def _run_model_comparison(
    dataset: pd.DataFrame,
    x_train: pd.DataFrame,
    x_test: pd.DataFrame,
    y_train: pd.Series,
    y_test: pd.Series,
    random_state: int,
) -> tuple[Any, str, list[dict[str, float | str]]]:
    comparison = []
    best_name = ""
    best_model = None
    best_score = float("-inf")
    for name, model in _candidate_models(random_state).items():
        model.fit(x_train, y_train)
        scores = _score_predictions(y_test, model.predict(x_test))
        row = {"model": name, **scores}
        comparison.append(row)
        if scores["r2_score"] > best_score:
            best_score = scores["r2_score"]
            best_name = name
            best_model = model
    comparison.sort(key=lambda row: float(row["r2_score"]), reverse=True)
    return best_model, best_name, comparison


def _run_group_cross_validation(dataset: pd.DataFrame, random_state: int) -> dict[str, float | list[dict[str, float]]]:
    x = dataset[FEATURE_COLUMNS]
    y = dataset["next_delay"]
    groups = dataset["trip_id"]
    n_splits = min(5, groups.nunique())
    if n_splits < 2:
        return {"folds": [], "mean_mae": 0.0, "mean_rmse": 0.0, "mean_r2_score": 0.0}

    folds = []
    for fold, (train_idx, test_idx) in enumerate(GroupKFold(n_splits=n_splits).split(x, y, groups=groups), start=1):
        model = _candidate_models(random_state)["XGBoost compact"]
        model.fit(x.iloc[train_idx], y.iloc[train_idx])
        scores = _score_predictions(y.iloc[test_idx], model.predict(x.iloc[test_idx]))
        folds.append({"fold": fold, **scores})

    return {
        "folds": folds,
        "mean_mae": round(float(sum(fold["mae"] for fold in folds) / len(folds)), 3),
        "mean_rmse": round(float(sum(fold["rmse"] for fold in folds) / len(folds)), 3),
        "mean_r2_score": round(float(sum(fold["r2_score"] for fold in folds) / len(folds)), 3),
    }


@lru_cache(maxsize=2)
def train_propagation_model(random_state: int = 42) -> PropagationModelBundle:
    dataset = build_propagation_dataset()
    x_train, x_test, y_train, y_test = _group_split(dataset, random_state)
    model, model_name, model_comparison = _run_model_comparison(dataset, x_train, x_test, y_train, y_test, random_state)
    predictions = model.predict(x_test)

    metrics = _score_predictions(y_test, predictions) | {
        "selected_model": model_name,
        "training_rows": int(len(x_train)),
        "testing_rows": int(len(x_test)),
    }

    importance = sorted(
        [
            {"feature": feature, "importance": round(float(score), 4)}
            for feature, score in zip(FEATURE_COLUMNS, model.feature_importances_, strict=True)
        ],
        key=lambda row: row["importance"],
        reverse=True,
    )

    return PropagationModelBundle(
        model=model,
        dataset=dataset,
        metrics=metrics,
        feature_importance=importance,
        model_comparison=model_comparison,
        cross_validation=_run_group_cross_validation(dataset, random_state),
    )


def run_scenario_tests(bundle: PropagationModelBundle) -> list[dict[str, Any]]:
    base = bundle.dataset[FEATURE_COLUMNS].median(numeric_only=True).to_dict()
    scenarios = [
        ("low_delay_absorption", 3, 4, 0.25, 20, "Small delay should mostly remain controlled or recover."),
        ("medium_delay_propagation", 12, 14, 0.55, 55, "Moderate delay should carry forward to the next station."),
        ("high_delay_amplification", 30, 32, 0.95, 95, "Large delay under congestion and track repair should amplify downstream."),
    ]

    results = []
    for name, previous_delay, current_delay, congestion, weather_score, expectation in scenarios:
        row = base.copy()
        row.update(
            {
                "previous_delay": previous_delay,
                "current_delay": current_delay,
                "congestion_factor": congestion,
                "weather_score": weather_score,
                "peak_hour": 1,
                "delay_delta": current_delay - previous_delay,
                "delay_ratio": current_delay / (previous_delay + 1),
                "prev_delay_x_congestion": previous_delay * congestion,
                "current_delay_x_congestion": current_delay * congestion,
                "congestion_weather_pressure": congestion * (weather_score / 100),
                "track_repair_flag": 1 if name == "high_delay_amplification" else 0,
                "operational_hold_flag": 1 if name != "low_delay_absorption" else 0,
            }
        )
        prediction = float(bundle.model.predict(pd.DataFrame([row], columns=FEATURE_COLUMNS))[0])
        results.append(
            {
                "scenario": name,
                "previous_delay": previous_delay,
                "current_delay": current_delay,
                "congestion_factor": congestion,
                "weather_score": weather_score,
                "predicted_next_delay": round(max(prediction, 0), 2),
                "propagation_delta": round(max(prediction, 0) - current_delay, 2),
                "interpretation": expectation,
            }
        )
    passed = results[0]["predicted_next_delay"] < results[1]["predicted_next_delay"] < results[2]["predicted_next_delay"]
    return [{**row, "validation_passed": passed} for row in results]


def run_rolling_forecast(
    bundle: PropagationModelBundle,
    initial_delay: float = 20,
    route_stations: list[str] | None = None,
) -> list[dict[str, Any]]:
    stations = route_stations or ["Bengaluru", "Tumakuru", "Chitradurga", "Davanagere", "Hubballi", "Belagavi"]
    base = bundle.dataset[FEATURE_COLUMNS].median(numeric_only=True).to_dict()
    forecast = []
    previous_delay = max(initial_delay - 2, 0)
    current_delay = initial_delay

    for index, station in enumerate(stations[:-1], start=1):
        row = base.copy()
        congestion = min(0.92, 0.48 + index * 0.07)
        row.update(
            {
                "previous_delay": previous_delay,
                "current_delay": current_delay,
                "station_order": index,
                "time_of_day": 8 + index,
                "congestion_factor": congestion,
                "peak_hour": 1 if 8 + index in [8, 9, 17, 18, 19] else 0,
                "delay_delta": current_delay - previous_delay,
                "delay_ratio": current_delay / (previous_delay + 1),
                "prev_delay_x_congestion": previous_delay * congestion,
                "current_delay_x_congestion": current_delay * congestion,
                "congestion_weather_pressure": congestion * (row["weather_score"] / 100),
                "track_repair_flag": 1 if index == 2 else 0,
                "operational_hold_flag": 1 if index in {2, 3} else 0,
            }
        )
        next_delay = round(max(float(bundle.model.predict(pd.DataFrame([row], columns=FEATURE_COLUMNS))[0]), 0), 2)
        forecast.append(
            {
                "from_station": station,
                "to_station": stations[index],
                "input_delay": round(current_delay, 2),
                "predicted_next_delay": next_delay,
                "trend": "recovery" if next_delay < current_delay else "amplification",
            }
        )
        previous_delay, current_delay = current_delay, next_delay
    return forecast


def build_practical_insights(bundle: PropagationModelBundle) -> dict[str, Any]:
    data = bundle.dataset.copy()
    data["recovered"] = data["next_delay"] < data["current_delay"]
    data["amplified"] = data["next_delay"] > data["current_delay"]
    data["delay_change"] = data["next_delay"] - data["current_delay"]
    peak = data[data["peak_hour"] == 1]
    off_peak = data[data["peak_hour"] == 0]
    high_congestion = data[data["congestion_factor"] >= 0.75]
    low_congestion = data[data["congestion_factor"] < 0.45]
    severe_rows = data.sort_values("next_delay", ascending=False).head(5)
    recovery_rows = data[data["recovered"]].sort_values("delay_change").head(5)

    total_importance = sum(item["importance"] for item in bundle.feature_importance) or 1
    ranked_features = [
        {
            **item,
            "impact_percent": round(float(item["importance"] / total_importance * 100), 2),
        }
        for item in bundle.feature_importance
    ]
    top_features = ranked_features[:5]
    top_feature_text = ", ".join(item["feature"] for item in top_features)
    return {
        "top_delay_drivers": top_features,
        "driver_interpretation": [
            f"{item['feature']} contributes approximately {item['impact_percent']}% of the learned split importance."
            for item in top_features[:3]
        ],
        "peak_hour_average_next_delay": round(float(peak["next_delay"].mean()), 2),
        "off_peak_average_next_delay": round(float(off_peak["next_delay"].mean()), 2),
        "high_congestion_average_next_delay": round(float(high_congestion["next_delay"].mean()), 2),
        "low_congestion_average_next_delay": round(float(low_congestion["next_delay"].mean()), 2),
        "recovery_rate_percent": round(float(data["recovered"].mean() * 100), 2),
        "amplification_rate_percent": round(float(data["amplified"].mean() * 100), 2),
        "most_severe_conditions": severe_rows[
            ["route_id", "station", "next_station", "current_delay", "next_delay", "congestion_factor", "weather_score", "delay_reason"]
        ].to_dict(orient="records"),
        "strongest_recovery_points": recovery_rows[
            ["route_id", "station", "next_station", "current_delay", "next_delay", "delay_change", "congestion_factor"]
        ].to_dict(orient="records"),
        "decision_intelligence": [
            "Trigger early warning when previous delay and congestion are both high.",
            "Use schedule padding and platform control when the model predicts amplification.",
            "Activate bus or alternate train support when downstream delay crosses the operational threshold.",
            "Prioritize recovery windows during off-peak or low-congestion segments.",
        ],
        "target_creation": "next_delay is created by shifting current_delay within each route/trip sequence.",
        "leakage_guard": "Train/test evaluation uses grouped trip splits so stations from the same trip do not leak into both train and test sets.",
        "viva_summary": (
            "The propagation model predicts next-station delay from current and historical context. "
            f"The strongest learned drivers are {top_feature_text}, which supports proactive delay mitigation."
        ),
    }


def build_data_quality_report(dataset: pd.DataFrame) -> dict[str, Any]:
    missing_features = {
        column: int(dataset[column].isna().sum())
        for column in FEATURE_COLUMNS + ["next_delay"]
        if column in dataset.columns and int(dataset[column].isna().sum()) > 0
    }
    return {
        "rows": int(len(dataset)),
        "routes": int(dataset["route_id"].nunique()),
        "trips": int(dataset["trip_id"].nunique()),
        "stations": int(dataset["station"].nunique()),
        "missing_feature_values": missing_features,
        "delay_range_minutes": {
            "min": round(float(dataset["current_delay"].min()), 2),
            "max": round(float(dataset["current_delay"].max()), 2),
            "mean": round(float(dataset["current_delay"].mean()), 2),
        },
        "target_range_minutes": {
            "min": round(float(dataset["next_delay"].min()), 2),
            "max": round(float(dataset["next_delay"].max()), 2),
            "mean": round(float(dataset["next_delay"].mean()), 2),
        },
    }


def build_propagation_report() -> dict[str, Any]:
    bundle = train_propagation_model()
    return {
        "model": "XGBoost Regressor",
        "target": "next station delay",
        "features": FEATURE_COLUMNS,
        "data_quality": build_data_quality_report(bundle.dataset),
        "metrics": bundle.metrics,
        "cross_validation": bundle.cross_validation,
        "model_comparison": bundle.model_comparison,
        "feature_importance": bundle.feature_importance,
        "scenario_validation": run_scenario_tests(bundle),
        "rolling_forecast": run_rolling_forecast(bundle),
        "practical_insights": build_practical_insights(bundle),
    }
