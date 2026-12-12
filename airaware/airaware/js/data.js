/**
 * AirAware – Sample Air Quality Dataset & Helpers
 * --------------------------------------------------------------------------
 * NOTE: All readings, trends, forecasts, and alerts in this file are
 * realistic sample data for demonstration and educational use—not live
 * physical sensor telemetry.
 */

window.AirAwareData = (function () {
  "use strict";

  /**
   * Returns colour-coding, category name, and scale marker position
   * for any numeric US AQI value across the 5 required tiers:
   * Green (0-50), Yellow (51-100), Orange (101-150), Red (151-200), Purple (201+).
   */
  function getAqiMeta(aqi) {
    const value = Math.max(0, Number(aqi) || 0);

    // Compute marker position (0% to 98%) across 5 equal visual segments
    let scalePercent = 5;
    if (value <= 50) {
      scalePercent = (value / 50) * 20;
    } else if (value <= 100) {
      scalePercent = 20 + ((value - 50) / 50) * 20;
    } else if (value <= 150) {
      scalePercent = 40 + ((value - 100) / 50) * 20;
    } else if (value <= 200) {
      scalePercent = 60 + ((value - 150) / 50) * 20;
    } else {
      scalePercent = 80 + Math.min((value - 200) / 100, 1) * 18;
    }

    if (value <= 50) {
      return {
        key: "good",
        label: "Good",
        shortLabel: "Good",
        rangeText: "0–50",
        pillClass: "aqi-green",
        surfaceClass: "aqi-surface-green",
        hex: "#16a34a",
        summary: "Air quality is clean and poses little or no health risk for all groups.",
        scalePercent: Math.max(3, Math.min(97, scalePercent))
      };
    }

    if (value <= 100) {
      return {
        key: "moderate",
        label: "Moderate",
        shortLabel: "Moderate",
        rangeText: "51–100",
        pillClass: "aqi-yellow",
        surfaceClass: "aqi-surface-yellow",
        hex: "#ca8a04",
        summary: "Air quality is acceptable; unusually sensitive individuals may experience mild discomfort.",
        scalePercent: Math.max(3, Math.min(97, scalePercent))
      };
    }

    if (value <= 150) {
      return {
        key: "sensitive",
        label: "Unhealthy for Sensitive Groups",
        shortLabel: "Sensitive",
        rangeText: "101–150",
        pillClass: "aqi-orange",
        surfaceClass: "aqi-surface-orange",
        hex: "#ea580c",
        summary: "People with asthma, heart conditions, children, and older adults should reduce prolonged outdoor exertion.",
        scalePercent: Math.max(3, Math.min(97, scalePercent))
      };
    }

    if (value <= 200) {
      return {
        key: "unhealthy",
        label: "Unhealthy",
        shortLabel: "Unhealthy",
        rangeText: "151–200",
        pillClass: "aqi-red",
        surfaceClass: "aqi-surface-red",
        hex: "#dc2626",
        summary: "Everyone may begin to experience health effects; sensitive groups may face more serious discomfort.",
        scalePercent: Math.max(3, Math.min(97, scalePercent))
      };
    }

    return {
      key: "very-unhealthy",
      label: "Very Unhealthy",
      shortLabel: "Very Unhealthy",
      rangeText: "201+",
      pillClass: "aqi-purple",
      surfaceClass: "aqi-surface-purple",
      hex: "#7e22ce",
      summary: "Health alert: risk of respiratory effects is elevated for everyone. Prefer indoor activities.",
      scalePercent: Math.max(3, Math.min(97, scalePercent))
    };
  }

  /**
   * Realistic sample monitoring cities covering Green, Yellow, Orange, Red, and Purple AQI tiers.
   */
  const CITIES = [
    {
      id: "zurich",
      city: "Zurich",
      country: "CH",
      station: "Lakeside Park Station (Sample)",
      aqi: 28,
      pm25: 6.8,
      pm10: 14.5,
      tempC: 14,
      humidity: 54,
      no2: 18,
      o3: 36,
      trend24h: {
        labels: ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"],
        aqi: [24, 22, 25, 31, 33, 30, 29, 28],
        pm25: [5.9, 5.4, 6.1, 7.5, 8.0, 7.2, 7.0, 6.8],
        pm10: [12.0, 11.4, 12.8, 15.6, 16.4, 15.0, 14.8, 14.5]
      },
      trend7d: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        aqi: [31, 29, 26, 34, 30, 25, 28],
        pm25: [7.4, 7.0, 6.3, 8.2, 7.1, 6.0, 6.8],
        pm10: [15.5, 14.8, 13.6, 17.0, 15.1, 13.2, 14.5]
      },
      forecast5d: [
        { day: "Tomorrow", date: "Day 1", aqi: 30, pm25: 7.2, condition: "Crisp Breeze", trend: "Steady" },
        { day: "Day 2", date: "Day 2", aqi: 34, pm25: 8.1, condition: "Partly Sunny", trend: "Slight Rise" },
        { day: "Day 3", date: "Day 3", aqi: 26, pm25: 6.2, condition: "Light Rain", trend: "Improving" },
        { day: "Day 4", date: "Day 4", aqi: 24, pm25: 5.8, condition: "Clear Sky", trend: "Improving" },
        { day: "Day 5", date: "Day 5", aqi: 29, pm25: 6.9, condition: "Mild Wind", trend: "Steady" }
      ],
      forecast24h: [
        { day: "+3 Hours", date: "Evening", aqi: 27, pm25: 6.5, condition: "Cool Breeze", trend: "Steady" },
        { day: "+6 Hours", date: "Night", aqi: 24, pm25: 5.9, condition: "Calm", trend: "Improving" },
        { day: "+12 Hours", date: "Morning", aqi: 29, pm25: 7.1, condition: "Commute Peak", trend: "Slight Rise" },
        { day: "+18 Hours", date: "Midday", aqi: 32, pm25: 7.8, condition: "Sunny", trend: "Steady" },
        { day: "+24 Hours", date: "Next Day", aqi: 30, pm25: 7.2, condition: "Clear", trend: "Improving" }
      ]
    },
    {
      id: "bengaluru",
      city: "Bengaluru",
      country: "IN",
      station: "Indiranagar Urban Station (Sample)",
      aqi: 78,
      pm25: 24.6,
      pm10: 49.2,
      tempC: 26,
      humidity: 61,
      no2: 38,
      o3: 44,
      trend24h: {
        labels: ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"],
        aqi: [64, 59, 68, 86, 82, 74, 83, 78],
        pm25: [19.4, 17.8, 20.5, 27.6, 26.1, 23.0, 26.5, 24.6],
        pm10: [39.0, 36.2, 42.0, 54.4, 51.2, 46.8, 52.5, 49.2]
      },
      trend7d: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        aqi: [74, 81, 88, 72, 69, 75, 78],
        pm25: [22.8, 25.4, 28.2, 22.1, 20.9, 23.4, 24.6],
        pm10: [46.0, 50.8, 55.6, 44.5, 42.1, 47.0, 49.2]
      },
      forecast5d: [
        { day: "Tomorrow", date: "Day 1", aqi: 82, pm25: 26.0, condition: "Partly Cloudy", trend: "Slight Rise" },
        { day: "Day 2", date: "Day 2", aqi: 71, pm25: 21.8, condition: "Evening Showers", trend: "Improving" },
        { day: "Day 3", date: "Day 3", aqi: 58, pm25: 16.9, condition: "Breezy", trend: "Improving" },
        { day: "Day 4", date: "Day 4", aqi: 66, pm25: 19.5, condition: "Mild Sun", trend: "Steady" },
        { day: "Day 5", date: "Day 5", aqi: 74, pm25: 22.9, condition: "Warm & Calm", trend: "Slight Rise" }
      ],
      forecast24h: [
        { day: "+3 Hours", date: "Evening", aqi: 84, pm25: 26.8, condition: "Traffic Peak", trend: "Slight Rise" },
        { day: "+6 Hours", date: "Night", aqi: 72, pm25: 22.2, condition: "Light Breeze", trend: "Improving" },
        { day: "+12 Hours", date: "Morning", aqi: 79, pm25: 24.9, condition: "Mild Mist", trend: "Steady" },
        { day: "+18 Hours", date: "Afternoon", aqi: 75, pm25: 23.4, condition: "Breezy", trend: "Improving" },
        { day: "+24 Hours", date: "Next Day", aqi: 82, pm25: 26.0, condition: "Partly Cloudy", trend: "Slight Rise" }
      ]
    },
    {
      id: "los-angeles",
      city: "Los Angeles",
      country: "US",
      station: "Downtown Basin Station (Sample)",
      aqi: 124,
      pm25: 44.8,
      pm10: 78.4,
      tempC: 29,
      humidity: 38,
      no2: 54,
      o3: 82,
      trend24h: {
        labels: ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"],
        aqi: [96, 91, 102, 118, 132, 139, 129, 124],
        pm25: [33.5, 31.2, 35.8, 42.1, 48.0, 50.6, 46.5, 44.8],
        pm10: [59.0, 55.5, 63.0, 72.8, 82.0, 86.2, 80.5, 78.4]
      },
      trend7d: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        aqi: [108, 115, 128, 134, 121, 118, 124],
        pm25: [38.2, 41.0, 46.2, 48.9, 43.4, 42.0, 44.8],
        pm10: [67.0, 71.5, 80.1, 84.0, 75.2, 73.6, 78.4]
      },
      forecast5d: [
        { day: "Tomorrow", date: "Day 1", aqi: 131, pm25: 47.4, condition: "Sunny & Dry", trend: "Worsening" },
        { day: "Day 2", date: "Day 2", aqi: 118, pm25: 42.0, condition: "Coastal Breeze", trend: "Improving" },
        { day: "Day 3", date: "Day 3", aqi: 98, pm25: 34.2, condition: "Marine Layer", trend: "Improving" },
        { day: "Day 4", date: "Day 4", aqi: 105, pm25: 37.0, condition: "Hazy Sun", trend: "Steady" },
        { day: "Day 5", date: "Day 5", aqi: 112, pm25: 39.8, condition: "Warm", trend: "Slight Rise" }
      ],
      forecast24h: [
        { day: "+3 Hours", date: "Evening", aqi: 128, pm25: 46.1, condition: "Warm Haze", trend: "Steady" },
        { day: "+6 Hours", date: "Night", aqi: 110, pm25: 39.1, condition: "Calm", trend: "Improving" },
        { day: "+12 Hours", date: "Morning", aqi: 116, pm25: 41.4, condition: "Light Haze", trend: "Slight Rise" },
        { day: "+18 Hours", date: "Afternoon", aqi: 135, pm25: 49.0, condition: "Ozone Peak", trend: "Worsening" },
        { day: "+24 Hours", date: "Next Day", aqi: 131, pm25: 47.4, condition: "Sunny & Dry", trend: "Steady" }
      ]
    },
    {
      id: "jakarta",
      city: "Jakarta",
      country: "ID",
      station: "Central Corridor Monitor (Sample)",
      aqi: 172,
      pm25: 89.5,
      pm10: 132.0,
      tempC: 31,
      humidity: 74,
      no2: 68,
      o3: 72,
      trend24h: {
        labels: ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"],
        aqi: [152, 148, 161, 179, 174, 166, 177, 172],
        pm25: [62.0, 58.4, 74.2, 96.5, 91.0, 83.2, 94.0, 89.5],
        pm10: [104.0, 99.5, 116.0, 141.0, 134.5, 125.0, 138.0, 132.0]
      },
      trend7d: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        aqi: [164, 171, 182, 169, 158, 166, 172],
        pm25: [81.2, 88.4, 99.8, 86.0, 72.5, 83.1, 89.5],
        pm10: [122.0, 130.5, 146.0, 128.0, 114.0, 125.4, 132.0]
      },
      forecast5d: [
        { day: "Tomorrow", date: "Day 1", aqi: 168, pm25: 85.4, condition: "Humid Haze", trend: "Steady" },
        { day: "Day 2", date: "Day 2", aqi: 145, pm25: 56.2, condition: "Scattered Rain", trend: "Improving" },
        { day: "Day 3", date: "Day 3", aqi: 129, pm25: 46.8, condition: "Thunderstorm", trend: "Improving" },
        { day: "Day 4", date: "Day 4", aqi: 154, pm25: 65.1, condition: "Muggy & Still", trend: "Worsening" },
        { day: "Day 5", date: "Day 5", aqi: 166, pm25: 83.0, condition: "Heavy Haze", trend: "Worsening" }
      ],
      forecast24h: [
        { day: "+3 Hours", date: "Evening", aqi: 176, pm25: 93.2, condition: "Dense Haze", trend: "Steady" },
        { day: "+6 Hours", date: "Night", aqi: 161, pm25: 76.0, condition: "Humid", trend: "Improving" },
        { day: "+12 Hours", date: "Morning", aqi: 170, pm25: 87.2, condition: "Traffic Haze", trend: "Slight Rise" },
        { day: "+18 Hours", date: "Afternoon", aqi: 165, pm25: 81.8, condition: "Cloudy", trend: "Improving" },
        { day: "+24 Hours", date: "Next Day", aqi: 168, pm25: 85.4, condition: "Humid Haze", trend: "Steady" }
      ]
    },
    {
      id: "new-delhi",
      city: "New Delhi",
      country: "IN",
      station: "Anand Vihar Sector Station (Sample)",
      aqi: 228,
      pm25: 156.4,
      pm10: 244.0,
      tempC: 21,
      humidity: 67,
      no2: 84,
      o3: 58,
      trend24h: {
        labels: ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"],
        aqi: [218, 224, 241, 249, 214, 198, 222, 228],
        pm25: [146.0, 152.0, 171.5, 179.0, 141.0, 124.0, 150.2, 156.4],
        pm10: [228.0, 236.0, 261.0, 272.0, 221.0, 198.0, 235.0, 244.0]
      },
      trend7d: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        aqi: [212, 236, 248, 219, 205, 221, 228],
        pm25: [139.0, 165.0, 178.0, 147.0, 132.0, 149.0, 156.4],
        pm10: [218.0, 254.0, 270.0, 230.0, 210.0, 234.0, 244.0]
      },
      forecast5d: [
        { day: "Tomorrow", date: "Day 1", aqi: 235, pm25: 164.0, condition: "Dense Smog", trend: "Worsening" },
        { day: "Day 2", date: "Day 2", aqi: 210, pm25: 137.0, condition: "Morning Fog", trend: "Improving" },
        { day: "Day 3", date: "Day 3", aqi: 184, pm25: 108.5, condition: "Moderate Wind", trend: "Improving" },
        { day: "Day 4", date: "Day 4", aqi: 196, pm25: 121.0, condition: "Hazy", trend: "Slight Rise" },
        { day: "Day 5", date: "Day 5", aqi: 216, pm25: 144.0, condition: "Calm Inversion", trend: "Worsening" }
      ],
      forecast24h: [
        { day: "+3 Hours", date: "Night", aqi: 236, pm25: 165.2, condition: "Still Air", trend: "Worsening" },
        { day: "+6 Hours", date: "Late Night", aqi: 244, pm25: 174.0, condition: "Dense Mist", trend: "Worsening" },
        { day: "+12 Hours", date: "Morning", aqi: 248, pm25: 178.0, condition: "Peak Smog", trend: "Steady" },
        { day: "+18 Hours", date: "Afternoon", aqi: 208, pm25: 135.0, condition: "Light Wind", trend: "Improving" },
        { day: "+24 Hours", date: "Next Day", aqi: 235, pm25: 164.0, condition: "Dense Smog", trend: "Worsening" }
      ]
    },
    {
      id: "tokyo",
      city: "Tokyo",
      country: "JP",
      station: "Shibuya Urban Station (Sample)",
      aqi: 42,
      pm25: 10.2,
      pm10: 21.6,
      tempC: 18,
      humidity: 49,
      no2: 24,
      o3: 39,
      trend24h: {
        labels: ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"],
        aqi: [36, 34, 38, 46, 48, 44, 43, 42],
        pm25: [8.6, 8.1, 9.2, 11.4, 12.0, 10.8, 10.5, 10.2],
        pm10: [18.0, 17.2, 19.5, 23.8, 24.5, 22.4, 22.0, 21.6]
      },
      trend7d: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        aqi: [45, 41, 38, 49, 44, 39, 42],
        pm25: [11.0, 10.0, 9.2, 12.1, 10.7, 9.5, 10.2],
        pm10: [23.0, 21.1, 19.8, 25.0, 22.5, 20.1, 21.6]
      },
      forecast5d: [
        { day: "Tomorrow", date: "Day 1", aqi: 39, pm25: 9.4, condition: "Clear Sky", trend: "Improving" },
        { day: "Day 2", date: "Day 2", aqi: 44, pm25: 10.8, condition: "Mild Breeze", trend: "Steady" },
        { day: "Day 3", date: "Day 3", aqi: 48, pm25: 11.9, condition: "Partly Cloudy", trend: "Slight Rise" },
        { day: "Day 4", date: "Day 4", aqi: 35, pm25: 8.5, condition: "Light Rain", trend: "Improving" },
        { day: "Day 5", date: "Day 5", aqi: 38, pm25: 9.1, condition: "Crisp Sun", trend: "Steady" }
      ],
      forecast24h: [
        { day: "+3 Hours", date: "Evening", aqi: 43, pm25: 10.5, condition: "Clear", trend: "Steady" },
        { day: "+6 Hours", date: "Night", aqi: 37, pm25: 8.9, condition: "Calm", trend: "Improving" },
        { day: "+12 Hours", date: "Morning", aqi: 45, pm25: 11.1, condition: "Sunny", trend: "Slight Rise" },
        { day: "+18 Hours", date: "Afternoon", aqi: 41, pm25: 9.9, condition: "Bay Breeze", trend: "Improving" },
        { day: "+24 Hours", date: "Next Day", aqi: 39, pm25: 9.4, condition: "Clear Sky", trend: "Steady" }
      ]
    },
    {
      id: "london",
      city: "London",
      country: "UK",
      station: "Marylebone Road Monitor (Sample)",
      aqi: 62,
      pm25: 17.4,
      pm10: 32.8,
      tempC: 13,
      humidity: 72,
      no2: 41,
      o3: 34,
      trend24h: {
        labels: ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"],
        aqi: [52, 48, 56, 68, 65, 59, 64, 62],
        pm25: [13.5, 12.1, 15.0, 19.8, 18.5, 16.2, 18.1, 17.4],
        pm10: [26.0, 24.2, 28.5, 36.4, 34.8, 31.2, 33.9, 32.8]
      },
      trend7d: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        aqi: [58, 64, 54, 49, 61, 66, 62],
        pm25: [15.8, 18.1, 14.2, 12.6, 17.0, 19.0, 17.4],
        pm10: [30.1, 34.0, 27.5, 25.0, 31.8, 35.2, 32.8]
      },
      forecast5d: [
        { day: "Tomorrow", date: "Day 1", aqi: 54, pm25: 14.3, condition: "Breezy & Cloudy", trend: "Improving" },
        { day: "Day 2", date: "Day 2", aqi: 46, pm25: 11.4, condition: "Light Rain", trend: "Improving" },
        { day: "Day 3", date: "Day 3", aqi: 51, pm25: 13.0, condition: "Partly Sunny", trend: "Steady" },
        { day: "Day 4", date: "Day 4", aqi: 63, pm25: 17.8, condition: "Calm", trend: "Slight Rise" },
        { day: "Day 5", date: "Day 5", aqi: 59, pm25: 16.2, condition: "Mild Wind", trend: "Steady" }
      ],
      forecast24h: [
        { day: "+3 Hours", date: "Evening", aqi: 60, pm25: 16.6, condition: "Cloudy", trend: "Improving" },
        { day: "+6 Hours", date: "Night", aqi: 51, pm25: 13.1, condition: "Drizzle", trend: "Improving" },
        { day: "+12 Hours", date: "Morning", aqi: 58, pm25: 15.9, condition: "Overcast", trend: "Slight Rise" },
        { day: "+18 Hours", date: "Afternoon", aqi: 55, pm25: 14.7, condition: "Windy", trend: "Improving" },
        { day: "+24 Hours", date: "Next Day", aqi: 54, pm25: 14.3, condition: "Breezy & Cloudy", trend: "Steady" }
      ]
    }
  ];

  /**
   * Health recommendation templates mapped to the 5 AQI tiers.
   */
  const HEALTH_GUIDANCE = {
    good: {
      badgeText: "Good (0–50)",
      pillClass: "aqi-green",
      surfaceClass: "aqi-surface-green",
      title: "Ideal Conditions for Outdoor Activities",
      description:
        "Air quality is clean and refreshing. Everyone can enjoy outdoor workouts, commuting by bike, and fresh ventilation.",
      cards: [
        {
          icon: "run",
          title: "Outdoor Activity",
          text: "Great time for running, cycling, sports, and extended outdoor play for all ages."
        },
        {
          icon: "mask",
          title: "Mask & Protection",
          text: "No protective mask is needed for general air quality at this level."
        },
        {
          icon: "home",
          title: "Indoor Ventilation",
          text: "Open windows to circulate fresh outdoor air through living and study spaces."
        },
        {
          icon: "heart",
          title: "Sensitive Groups",
          text: "Safe for children, seniors, and people with asthma or heart conditions."
        }
      ]
    },
    moderate: {
      badgeText: "Moderate (51–100)",
      pillClass: "aqi-yellow",
      surfaceClass: "aqi-surface-yellow",
      title: "Acceptable Air — Mild Caution for Very Sensitive People",
      description:
        "Most people can continue normal outdoor plans. Unusually sensitive individuals should monitor for mild coughing or fatigue.",
      cards: [
        {
          icon: "run",
          title: "Outdoor Activity",
          text: "Normal outdoor exercise is fine; take short breaks if you feel throat irritation."
        },
        {
          icon: "mask",
          title: "Mask & Protection",
          text: "Optional for commuters on busy roads or people sensitive to fine dust."
        },
        {
          icon: "home",
          title: "Indoor Ventilation",
          text: "Ventilate rooms during midday breezes rather than peak rush-hour traffic."
        },
        {
          icon: "heart",
          title: "Sensitive Groups",
          text: "Keep rescue inhalers handy if you have asthma and avoid heavy roadside exertion."
        }
      ]
    },
    sensitive: {
      badgeText: "Unhealthy for Sensitive Groups (101–150)",
      pillClass: "aqi-orange",
      surfaceClass: "aqi-surface-orange",
      title: "Sensitive Groups Should Cut Back Heavy Outdoor Exertion",
      description:
        "Airborne particles and ozone are elevated. Children, older adults, and people with respiratory or heart issues should take precautions.",
      cards: [
        {
          icon: "run",
          title: "Outdoor Activity",
          text: "Switch intense outdoor workouts to shorter sessions or indoor gyms."
        },
        {
          icon: "mask",
          title: "Mask & Protection",
          text: "Sensitive groups should wear a well-fitted KN95/N95 mask outdoors."
        },
        {
          icon: "home",
          title: "Indoor Ventilation",
          text: "Keep street-facing windows closed during peak traffic; run a fan or air purifier."
        },
        {
          icon: "heart",
          title: "Sensitive Groups",
          text: "Limit prolonged outdoor play for children and monitor breathing symptoms closely."
        }
      ]
    },
    unhealthy: {
      badgeText: "Unhealthy (151–200)",
      pillClass: "aqi-red",
      surfaceClass: "aqi-surface-red",
      title: "Limit Outdoor Exposure — Health Effects Possible for Everyone",
      description:
        "Pollution levels are high enough to affect healthy adults during exertion and pose significant discomfort to sensitive groups.",
      cards: [
        {
          icon: "run",
          title: "Outdoor Activity",
          text: "Move workouts indoors and avoid prolonged outdoor walking near main roads."
        },
        {
          icon: "mask",
          title: "Mask & Protection",
          text: "Wear a certified N95 or KN95 respirator whenever spending time outside."
        },
        {
          icon: "home",
          title: "Indoor Ventilation",
          text: "Keep windows sealed and run HEPA air purification on medium-high if available."
        },
        {
          icon: "heart",
          title: "Sensitive Groups",
          text: "Remain indoors as much as possible and follow medical guidance for asthma/COPD."
        }
      ]
    },
    "very-unhealthy": {
      badgeText: "Very Unhealthy (201+)",
      pillClass: "aqi-purple",
      surfaceClass: "aqi-surface-purple",
      title: "High Health Alert — Stay Indoors & Minimize Exposure",
      description:
        "Severe particulate concentration creates health risks for the entire population. Prioritize clean indoor air and protective masks.",
      cards: [
        {
          icon: "run",
          title: "Outdoor Activity",
          text: "Cancel outdoor sports and strenuous tasks; stay indoors until AQI drops."
        },
        {
          icon: "mask",
          title: "Mask & Protection",
          text: "Use a snug N95/FFP2 mask for essential outdoor travel; avoid cloth-only masks."
        },
        {
          icon: "home",
          title: "Indoor Ventilation",
          text: "Seal gaps around doors/windows, avoid indoor smoke or candles, and use HEPA filters."
        },
        {
          icon: "heart",
          title: "Sensitive Groups",
          text: "High risk for children, seniors, and cardiac/respiratory patients—seek medical advice if symptomatic."
        }
      ]
    }
  };

  /**
   * Sample alerts shown in the Pollution Alert Notifications feed.
   */
  const INITIAL_ALERTS = [
    {
      id: "alert-delhi",
      cityId: "new-delhi",
      location: "New Delhi, IN",
      aqi: 228,
      severity: "critical",
      pillClass: "aqi-purple",
      levelLabel: "Very Unhealthy",
      title: "High Particulate Smog Advisory (Sample)",
      message: "Sample PM2.5 reached 156.4 µg/m³ during morning inversion. Recommend N95 masks and indoor air filtration.",
      timestamp: "Sample Feed • 12 mins ago"
    },
    {
      id: "alert-jakarta",
      cityId: "jakarta",
      location: "Jakarta, ID",
      aqi: 172,
      severity: "critical",
      pillClass: "aqi-red",
      levelLabel: "Unhealthy",
      title: "Elevated Urban PM2.5 Warning (Sample)",
      message: "Sample AQI exceeded 150 across central corridor stations. Reduce outdoor workouts.",
      timestamp: "Sample Feed • 28 mins ago"
    },
    {
      id: "alert-la",
      cityId: "los-angeles",
      location: "Los Angeles, US",
      aqi: 124,
      severity: "advisory",
      pillClass: "aqi-orange",
      levelLabel: "Sensitive Groups",
      title: "Afternoon Ozone & Dust Advisory (Sample)",
      message: "Warm afternoon conditions raised sample AQI to 124. Sensitive groups should limit strenuous outdoor activity.",
      timestamp: "Sample Feed • 45 mins ago"
    },
    {
      id: "alert-blr",
      cityId: "bengaluru",
      location: "Bengaluru, IN",
      aqi: 78,
      severity: "advisory",
      pillClass: "aqi-yellow",
      levelLabel: "Moderate",
      title: "Morning Commute AQI Uptick (Sample)",
      message: "Moderate particulate levels recorded near Indiranagar station; expected to ease with afternoon breeze.",
      timestamp: "Sample Feed • 1 hour ago"
    }
  ];

  /**
   * Generates a deterministic sample dataset when a user searches for any custom city name
   * outside the built-in 7-city catalog, clearly marked as a simulated sample location.
   */
  function createCustomCitySample(rawName) {
    const cleanName = rawName.trim().replace(/\s+/g, " ");
    let hash = 0;
    for (let i = 0; i < cleanName.length; i++) {
      hash = (hash * 31 + cleanName.charCodeAt(i)) % 1000;
    }

    const aqi = 32 + (hash % 185); // Spans Good through Very Unhealthy
    const pm25 = Number((aqi * 0.42).toFixed(1));
    const pm10 = Number((pm25 * 1.85).toFixed(1));
    const tempC = 14 + (hash % 19);
    const humidity = 38 + (hash % 42);

    const hours = ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"];
    const trend24hAqi = hours.map((_, idx) => Math.max(18, Math.round(aqi + Math.sin(idx * 0.9) * 14)));
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const trend7dAqi = days.map((_, idx) => Math.max(20, Math.round(aqi + Math.cos(idx * 1.1) * 16)));

    return {
      id: "custom-" + cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      city: cleanName,
      country: "Sample",
      station: "Simulated Local Station (Sample Demo)",
      aqi,
      pm25,
      pm10,
      tempC,
      humidity,
      no2: 20 + (hash % 48),
      o3: 32 + (hash % 45),
      trend24h: {
        labels: hours,
        aqi: trend24hAqi,
        pm25: trend24hAqi.map((v) => Number((v * 0.41).toFixed(1))),
        pm10: trend24hAqi.map((v) => Number((v * 0.78).toFixed(1)))
      },
      trend7d: {
        labels: days,
        aqi: trend7dAqi,
        pm25: trend7dAqi.map((v) => Number((v * 0.41).toFixed(1))),
        pm10: trend7dAqi.map((v) => Number((v * 0.78).toFixed(1)))
      },
      forecast5d: [
        { day: "Tomorrow", date: "Day 1", aqi: Math.max(20, aqi - 6), pm25: Number(((aqi - 6) * 0.4).toFixed(1)), condition: "Partly Cloudy", trend: "Improving" },
        { day: "Day 2", date: "Day 2", aqi: Math.max(20, aqi - 12), pm25: Number(((aqi - 12) * 0.4).toFixed(1)), condition: "Light Breeze", trend: "Improving" },
        { day: "Day 3", date: "Day 3", aqi: aqi + 5, pm25: Number(((aqi + 5) * 0.4).toFixed(1)), condition: "Calm", trend: "Slight Rise" },
        { day: "Day 4", date: "Day 4", aqi: aqi + 9, pm25: Number(((aqi + 9) * 0.4).toFixed(1)), condition: "Hazy Sun", trend: "Slight Rise" },
        { day: "Day 5", date: "Day 5", aqi: Math.max(20, aqi - 4), pm25: Number(((aqi - 4) * 0.4).toFixed(1)), condition: "Mild Wind", trend: "Steady" }
      ],
      forecast24h: [
        { day: "+3 Hours", date: "Evening", aqi: aqi + 4, pm25: Number(((aqi + 4) * 0.4).toFixed(1)), condition: "Commute", trend: "Slight Rise" },
        { day: "+6 Hours", date: "Night", aqi: Math.max(20, aqi - 8), pm25: Number(((aqi - 8) * 0.4).toFixed(1)), condition: "Calm", trend: "Improving" },
        { day: "+12 Hours", date: "Morning", aqi: aqi + 2, pm25: Number(((aqi + 2) * 0.4).toFixed(1)), condition: "Morning Air", trend: "Steady" },
        { day: "+18 Hours", date: "Afternoon", aqi: Math.max(20, aqi - 5), pm25: Number(((aqi - 5) * 0.4).toFixed(1)), condition: "Breezy", trend: "Improving" },
        { day: "+24 Hours", date: "Next Day", aqi: Math.max(20, aqi - 6), pm25: Number(((aqi - 6) * 0.4).toFixed(1)), condition: "Partly Cloudy", trend: "Steady" }
      ]
    };
  }

  return {
    CITIES,
    HEALTH_GUIDANCE,
    INITIAL_ALERTS,
    getAqiMeta,
    createCustomCitySample
  };
})();
