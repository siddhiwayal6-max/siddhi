/**
 * AirAware – Main Application Controller
 * --------------------------------------------------------------------------
 * Connects UI controls, location search, dashboard rendering, charts,
 * health guidance, forecasts, and alert notifications.
 */

(function () {
  "use strict";

  const {
    CITIES,
    HEALTH_GUIDANCE,
    INITIAL_ALERTS,
    getAqiMeta,
    createCustomCitySample
  } = window.AirAwareData;

  const { renderTrendChart, renderPollutantChart } = window.AirAwareCharts;

  // Application State
  const state = {
    // Deep copy cities so simulated refresh edits stay isolated in memory
    cities: JSON.parse(JSON.stringify(CITIES)),
    activeCityId: "bengaluru",
    tempUnit: "C", // "C" or "F"
    chartRange: "24h", // "24h" or "7d"
    chartMetric: "aqi", // "aqi" or "pm"
    healthTab: "current", // "current" or tier key
    forecastView: "5day", // "5day" or "24hour"
    alertThreshold: 100,
    alertFilter: "all",
    alerts: JSON.parse(JSON.stringify(INITIAL_ALERTS)),
    lastUpdatedText: "Sample Feed"
  };

  // Helper: Get active city object
  function getActiveCity() {
    return state.cities.find((c) => c.id === state.activeCityId) || state.cities[0];
  }

  // Helper: Format temperature according to selected unit
  function formatTemp(tempC) {
    if (state.tempUnit === "F") {
      return Math.round((tempC * 9) / 5 + 32);
    }
    return Math.round(tempC);
  }

  // Helper: Return SVG icon markup for Health cards
  function getHealthIconSvg(iconName) {
    const icons = {
      run: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13" cy="4" r="2"/><path d="M7 21l3-6 3 2 2-5 4 2"/><path d="M5 12l4-3 4 1"/></svg>`,
      mask: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10c0-2 3-4 8-4s8 2 8 4v4c0 3.5-3.5 6-8 6s-8-2.5-8-6v-4z"/><path d="M4 11c-1.5 0-2 1-2 2s.5 2 2 2"/><path d="M20 11c1.5 0 2 1 2 2s-.5 2-2 2"/><path d="M9 13h6"/></svg>`,
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9 20v-6h6v6"/></svg>`,
      heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`
    };
    return icons[iconName] || icons.heart;
  }

  /* ========================================================================
     TOAST NOTIFICATIONS
     ======================================================================== */
  function showToast(title, message, variant = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${variant}`;
    toast.setAttribute("role", "status");

    toast.innerHTML = `
      <div>
        <strong>${escapeHtml(title)}</strong>
        <p>${escapeHtml(message)}</p>
      </div>
      <button type="button" class="toast-close" aria-label="Dismiss notification">&times;</button>
    `;

    const closeBtn = toast.querySelector(".toast-close");
    closeBtn.addEventListener("click", () => toast.remove());

    container.appendChild(toast);

    // Auto-dismiss after 5.5 seconds
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, 5500);
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  /* ========================================================================
     RENDERING FUNCTIONS
     ======================================================================== */
  function renderPresetChips() {
    const container = document.getElementById("preset-city-chips");
    if (!container) return;

    container.innerHTML = state.cities
      .slice(0, 7)
      .map((city) => {
        const meta = getAqiMeta(city.aqi);
        const isActive = city.id === state.activeCityId;
        return `
          <button
            type="button"
            class="city-chip ${isActive ? "active" : ""}"
            data-city-id="${escapeHtml(city.id)}"
            title="${escapeHtml(city.city)}: Sample AQI ${city.aqi} (${meta.shortLabel})"
          >
            <span class="chip-dot" style="background: ${meta.hex};"></span>
            ${escapeHtml(city.city)} (${city.aqi})
          </button>
        `;
      })
      .join("");
  }

  function renderHeroAndDashboard() {
    const city = getActiveCity();
    const meta = getAqiMeta(city.aqi);
    const displayTemp = formatTemp(city.tempC);
    const tempUnitText = `°${state.tempUnit}`;
    const cityDisplay = city.country === "Sample" ? city.city : `${city.city}, ${city.country}`;

    // Hero Snapshot Card
    document.getElementById("hero-city-name").textContent = cityDisplay;
    document.getElementById("hero-aqi-value").textContent = city.aqi;
    document.getElementById("hero-pm25").textContent = `${city.pm25} µg/m³`;
    document.getElementById("hero-pm10").textContent = `${city.pm10} µg/m³`;
    document.getElementById("hero-weather").textContent = `${displayTemp}${tempUnitText} • ${city.humidity}%`;

    const heroBadge = document.getElementById("hero-aqi-badge");
    heroBadge.textContent = meta.shortLabel;
    heroBadge.className = `aqi-pill ${meta.pillClass}`;

    const heroRing = document.getElementById("hero-aqi-circle");
    heroRing.className = `aqi-ring ${meta.pillClass}`;

    // Main Dashboard AQI Card
    const mainCard = document.getElementById("aqi-main-card");
    mainCard.className = `card aqi-hero-card ${meta.surfaceClass}`;

    document.getElementById("dash-city-title").textContent = cityDisplay;
    document.getElementById("dash-station-name").innerHTML = `${escapeHtml(city.station)} • <span id="dash-updated-time">${escapeHtml(state.lastUpdatedText)}</span>`;
    document.getElementById("dash-aqi-number").textContent = city.aqi;
    document.getElementById("dash-aqi-number").style.color = meta.hex;
    document.getElementById("dash-aqi-summary").textContent = meta.summary;

    const dashBadge = document.getElementById("dash-aqi-badge");
    dashBadge.textContent = meta.label;
    dashBadge.className = `aqi-pill ${meta.pillClass}`;

    document.getElementById("aqi-scale-marker").style.left = `${meta.scalePercent}%`;

    // 4 Metric Cards
    document.getElementById("dash-pm25").textContent = city.pm25;
    document.getElementById("pm25-bar").style.width = `${Math.min(100, Math.round((city.pm25 / 150) * 100))}%`;
    document.getElementById("pm25-status-tag").textContent =
      city.pm25 <= 12 ? "Low" : city.pm25 <= 35 ? "Moderate" : city.pm25 <= 55 ? "Elevated" : "High";

    document.getElementById("dash-pm10").textContent = city.pm10;
    document.getElementById("pm10-bar").style.width = `${Math.min(100, Math.round((city.pm10 / 220) * 100))}%`;
    document.getElementById("pm10-status-tag").textContent =
      city.pm10 <= 25 ? "Clean" : city.pm10 <= 54 ? "Fair" : city.pm10 <= 120 ? "Dusty" : "Heavy";

    document.getElementById("dash-temp").textContent = displayTemp;
    document.getElementById("dash-temp-unit").textContent = tempUnitText;
    document.getElementById("unit-label").textContent = tempUnitText;
    document.getElementById("temp-bar").style.width = `${Math.min(100, Math.max(10, Math.round(((city.tempC + 5) / 45) * 100)))}%`;
    document.getElementById("temp-status-tag").textContent =
      city.tempC < 15 ? "Cool" : city.tempC <= 25 ? "Mild" : "Warm";

    document.getElementById("dash-humidity").textContent = city.humidity;
    document.getElementById("humidity-bar").style.width = `${Math.min(100, city.humidity)}%`;
    document.getElementById("humidity-status-tag").textContent =
      city.humidity < 35 ? "Dry" : city.humidity <= 65 ? "Comfortable" : "Humid";

    // Section labels
    document.getElementById("trends-city-label").textContent = city.city;
    document.getElementById("forecast-city-label").textContent = city.city;
  }

  function renderHealthSection() {
    const city = getActiveCity();
    const activeTierKey = state.healthTab === "current" ? getAqiMeta(city.aqi).key : state.healthTab;
    const guidance = HEALTH_GUIDANCE[activeTierKey] || HEALTH_GUIDANCE.moderate;

    const banner = document.getElementById("health-banner");
    banner.className = `health-banner card ${guidance.surfaceClass}`;

    const badge = document.getElementById("health-banner-badge");
    badge.className = `aqi-pill ${guidance.pillClass}`;
    badge.textContent = guidance.badgeText;

    document.getElementById("health-banner-title").textContent = guidance.title;
    document.getElementById("health-banner-desc").textContent = guidance.description;

    const grid = document.getElementById("health-cards-grid");
    grid.innerHTML = guidance.cards
      .map(
        (item) => `
        <article class="card health-card">
          <div class="health-card-icon" aria-hidden="true">
            ${getHealthIconSvg(item.icon)}
          </div>
          <h4>${escapeHtml(item.title)}</h4>
          <p>${escapeHtml(item.text)}</p>
        </article>
      `
      )
      .join("");
  }

  function renderForecastSection() {
    const city = getActiveCity();
    const list = state.forecastView === "24hour" ? city.forecast24h : city.forecast5d;
    const grid = document.getElementById("forecast-cards-grid");

    grid.innerHTML = list
      .map((item) => {
        const meta = getAqiMeta(item.aqi);
        return `
          <article class="card forecast-card ${meta.surfaceClass}">
            <div class="forecast-day-row">
              <span class="forecast-day">${escapeHtml(item.day)}</span>
              <span class="forecast-date">${escapeHtml(item.date)}</span>
            </div>
            <div class="forecast-aqi-row">
              <span class="forecast-aqi-val" style="color: ${meta.hex};">${item.aqi}</span>
              <span class="aqi-pill ${meta.pillClass}">${meta.shortLabel}</span>
            </div>
            <div class="forecast-meta">
              <span>Est. PM2.5: <strong>${item.pm25} µg/m³</strong></span>
              <span>Weather: ${escapeHtml(item.condition)}</span>
            </div>
            <span class="forecast-trend">Trend: ${escapeHtml(item.trend)}</span>
          </article>
        `;
      })
      .join("");
  }

  function renderAlertsSection() {
    const listEl = document.getElementById("alert-feed-list");
    const countBadge = document.getElementById("nav-alert-count");
    const showSensitive = document.getElementById("sensitive-advisory-toggle").checked;

    const filtered = state.alerts.filter((alert) => {
      if (!showSensitive && alert.severity === "advisory") return false;
      if (state.alertFilter === "all") return true;
      return alert.severity === state.alertFilter;
    });

    countBadge.textContent = String(state.alerts.length);
    countBadge.style.display = state.alerts.length > 0 ? "inline-flex" : "none";

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="empty-alerts">
          <p>No active sample alerts match your current filter.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (alert) => `
        <article class="alert-item">
          <div class="alert-item-main">
            <span class="aqi-pill ${alert.pillClass}">AQI ${alert.aqi} • ${escapeHtml(alert.levelLabel)}</span>
            <h4>${escapeHtml(alert.location)} — ${escapeHtml(alert.title)}</h4>
            <p>${escapeHtml(alert.message)}</p>
            <span class="alert-meta">${escapeHtml(alert.timestamp)}</span>
          </div>
          <button
            type="button"
            class="dismiss-btn"
            data-dismiss-alert="${escapeHtml(alert.id)}"
            aria-label="Dismiss alert for ${escapeHtml(alert.location)}"
          >
            Dismiss
          </button>
        </article>
      `
      )
      .join("");
  }

  function renderCharts() {
    const city = getActiveCity();
    renderTrendChart(city, state.chartRange, state.chartMetric);
    renderPollutantChart(city);
  }

  function renderAll() {
    renderPresetChips();
    renderHeroAndDashboard();
    renderCharts();
    renderHealthSection();
    renderForecastSection();
    renderAlertsSection();
  }

  /* ========================================================================
     THRESHOLD ALERT CHECKING
     ======================================================================== */
  function checkCityThreshold(showSafeToast) {
    const city = getActiveCity();
    const meta = getAqiMeta(city.aqi);

    if (city.aqi >= state.alertThreshold) {
      const variant =
        meta.key === "very-unhealthy"
          ? "purple"
          : meta.key === "unhealthy"
          ? "danger"
          : "warning";

      showToast(
        `Air Quality Alert: ${city.city}`,
        `Sample AQI is ${city.aqi} (${meta.shortLabel}), exceeding your ${state.alertThreshold} AQI threshold.`,
        variant
      );
    } else if (showSafeToast) {
      showToast(
        `Threshold Check Passed: ${city.city}`,
        `Sample AQI is ${city.aqi} (${meta.shortLabel}), below your ${state.alertThreshold} AQI alert threshold.`,
        "good"
      );
    }
  }

  function selectCity(cityId, notifyOnSwitch = true) {
    state.activeCityId = cityId;
    renderAll();

    const autoNotify = document.getElementById("auto-notify-toggle").checked;
    if (notifyOnSwitch && autoNotify) {
      const city = getActiveCity();
      if (city.aqi >= state.alertThreshold) {
        checkCityThreshold(false);
      }
    }
  }

  /* ========================================================================
     LOCATION SEARCH & AUTOCOMPLETE
     ======================================================================== */
  function setupLocationSearch() {
    const form = document.getElementById("location-search-form");
    const input = document.getElementById("location-search-input");
    const clearBtn = document.getElementById("clear-search-btn");
    const suggestionsEl = document.getElementById("search-suggestions");
    const feedbackEl = document.getElementById("search-feedback");

    function updateSuggestions(query) {
      const trimmed = query.trim().toLowerCase();
      clearBtn.hidden = query.length === 0;

      if (!trimmed) {
        suggestionsEl.hidden = true;
        suggestionsEl.innerHTML = "";
        return;
      }

      const matches = state.cities.filter(
        (c) =>
          c.city.toLowerCase().includes(trimmed) ||
          c.country.toLowerCase().includes(trimmed)
      );

      let html = matches
        .map((c) => {
          const meta = getAqiMeta(c.aqi);
          return `
            <li class="suggestion-item" role="option" data-suggest-id="${escapeHtml(c.id)}">
              <span><strong>${escapeHtml(c.city)}</strong>, ${escapeHtml(c.country)}</span>
              <span class="aqi-pill ${meta.pillClass}">AQI ${c.aqi}</span>
            </li>
          `;
        })
        .join("");

      if (matches.length === 0) {
        html = `
          <li class="suggestion-item" role="option" data-custom-city="${escapeHtml(query.trim())}">
            <span>Generate sample demo profile for "<strong>${escapeHtml(query.trim())}</strong>"</span>
            <span class="aqi-pill aqi-green">Simulate</span>
          </li>
        `;
      }

      suggestionsEl.innerHTML = html;
      suggestionsEl.hidden = false;
    }

    input.addEventListener("input", () => {
      feedbackEl.textContent = "";
      updateSuggestions(input.value);
    });

    clearBtn.addEventListener("click", () => {
      input.value = "";
      clearBtn.hidden = true;
      suggestionsEl.hidden = true;
      feedbackEl.textContent = "";
      input.focus();
    });

    suggestionsEl.addEventListener("click", (e) => {
      const item = e.target.closest(".suggestion-item");
      if (!item) return;

      if (item.dataset.suggestId) {
        const chosen = state.cities.find((c) => c.id === item.dataset.suggestId);
        if (chosen) {
          input.value = chosen.city;
          suggestionsEl.hidden = true;
          feedbackEl.textContent = `Showing sample monitoring data for ${chosen.city}, ${chosen.country}.`;
          selectCity(chosen.id);
        }
      } else if (item.dataset.customCity) {
        handleCustomCity(item.dataset.customCity);
      }
    });

    function handleCustomCity(rawName) {
      const existing = state.cities.find(
        (c) => c.city.toLowerCase() === rawName.toLowerCase()
      );
      if (existing) {
        suggestionsEl.hidden = true;
        feedbackEl.textContent = `Loaded sample station for ${existing.city}, ${existing.country}.`;
        selectCity(existing.id);
        return;
      }

      const customCity = createCustomCitySample(rawName);
      state.cities.push(customCity);
      suggestionsEl.hidden = true;
      feedbackEl.textContent = `Generated a simulated sample profile for "${customCity.city}" (demonstration data).`;
      selectCity(customCity.id);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const query = input.value.trim();

      if (!query) {
        feedbackEl.textContent = "Please enter a city name or select one of the quick stations below.";
        input.focus();
        return;
      }

      const exactMatch = state.cities.find(
        (c) =>
          c.city.toLowerCase() === query.toLowerCase() ||
          `${c.city}, ${c.country}`.toLowerCase() === query.toLowerCase()
      );

      if (exactMatch) {
        suggestionsEl.hidden = true;
        feedbackEl.textContent = `Showing sample data for ${exactMatch.city}, ${exactMatch.country}.`;
        selectCity(exactMatch.id);
        return;
      }

      const partialMatch = state.cities.find((c) =>
        c.city.toLowerCase().includes(query.toLowerCase())
      );

      if (partialMatch) {
        input.value = partialMatch.city;
        suggestionsEl.hidden = true;
        feedbackEl.textContent = `Matched "${partialMatch.city}, ${partialMatch.country}" from sample stations.`;
        selectCity(partialMatch.id);
        return;
      }

      handleCustomCity(query);
    });

    // Close suggestions when clicking outside
    document.addEventListener("click", (e) => {
      if (!form.contains(e.target)) {
        suggestionsEl.hidden = true;
      }
    });
  }

  /* ========================================================================
     EVENT WIRING
     ======================================================================== */
  function setupEventListeners() {
    // Mobile menu toggle
    const menuBtn = document.getElementById("mobile-menu-btn");
    const navLinks = document.getElementById("nav-links");

    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.addEventListener("click", (e) => {
      const link = e.target.closest(".nav-link");
      if (!link) return;
      document.querySelectorAll(".nav-link").forEach((el) => el.classList.remove("active"));
      link.classList.add("active");
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });

    // Quick preset city chips
    document.getElementById("preset-city-chips").addEventListener("click", (e) => {
      const chip = e.target.closest(".city-chip");
      if (!chip) return;
      document.getElementById("search-feedback").textContent = "";
      selectCity(chip.dataset.cityId);
    });

    // Temperature unit toggle
    document.getElementById("unit-toggle-btn").addEventListener("click", () => {
      state.tempUnit = state.tempUnit === "C" ? "F" : "C";
      renderHeroAndDashboard();
    });

    // Simulate reading refresh
    document.getElementById("simulate-refresh-btn").addEventListener("click", () => {
      const city = getActiveCity();
      const deltaAqi = Math.floor(Math.random() * 11) - 5; // -5 to +5
      city.aqi = Math.max(12, Math.min(320, city.aqi + deltaAqi));
      city.pm25 = Number(Math.max(3, city.pm25 + deltaAqi * 0.45).toFixed(1));
      city.pm10 = Number(Math.max(8, city.pm10 + deltaAqi * 0.7).toFixed(1));
      city.tempC = Math.max(2, Math.min(44, city.tempC + (Math.random() > 0.5 ? 1 : -1)));
      city.humidity = Math.max(20, Math.min(95, city.humidity + (Math.random() > 0.5 ? 2 : -2)));

      // Update latest point in 24h & 7d sample arrays
      city.trend24h.aqi[city.trend24h.aqi.length - 1] = city.aqi;
      city.trend24h.pm25[city.trend24h.pm25.length - 1] = city.pm25;
      city.trend24h.pm10[city.trend24h.pm10.length - 1] = city.pm10;

      const now = new Date();
      state.lastUpdatedText = `Simulated at ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;

      renderAll();
      showToast(
        "Sample Reading Refreshed",
        `Updated simulated dataset for ${city.city} (AQI ${city.aqi}).`,
        "info"
      );
    });

    // Chart timeframe & metric buttons
    document.querySelectorAll("[data-range]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-range]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.chartRange = btn.dataset.range;
        renderCharts();
      });
    });

    document.querySelectorAll("[data-metric]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-metric]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.chartMetric = btn.dataset.metric;
        renderCharts();
      });
    });

    // Health level tabs
    document.querySelectorAll("[data-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-level]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.healthTab = btn.dataset.level;
        renderHealthSection();
      });
    });

    // Forecast view toggle
    document.querySelectorAll("[data-forecast-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-forecast-view]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.forecastView = btn.dataset.forecastView;
        renderForecastSection();
      });
    });

    // Alert threshold slider
    const slider = document.getElementById("threshold-slider");
    const thresholdBadge = document.getElementById("threshold-value-badge");

    slider.addEventListener("input", () => {
      state.alertThreshold = Number(slider.value);
      const meta = getAqiMeta(state.alertThreshold);
      thresholdBadge.textContent = `${state.alertThreshold} AQI`;
      thresholdBadge.className = `aqi-pill ${meta.pillClass}`;
    });

    document.getElementById("sensitive-advisory-toggle").addEventListener("change", () => {
      renderAlertsSection();
    });

    document.getElementById("test-alert-btn").addEventListener("click", () => {
      const city = getActiveCity();
      showToast(
        "Test Pollution Notification",
        `Alert demo active for ${city.city}. Notifications trigger when sample AQI ≥ ${state.alertThreshold}.`,
        "warning"
      );
    });

    document.getElementById("check-city-alert-btn").addEventListener("click", () => {
      checkCityThreshold(true);
    });

    // Alert filters & dismiss
    document.querySelectorAll("[data-alert-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-alert-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.alertFilter = btn.dataset.alertFilter;
        renderAlertsSection();
      });
    });

    document.getElementById("alert-feed-list").addEventListener("click", (e) => {
      const dismissBtn = e.target.closest("[data-dismiss-alert]");
      if (!dismissBtn) return;
      const alertId = dismissBtn.dataset.dismissAlert;
      state.alerts = state.alerts.filter((a) => a.id !== alertId);
      renderAlertsSection();
    });

    document.getElementById("reset-alerts-btn").addEventListener("click", () => {
      state.alerts = JSON.parse(JSON.stringify(INITIAL_ALERTS));
      state.alertFilter = "all";
      document.querySelectorAll("[data-alert-filter]").forEach((b) => b.classList.remove("active"));
      document.querySelector('[data-alert-filter="all"]').classList.add("active");
      renderAlertsSection();
    });

    // Keep charts crisp and properly fitted on viewport resize
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        renderCharts();
      }, 150);
    });
  }

  /* ========================================================================
     INITIALIZE ON DOM READY
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    setupLocationSearch();
    setupEventListeners();
    renderAll();
  });
})();
