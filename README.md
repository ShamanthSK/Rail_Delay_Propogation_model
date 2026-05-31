# RailNova AI / RailPulse Intelligence

AI-powered railway delay prediction, propagation simulation, train tracking, bilingual passenger experience, and multi-modal decision support for Karnataka railway corridors.

## Project Summary

RailNova AI is a smart railway assistant that combines train tracking, XGBoost-based delay prediction, graph-based delay propagation, simulation, explainable insights, and decision recommendations. The system focuses on 15 Karnataka districts and supports both English and Kannada through a frontend language toggle.

The project is designed for:

- Final year project demo
- Viva explanation
- External evaluation
- Resume/GitHub portfolio
- ML + full-stack showcase

## Core Idea

Traditional train tracking systems only show the current status. RailNova AI goes further:

- Detects whether a train is delayed
- Predicts next-station delay using ML
- Simulates how delay propagates across the route
- Explains why the delay happened
- Suggests alternate rail/bus options
- Shows passenger-facing and admin-facing dashboards
- Supports English and Kannada UI

## One-Line Project Statement

The system combines rail delay prediction, train tracking, graph-based propagation simulation, and bilingual decision support to help railway authorities and passengers proactively manage cascading delays.

## Main Features

- Cinematic train intro screen with train sound
- Login flow for railway admin and passenger
- Bilingual English/Kannada toggle
- Passenger ticket booking simulation
- Dynamic PNR generation for each ticket
- Train status tracking using PNR/train number
- Delay reason explanation
- Karnataka route delay simulation
- Moving train/route visualization
- Admin dashboard for operations monitoring
- Bus route CRUD module for multi-modal support
- Delay trend analytics
- AI-style explanation panel
- XGBoost delay propagation notebook
- Scenario validation for low, medium, and high delay cases
- Rolling multi-step route forecast

## Technology Stack

### Frontend

- React 18
- Vite
- Tailwind CSS
- Framer Motion
- Recharts
- amCharts map/globe scripts loaded in the app
- Custom bilingual i18n layer

### Backend

- FastAPI
- Pydantic
- Pandas
- NumPy
- scikit-learn
- XGBoost
- Matplotlib
- Jupyter Notebook

### Data

- Synthetic Karnataka rail delay dataset
- Train schedule dataset
- Passenger demand dataset
- Crowd level dataset
- Anomaly dataset
- Weather score dataset
- Station network dataset
- Bus route dataset

## Karnataka Network

The project models 15 Karnataka districts:

- Bengaluru
- Mysuru
- Tumakuru
- Kolar
- Chikkaballapur
- Hassan
- Mandya
- Davanagere
- Chitradurga
- Shivamogga
- Hubballi
- Belagavi
- Ballari
- Kalaburagi
- Mangaluru

## Route Model

Each district is modeled as a node. Train and bus routes are modeled as edges.

Main route examples:

- Bengaluru -> Tumakuru -> Chitradurga -> Davanagere -> Hubballi -> Belagavi
- Bengaluru -> Mandya -> Mysuru
- Bengaluru -> Hassan -> Mangaluru
- Kalaburagi -> Ballari -> Hubballi
- Davanagere -> Shivamogga

## System Architecture

```text
Input Data
   |
   v
Data Generation + Processing
   |
   v
ML Delay Propagation Model
   |
   v
Simulation Engine
   |
   v
Decision Engine
   |
   v
Explainable Insights
   |
   v
FastAPI Backend
   |
   v
React Frontend
   |
   v
Admin Dashboard + Passenger Portal + Kannada/English UI
```

## ML Model

The ML component predicts the delay at the next station/time step.

### Algorithm

XGBoost Regressor

### Target

```text
next_delay
```

The target is created by shifting current delay within each trip sequence, so the model learns how delay propagates station by station.

### Connected Training Data

The enhanced notebook connects multiple datasets:

- `train_delays.csv`
- `train_schedule.csv`
- `passenger_demand.csv`
- `crowd_levels.csv`
- `anomalies.csv`
- `station_network.csv`
- Weather score from delay records

