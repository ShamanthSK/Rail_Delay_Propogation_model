from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routes import router
from routes.bus_routes import router as bus_routes_router


app = FastAPI(title="RailPulse Intelligence", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
app.include_router(bus_routes_router)
