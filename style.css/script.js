
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");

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


async function searchWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        weatherResult.textContent = "Please enter a city name.";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";
    weatherResult.textContent = "Getting weather data...";

    const forecastCards = document.getElementById("forecastCards");

    try {
        // Step 1: Find city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Could not find city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please check the spelling.");
        }

        const place = geoData.results[0];

        // Step 2: Get current weather
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather data could not be loaded.");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        // Step 3: Show current weather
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

        // Step 4: Get 5-day forecast
        forecastCards.innerHTML = "<p>Loading forecast...</p>";

        const forecastURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const forecastResponse = await fetch(forecastURL);

        if (!forecastResponse.ok) {
            throw new Error("Forecast could not be loaded.");
        }

        const forecastData = await forecastResponse.json();


if (!forecastData.daily || !forecastData.daily.time) {
    throw new Error("Forecast data is missing.");
}


        // Step 5: Display forecast cards
        const icons = {
            0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
            45: "🌫️", 48: "🌫️",
            51: "🌦️", 53: "🌦️", 55: "🌧️",
            61: "🌧️", 63: "🌧️", 65: "🌧️",
            71: "🌨️", 73: "❄️", 75: "❄️",
            80: "🌦️", 81: "🌧️", 82: "🌧️",
            95: "⛈️", 96: "⛈️", 99: "⛈️"
        };

        forecastCards.innerHTML = forecastData.daily.time.map((date, i) => {
            const day = new Date(date + "T00:00:00")
                .toLocaleDateString("en-IN", { weekday: "short" });

            const code = forecastData.daily.weather_code[i];

            return `
                <div style="background:#26364b; padding:18px 10px; border-radius:12px; color:white;">
                    <h3>${day}</h3>
                    <div style="font-size:30px;">${icons[code] || "🌡️"}</div>
                    <p>${getWeatherDescription(code)}</p>
                    <p>Max: ${forecastData.daily.temperature_2m_max[i]}°C</p>
                    <p>Min: ${forecastData.daily.temperature_2m_min[i]}°C</p>
                </div>
            `;
        }).join("");

    } catch (error) {
        weatherResult.textContent = error.message;
        forecastCards.innerHTML = "<p>Forecast unavailable. Try again.</p>";

    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}


// Button click
searchBtn.addEventListener("click", searchWeather);

// Press Enter to search
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          