### Features

Important features include:

- previous_delay
- current_delay
- station_order
- time_of_day
- congestion_factor
- weather_score
- predicted_passengers
- crowd_index
- crowd_level_score
- anomaly_score
- station_type_score
- scheduled_hour
- peak_hour
- delay_delta
- delay_ratio
- current_delay_x_congestion
- track_repair_flag
- operational_hold_flag

### Current Model Performance

From the validated backend ML report:

- Selected model: XGBoost tuned
- Holdout R2 Score: 0.835
- Accuracy interpretation: approximately 83.5%
- Holdout MAE: 1.700 minutes
- Holdout RMSE: 2.243 minutes
- 5-fold grouped CV mean R2 Score: 0.834
- 5-fold grouped CV mean MAE: 1.795 minutes

Model comparison is also included in the backend report:

- XGBoost tuned
- XGBoost compact
- Random Forest
- Gradient Boosting

## ML Notebook

Notebook path:

```text
backend/notebooks/delay_propagation_xgboost_enhanced.ipynb
```

The notebook includes:

- Dataset generation
- Multi-dataset loading and joining
- Propagation target creation
- XGBoost training
- Accuracy metrics
- Predicted vs actual table
- Predicted vs actual graph
- Feature importance graph
- Model comparison table
- Grouped cross-validation metrics
- Scenario testing
- Rolling route forecast
- Viva-ready explanation

## Scenario Validation

The model validates propagation behavior using three cases:

- Low delay absorption
- Medium delay propagation
- High delay amplification under congestion/track repair

Example result:

```text
High delay scenario:
previous delay = 30 min
current delay = 32 min
predicted next delay ~= 34.37 min
```

This proves the model learns cascading delay behavior instead of only predicting a static value.

## Evaluation Requirement Coverage

RailNova AI now covers the complete ML-focused delay propagation expectation set:

| Requirement | Current implementation |
| --- | --- |
| Core prediction | Predicts `next_delay` at the next station/time step |
| Historical dependency | Uses previous delay, current delay, delay delta, delay ratio, and route sequence |
| Propagation learning | Validates absorption, propagation, and amplification scenarios |
| Feature intelligence | Returns ranked feature importance with normalized impact percentage |
| Temporal awareness | Uses station order, trip grouping, scheduled hour, peak hour, and rolling forecast |
| Metrics | Reports MAE, RMSE, R2 score, model comparison, and grouped cross-validation |
| Scenario validation | Runs low, medium, and high delay test cases through the trained model |
| Analytical outcomes | Identifies severe conditions, recovery points, delay drivers, and mitigation actions |
| Visualization support | Supports delay trend, predicted vs actual, feature importance, and route propagation views |
| Generalization | Uses grouped train/test split and grouped CV to reduce trip-level leakage |
| Practical impact | Supports early warning, platform control, alternate trains, and bus fallback planning |
| Enhancement | Includes rolling multi-step route forecasting |

## Practical ML Insights

The `/ml-propagation-insights` endpoint returns:

- Feature importance with approximate percentage impact
- Driver interpretation such as previous delay/current delay/congestion impact
- Peak-hour vs off-peak average next delay
- High-congestion vs low-congestion average next delay
- Recovery rate and amplification rate
- Most severe delay conditions
- Strongest recovery points
- Decision intelligence actions for mitigation

These outputs make the project suitable for viva and evaluation because the model explains how delays propagate, why they propagate, and what railway operations can do next.

## Bilingual Support

The frontend supports:

- English
- Kannada

The language toggle is available in:

- Intro screen
- Login page
- Admin dashboard
- Passenger portal

Kannada support includes:

- Login text
- Navigation labels
- Booking form
- Ticket labels
- Station dropdown display names
- Train tracking status
- AI explanation panel
- Delay simulation labels
- Admin dashboard labels

The language preference is saved in browser local storage.

## Login Credentials

### Railway Admin

```text
Username: admin
Password: rail123
```

### Passenger

```text
Username: user
Password: pass123
```

