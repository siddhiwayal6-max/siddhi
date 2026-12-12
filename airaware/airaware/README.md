# AirAware – Smart Air Pollution Monitoring System

AirAware is a responsive web dashboard built with HTML, CSS, JavaScript, and Chart.js to visualize air quality metrics, pollution trends, health recommendations, forecasts, and customizable alert notifications.

> **Sample Data Notice:** All AQI readings, particulate concentrations, forecasts, and alerts shown in this application are realistic **sample demonstration data** stored in `js/data.js`, not live physical sensor telemetry.

## Project Structure

```text
airaware/
├── index.html        # Semantic HTML5 layout and sections
├── css/
│   └── styles.css    # Responsive styles (white background, green & blue accents, 5-tier AQI colors)
├── js/
│   ├── data.js       # Sample city datasets, AQI color logic, health guidance, and sample alerts
│   ├── charts.js     # Chart.js trend & pollutant composition charts (with offline canvas fallback)
│   └── app.js        # Interactive search, dashboard updates, forecast toggles, and alert controls
└── README.md         # Local setup and usage instructions
```

## Features

1. **Homepage & Navigation**: Custom AirAware SVG logo, responsive sticky navigation bar with mobile menu toggle, and overview snapshot card.
2. **Air Quality Dashboard**: Displays AQI, PM2.5, PM10, temperature (°C/°F toggle), humidity, and a 5-tier colour-coded scale marker.
3. **5-Tier Colour-Coded AQI Levels**: Green (0–50 Good), Yellow (51–100 Moderate), Orange (101–150 Unhealthy for Sensitive Groups), Red (151–200 Unhealthy), and Purple (201+ Very Unhealthy).
4. **Interactive Charts**: 24-hour and 7-day trend chart (switchable between AQI and PM2.5/PM10) plus a pollutant composition bar chart powered by Chart.js.
5. **Location Search**: Autocomplete search across sample cities (Zurich, Bengaluru, Los Angeles, Jakarta, New Delhi, Tokyo, London) or simulated profile generation for any custom city name.
6. **Health Recommendations**: Automatically updates guidance based on the active city's AQI, with tabs to preview all 5 AQI tiers.
7. **Pollution Forecast**: Sample 5-day and next-24-hour predictive outlook cards.
8. **Pollution Alerts**: Custom AQI threshold slider, test notification trigger, severity filters, and dismissible sample alerts.

## How to Run Locally

### Option 1: Using Python (Recommended)
1. Open a terminal in the `airaware` folder:
   ```powershell
   cd "C:\Users\Computer Network\Desktop\C folder\airaware"
   ```
2. Start a local web server:
   ```powershell
   python -m http.server 8000
   ```
3. Open your browser and visit:
   ```text
   http://localhost:8000
   ```

### Option 2: Using VS Code Live Server
1. Open the `airaware` folder in VS Code.
2. Right-click `index.html` and select **Open with Live Server**.

### Option 3: Direct File Open
Double-click `index.html` to open it directly in your browser (running via a local server is recommended for consistent browser behavior).
