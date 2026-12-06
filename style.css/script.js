
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");
const forecastCards = document.getElementById("forecastCards");

// Weather condition descriptions
function getWeatherDescription(code) {
    const conditions = {
        0: "Clear Sky ☀️",
        1: "Mainly Clear 🌤️",
        2: "Partly Cloudy ⛅",
        3: "Cloudy ☁️",
        45: "Foggy 🌫️",
        48: "Foggy 🌫️",
        51: "Light Drizzle 🌦️",
        53: "Drizzle 🌦️",
        55: "Heavy Drizzle 🌧️",
        61: "Light Rain 🌧️",
        63: "Moderate Rain 🌧️",
        65: "Heavy Rain 🌧️",
        71: "Light Snow ❄️",
        73: "Snowfall ❄️",
        75: "Heavy Snow ❄️",
        80: "Rain Showers 🌦️",
        81: "Rain Showers 🌧️",
        82: "Heavy Rain Showers 🌧️",
        95: "Thunderstorm ⛈️",
        96: "Thunderstorm with Hail ⛈️",
        99: "Heavy Thunderstorm ⛈️"
    };

    return conditions[code] || "Weather information unavailable";
}

// Weather icons
function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code === 1) return "🌤️";
    if (code === 2) return "⛅";
    if (code === 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code >= 95) return "⛈️";
    return "🌡️";
}

// Main weather search function
async function searchWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        weatherResult.textContent = "Please enter a city name.";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    weatherResult.innerHTML = "<p>Getting weather information...</p>";
    forecastCards.innerHTML = "<p>Loading forecast...</p>";

    try {
        // Step 1: Find city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("City search failed. Please try again.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Check the spelling.");
        }

        const place = geoData.results[0];

        // Step 2: Get current weather and daily forecast together
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather data could not be loaded.");
        }

        const data = await weatherResponse.json();

        if (!data.current || !data.daily || !data.daily.time) {
            throw new Error("Weather information is incomplete.");
        }

        const current = data.current;

        // Step 3: Display current weather
        weatherResult.innerHTML = `
            <div class="weather-card">
                <h2>${place.name}, ${place.country}</h2>
                <h1>${current.temperature_2m}°C</h1>
                <h3>${getWeatherDescription(current.weather_code)}</h3>

                <div class="weather-details">
                    <p>🌡️ Feels Like: ${current.apparent_temperature}°C</p>
                    <p>💧 Humidity: ${current.relative_humidity_2m}%</p>
                    <p>🌧️ Precipitation: ${current.precipitation} mm</p>
                    <p>💨 Wind Speed: ${current.wind_speed_10m} km/h</p>
                </div>

                <small>Weather data provided by Open-Meteo</small>
            </div>
        `;

        // Step 4: Display five-day forecast
        forecastCards.innerHTML = data.daily.time.map((date, i) => {
            const day = new Date(date + "T00:00:00")
                .toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "numeric",
                    month: "short"
                });

            const code = data.daily.weather_code[i];

            return `
                <div style="
                    background:#26364b;
                    padding:18px 10px;
                    border-radius:12px;
                    color:white;
                    text-align:center;
                ">
                    <h3>${day}</h3>
                    <div style="font-size:30px;">
                        ${getWeatherIcon(code)}
                    </div>
                    <p>${getWeatherDescription(code)}</p>
                    <p>Max: ${data.daily.temperature_2m_max[i]}°C</p>
                    <p>Min: ${data.daily.temperature_2m_min[i]}°C</p>
                </div>
            `;
        }).join("");

    } catch (error) {
        weatherResult.innerHTML = `
            <p style="color:#ff7777;">
                ${error.message}
            </p>
        `;

        forecastCards.innerHTML =
            "<p>Forecast unavailable. Please try again.</p>";

    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search Weather";
    }
}

// Search button event
searchBtn.addEventListener("click", searchWeather);

// Enter key event
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});


// ===== WEATHER ALERT SETTINGS =====

const saveAlertBtn = document.getElementById("saveAlertBtn");

if (saveAlertBtn) {
    saveAlertBtn.addEventListener("click", function () {

        const city = document.getElementById("alertCity").value.trim();
        const email = document.getElementById("alertEmail").value.trim();
        const temperature = document.getElementById("temperatureLimit").value.trim();
        const alertMessage = document.getElementById("alertMessage");

        if (!city || !email || temperature === "") {
            alertMessage.textContent = "Please fill all fields.";
            return;
        }

        if (!document.getElementById("alertEmail").checkValidity()) {
            alertMessage.textContent = "Please enter a valid email address.";
            return;
        }

        const alertSettings = {
            city: city,
            email: email,
            temperature: Number(temperature)
        };

        localStorage.setItem(
            "weatherAlertSettings",
            JSON.stringify(alertSettings)
        );

        alertMessage.textContent = "Alert settings saved successfully!";
    });
}