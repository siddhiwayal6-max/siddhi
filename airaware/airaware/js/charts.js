/**
 * AirAware – Interactive Charts Module (Chart.js + Offline Canvas Fallback)
 * --------------------------------------------------------------------------
 * Renders and updates:
 *  1) Pollution Trend Line Chart (24h / 7d, AQI / PM2.5 & PM10)
 *  2) Pollutant Composition Bar Chart (PM2.5, PM10, NO2, O3)
 */

window.AirAwareCharts = (function () {
  "use strict";

  let trendChartInstance = null;
  let pollutantChartInstance = null;

  /**
   * Draws a simple fallback line chart onto a 2D canvas if Chart.js CDN is offline.
   */
  function drawFallbackLineChart(canvas, labels, datasets) {
    const parent = canvas.parentElement;
    const width = Math.max(240, (parent ? parent.clientWidth : 600) || 600);
    const height = Math.max(200, (parent ? parent.clientHeight : 300) || 300);
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 32, right: 20, bottom: 34, left: 42 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const allValues = datasets.flatMap((d) => d.data);
    const maxVal = Math.max(10, ...allValues) * 1.15;

    // Top legend
    ctx.font = "600 11px Inter, sans-serif";
    let legendX = pad.left;
    datasets.forEach((ds) => {
      ctx.fillStyle = ds.borderColor || "#0284c7";
      ctx.fillRect(legendX, 8, 10, 10);
      ctx.fillStyle = "#334155";
      ctx.textAlign = "left";
      ctx.fillText(ds.label || "", legendX + 14, 17);
      legendX += ctx.measureText(ds.label || "").width + 32;
    });

    // Grid lines
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "left";

    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (plotH * i) / 4;
      const val = Math.round(maxVal - (maxVal * i) / 4);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillText(String(val), 4, y + 4);
    }

    // Plot each dataset
    datasets.forEach((ds) => {
      const pts = ds.data.map((val, idx) => {
        const x = pad.left + (plotW * idx) / Math.max(1, labels.length - 1);
        const y = pad.top + plotH - (val / maxVal) * plotH;
        return { x, y };
      });

      ctx.strokeStyle = ds.borderColor || "#0284c7";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      pts.forEach((p, idx) => {
        const pointColor = Array.isArray(ds.pointBackgroundColor)
          ? ds.pointBackgroundColor[idx]
          : ds.borderColor || "#0284c7";
        ctx.fillStyle = pointColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // X-axis labels
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "center";
    labels.forEach((lbl, idx) => {
      const x = pad.left + (plotW * idx) / Math.max(1, labels.length - 1);
      ctx.fillText(lbl, x, height - 10);
    });
  }

  /**
   * Draws a simple fallback bar chart if Chart.js CDN is offline.
   */
  function drawFallbackBarChart(canvas, labels, values, colors) {
    const parent = canvas.parentElement;
    const width = Math.max(220, (parent ? parent.clientWidth : 400) || 400);
    const height = Math.max(200, (parent ? parent.clientHeight : 300) || 300);
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 26, right: 16, bottom: 38, left: 38 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(20, ...values) * 1.18;
    const barSlot = plotW / labels.length;
    const barW = Math.min(48, barSlot * 0.56);

    ctx.font = "11px Inter, sans-serif";
    labels.forEach((lbl, idx) => {
      const barH = (values[idx] / maxVal) * plotH;
      const x = pad.left + barSlot * idx + (barSlot - barW) / 2;
      const y = pad.top + plotH - barH;

      ctx.fillStyle = colors[idx] || "#10b981";
      ctx.fillRect(x, y, barW, barH);

      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.fillText(String(values[idx]), x + barW / 2, y - 6);

      ctx.fillStyle = "#64748b";
      ctx.fillText(lbl, x + barW / 2, height - 12);
    });
  }

  /**
   * Renders or updates the main pollution trend chart.
   */
  function renderTrendChart(cityData, range, metric) {
    const canvas = document.getElementById("trendChart");
    if (!canvas) return;

    const series = range === "7d" ? cityData.trend7d : cityData.trend24h;
    const aqiMeta = window.AirAwareData.getAqiMeta(cityData.aqi);

    let datasets = [];
    if (metric === "pm") {
      datasets = [
        {
          label: "PM2.5 (µg/m³)",
          data: series.pm25,
          borderColor: "#0284c7",
          backgroundColor: "rgba(2, 132, 199, 0.14)",
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6
        },
        {
          label: "PM10 (µg/m³)",
          data: series.pm10,
          borderColor: "#10b981",
          backgroundColor: "rgba(16, 185, 129, 0.10)",
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6
        }
      ];
    } else {
      const pointColors = series.aqi.map((val) => window.AirAwareData.getAqiMeta(val).hex);
      datasets = [
        {
          label: "Sample AQI (US)",
          data: series.aqi,
          borderColor: aqiMeta.hex,
          backgroundColor: aqiMeta.hex + "20",
          pointBackgroundColor: pointColors,
          pointBorderColor: "#ffffff",
          pointBorderWidth: 1.5,
          borderWidth: 3,
          tension: 0.35,
          fill: true,
          pointRadius: 5,
          pointHoverRadius: 7
        }
      ];
    }

    // Use Chart.js when loaded, otherwise draw crisp offline canvas fallback
    if (typeof window.Chart === "undefined") {
      drawFallbackLineChart(canvas, series.labels, datasets);
      return;
    }

    if (trendChartInstance) {
      trendChartInstance.destroy();
    }

    trendChartInstance = new window.Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels: series.labels,
        datasets: datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false
        },
        plugins: {
          legend: {
            display: true,
            position: "top",
            labels: {
              usePointStyle: true,
              boxWidth: 8,
              font: { family: "Inter, sans-serif", size: 12, weight: "600" }
            }
          },
          tooltip: {
            backgroundColor: "#0f172a",
            padding: 10,
            cornerRadius: 8
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#64748b", font: { size: 11 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: "#e2e8f0" },
            ticks: { color: "#64748b", font: { size: 11 } }
          }
        }
      }
    });
  }

  /**
   * Renders or updates the Pollutant Composition bar chart.
   */
  function renderPollutantChart(cityData) {
    const canvas = document.getElementById("pollutantChart");
    if (!canvas) return;

    const labels = ["PM2.5", "PM10", "NO₂", "O₃"];
    const values = [cityData.pm25, cityData.pm10, cityData.no2, cityData.o3];
    const colors = ["#0284c7", "#10b981", "#f59e0b", "#6366f1"];

    if (typeof window.Chart === "undefined") {
      drawFallbackBarChart(canvas, labels, values, colors);
      return;
    }

    if (pollutantChartInstance) {
      pollutantChartInstance.destroy();
    }

    pollutantChartInstance = new window.Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Sample Concentration (µg/m³)",
            data: values,
            backgroundColor: colors,
            borderRadius: 8,
            maxBarThickness: 46
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0f172a",
            padding: 10,
            cornerRadius: 8
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#475569", font: { weight: "600", size: 12 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: "#e2e8f0" },
            ticks: { color: "#64748b", font: { size: 11 } }
          }
        }
      }
    });
  }

  return {
    renderTrendChart,
    renderPollutantChart
  };
})();