## Project Structure

```text
RailNova AI/
|-- backend/
|   |-- api/
|   |   `-- routes.py
|   |-- chatbot/
|   |-- data/
|   |   |-- generate_datasets.py
|   |   |-- network.py
|   |   |-- repository.py
|   |   `-- generated/
|   |-- decision/
|   |-- explain/
|   |-- models/
|   |   |-- predictors.py
|   |   |-- propagation_analysis.py
|   |   `-- tracking.py
|   |-- notebooks/
|   |   `-- delay_propagation_xgboost_enhanced.ipynb
|   |-- notifications/
|   |-- reports/
|   |-- routes/
|   |   `-- bus_routes.py
|   |-- simulation/
|   |-- utils/
|   |-- main.py
|   `-- requirements.txt
|-- frontend/
|   |-- public/
|   |   |-- intro-screen-recording.mp4
|   |   `-- intro-train-horn.mp3
|   |-- src/
|   |   |-- screens/
|   |   |   |-- AdminPortal.jsx
|   |   |   `-- UserPortal.jsx
|   |   |-- App.jsx
|   |   |-- i18n.jsx
|   |   |-- index.css
|   |   |-- main.jsx
|   |   `-- portalShared.jsx
|   `-- package.json
`-- README.md
```
## Backend Setup

Open PowerShell inside the project folder:

```powershell
python -m venv .venv
.\.venv\Scripts\activate
pip install -r backend\requirements.txt
cd backend
python data\generate_datasets.py
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API docs:

```text
http://127.0.0.1:8000/docs
```

If port 8000 is already in use, run on another port:

```powershell
python -m uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

## Frontend Setup

Open a second PowerShell terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Run the ML Notebook

From backend:

```powershell
cd backend
..\.venv\Scripts\activate
jupyter notebook notebooks\delay_propagation_xgboost_enhanced.ipynb
```

The notebook regenerates datasets and displays saved results, metrics, plots, and scenario validation.

## Backend API Endpoints

```text
GET  /health
GET  /network
GET  /dashboard
GET  /ml-propagation-insights
POST /predict-delay
POST /simulate
POST /recommend
POST /alerts
POST /explain
POST /chat
POST /report
POST /track-train
```

Bus route CRUD:

```text
GET    /bus-routes
POST   /bus-routes
PUT    /bus-routes/{route_id}
DELETE /bus-routes/{route_id}
```

## Demo Flow

1. Open the frontend.
2. Watch the cinematic train intro.
3. Click enter and wait for the intro sound to complete.
4. Switch between English and Kannada using the toggle.
5. Login as passenger using `user / pass123`.
6. Book a ticket.
7. Observe the generated PNR.
8. Click Track Train Status.
9. Show the train halt, delay reason, AI explanation, and propagation simulation.
10. Go back and login as admin using `admin / rail123`.
11. Show delay trend, network view, alerts, and bus route management.
12. Open the notebook and show XGBoost accuracy, feature importance, and scenario validation.

## Viva Explanation

Use this explanation:

```text
The project predicts train delay at the next station using an XGBoost regression model trained on delay history, route sequence, congestion, weather, passenger demand, crowd level, anomaly score, and station context. It then combines prediction with graph-based propagation simulation to show how the delay spreads across Karnataka routes. The frontend provides bilingual English/Kannada dashboards for passengers and railway administrators, making the system practical for real-world railway decision support.
```

## Key Differentiator

Unlike a normal train tracking system, RailNova AI does not stop at current status. It predicts future delay, simulates cascading impact, explains the cause, and recommends alternate actions in both English and Kannada.

## Current Verification

The following checks were run successfully:

```text
Frontend production build: passed
Backend compile check: passed
ML propagation endpoint: passed
Enhanced notebook execution: passed
```

## Notes

- The current datasets are synthetic and generated for project/demo use.
- The architecture is designed so real railway APIs can replace synthetic tracking data later.
- MongoDB is part of the proposed deployment architecture, while the current runnable version uses local CSV datasets for easy demo execution.

