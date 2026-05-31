# RailNova AI PPT And Evaluation Content

## Abstract

Railway delays can propagate from one station to another because of schedule dependency, route congestion, weather conditions, peak-hour demand, passenger crowding, and delay carried from previous stations. Traditional train tracking systems mainly show current train status, but they do not predict how a delay may spread through upcoming stations. RailNova AI solves this limitation using a machine learning-based rail delay propagation model.

The proposed system predicts next-station delay using current delay, previous delay, station order, time of day, congestion, weather score, crowd level, passenger demand, anomaly score, and operational conditions. The model is trained with an XGBoost regressor and evaluated using MAE, RMSE, R2 score, grouped cross-validation, and model comparison. It also includes feature-importance analysis, scenario validation, and rolling route forecasting to prove propagation behavior.

RailNova AI provides both prediction and decision intelligence. It identifies major delay drivers, detects delay amplification or recovery, and recommends practical actions such as platform support, alternate train planning, bus fallback, and early warning alerts. This enables proactive delay management instead of only reacting after delays become severe.

## Problem Statement

Railway delays are not isolated events. A delay at one station can affect the next station, disturb train headway, increase congestion, and create cascading delay across the route. Manual or traditional systems usually show the current delay but fail to predict downstream propagation, identify key delay drivers, or support early mitigation.

Therefore, there is a need for an intelligent system that can predict future train delay, learn delay propagation behavior from historical data, explain the reason behind the prediction, and support decision-making for railway authorities and passengers.

## Aim And Objectives

### Aim

To develop a machine learning-based rail delay propagation system that predicts next-station delay, learns cascading delay patterns, identifies important influencing factors, and supports proactive railway delay management.

### Objectives

- Predict delay at the next station or time step.
- Learn dependency on current and historical delay context.
- Capture propagation behavior such as delay absorption, amplification, and recovery.
- Engineer propagation-based features such as previous delay, delay delta, delay ratio, congestion interaction, and peak-hour indicator.
- Identify key delay drivers through feature importance ranking.
- Validate model performance using MAE, RMSE, R2 score, model comparison, and grouped cross-validation.
- Perform scenario testing for low, medium, and high delay conditions.
- Generate rolling multi-step route forecast.
- Provide practical decision intelligence for scheduling, alerts, platform control, and alternate route support.
- Present visual outputs such as delay trend, predicted vs actual comparison, feature importance, and propagation timeline.

## Literature Survey

Railway delay prediction research shows that delays are caused by operational, environmental, and network-dependent factors. Previous delay is often the strongest indicator because trains follow fixed schedules and share limited track resources. Congestion, weather, platform crowding, and peak-hour passenger demand increase the probability that a delay will continue or amplify.

Traditional statistical methods can model basic delay trends, but they are less effective for nonlinear railway behavior. Machine learning models such as Random Forest, Gradient Boosting, XGBoost, and LSTM can learn complex relationships between historical delay, station sequence, and external conditions. Recent studies also highlight the importance of explainable models because railway authorities need to know not only what delay is predicted, but also why the delay is likely to occur.

Based on these findings, RailNova AI uses an XGBoost regression model with propagation-based feature engineering, scenario validation, feature importance analysis, and rolling forecasting. This makes the project more complete than a simple regression model.

## Technology Used

- Frontend: React 18, Vite, Tailwind CSS, Framer Motion, Recharts
- Backend: FastAPI, Pydantic
- Machine Learning: Python, Pandas, NumPy, scikit-learn, XGBoost
- Visualization: Matplotlib, Recharts, dashboard charts
- Model Evaluation: MAE, RMSE, R2 score, grouped cross-validation
- Data: Synthetic Karnataka railway delay, schedule, crowd, passenger demand, weather, anomaly, station network, and bus route datasets
- Development Tools: VS Code, Jupyter Notebook, PowerShell

## System Architecture

```text
Railway + Operational Data
   |
   v
Data Cleaning And Dataset Joining
   |
   v
Propagation Feature Engineering
   |
   v
XGBoost Delay Propagation Model
   |
   v
Prediction + Scenario Validation
   |
   v
Feature Importance + Practical Insights
   |
   v
FastAPI Decision Intelligence Layer
   |
   v
React Admin Dashboard + Passenger Portal
```

## ML Workflow

1. Load generated railway datasets.
2. Join delay, schedule, passenger demand, crowd, anomaly, weather, and station network data.
3. Create `next_delay` as the target by shifting current delay within each route and trip.
4. Create propagation features such as `previous_delay`, `delay_delta`, `delay_ratio`, `prev_delay_x_congestion`, `current_delay_x_congestion`, `peak_hour`, and operational flags.
5. Train and compare XGBoost, Random Forest, and Gradient Boosting models.
6. Evaluate using MAE, RMSE, R2 score, and grouped cross-validation.
7. Generate feature importance, scenario validation, rolling forecast, and decision insights.

## Requirement Coverage

| Requirement | RailNova AI Implementation |
| --- | --- |
| Predict next delay | Predicts `next_delay` for the next station/time step |
| Learn past dependency | Uses previous delay, current delay, delay delta, and delay ratio |
| Propagation behavior | Tests low absorption, medium propagation, and high amplification scenarios |
| Feature intelligence | Provides ranked feature importance with impact percentage |
| Temporal awareness | Uses route order, trip sequence, scheduled hour, peak hour, and rolling forecast |
| Metrics | Reports MAE, RMSE, R2 score, grouped CV, and model comparison |
| Validation | Includes low, medium, and high scenario testing |
| Analytical output | Shows severe conditions, recovery points, and decision actions |
| Visualization | Supports delay trend, feature importance, predicted vs actual, and propagation views |
| Generalization | Uses grouped trip split and cross-validation to reduce overfitting risk |
| Practical impact | Supports early warning, scheduling, alternate train, platform, and bus decisions |
| Enhancement | Includes multi-step rolling route forecast |

## Scenario Testing

| Scenario | Input Condition | Expected Behavior |
| --- | --- | --- |
| Low delay absorption | Low previous delay, low congestion, mild weather | Delay remains small or recovers |
| Medium delay propagation | Moderate delay and medium congestion | Delay carries forward to next station |
| High delay amplification | High previous delay, high congestion, poor weather, track repair | Delay increases downstream |

Expected conclusion:

```text
The model captures delay amplification behavior because predicted next delay increases as previous delay, congestion, and operational pressure increase.
```

## Practical Insights

- Previous delay and current delay are primary indicators of downstream delay.
- Peak-hour and high-congestion conditions increase the probability of delay amplification.
- Low-congestion sections provide better recovery opportunities.
- Operational holds such as track repair and platform congestion worsen propagation.
- Early warning can be issued before the delay spreads to downstream stations.
- Alternate train and bus fallback planning can reduce passenger impact.

## Conclusion

RailNova AI successfully extends railway delay prediction into a complete delay propagation and decision intelligence system. The model predicts next-station delay using historical and operational context, learns cascading delay behavior, identifies important delay drivers, and validates propagation through scenario testing.

The system is not limited to regression output. It provides performance metrics, feature importance, temporal forecasting, practical insights, and dashboard-based decision support. By enabling early warning and proactive mitigation, RailNova AI can help railway authorities reduce cascading delays, improve scheduling, and enhance passenger experience.

## Final Viva Statement

The model predicts train delays while learning propagation patterns from historical data, identifying key influencing factors, and enabling data-driven strategies to minimize cascading delays.
