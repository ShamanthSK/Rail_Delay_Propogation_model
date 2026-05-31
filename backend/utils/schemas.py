from typing import Literal

from pydantic import BaseModel, Field


class DelayPredictionRequest(BaseModel):
    station: str
    previous_delay: float = Field(ge=0)
    station_order: int = Field(ge=1)
    time_of_day: int = Field(ge=0, le=23)
    congestion_factor: float = Field(ge=0, le=1)
    weather_score: float = Field(default=35, ge=0, le=100)


class SimulationRequest(BaseModel):
    source_station: str
    delay_minutes: float = Field(ge=0)
    route_id: str = "R1"


class RecommendationRequest(BaseModel):
    source: str
    destination: str
    delay_minutes: float = Field(ge=0)
    crowd_level: Literal["low", "medium", "high"]


class ExplainRequest(BaseModel):
    station: str
    previous_delay: float = Field(ge=0)
    station_order: int = Field(ge=1)
    time_of_day: int = Field(ge=0, le=23)
    congestion_factor: float = Field(ge=0, le=1)
    weather_score: float = Field(default=35, ge=0, le=100)


class ChatRequest(BaseModel):
    message: str
    language: Literal["english", "kannada", "hindi"] = "english"


class AlertRequest(BaseModel):
    station: str
    delay_minutes: float = Field(ge=0)
    crowd_level: Literal["low", "medium", "high"]
    anomaly_score: float = Field(ge=0, le=1)


class ReportRequest(BaseModel):
    route_id: str
    source_station: str
    delay_minutes: float = Field(ge=0)


class TrackTrainRequest(BaseModel):
    pnr_or_train: str


class BusRouteCreateRequest(BaseModel):
    source: str
    target: str
    distance: float = Field(ge=0)
    travel_minutes: int = Field(ge=1)
    frequency_minutes: int = Field(ge=1)
    status: Literal["Active", "Inactive"]


class BusRouteUpdateRequest(BaseModel):
    source: str | None = None
    target: str | None = None
    distance: float | None = Field(default=None, ge=0)
    travel_minutes: int | None = Field(default=None, ge=1)
    frequency_minutes: int | None = Field(default=None, ge=1)
    status: Literal["Active", "Inactive"] | None = None
