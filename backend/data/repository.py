from functools import lru_cache
from pathlib import Path

import pandas as pd


BASE_DIR = Path(__file__).resolve().parent
GEN_DIR = BASE_DIR / "generated"


def _load_csv(filename: str) -> pd.DataFrame:
    path = GEN_DIR / filename
    if not path.exists():
        raise FileNotFoundError(
            f"Missing dataset: {path}. Run `python data\\generate_datasets.py` from the backend directory first."
        )
    return pd.read_csv(path)


@lru_cache(maxsize=1)
def load_datasets() -> dict[str, pd.DataFrame]:
    return {
        "delays": _load_csv("train_delays.csv"),
        "schedule": _load_csv("train_schedule.csv"),
        "network": _load_csv("station_network.csv"),
        "bus": _load_csv("bus_routes.csv"),
        "weather": _load_csv("weather.csv"),
        "passengers": _load_csv("passenger_demand.csv"),
        "crowd": _load_csv("crowd_levels.csv"),
        "anomalies": _load_csv("anomalies.csv"),
    }
