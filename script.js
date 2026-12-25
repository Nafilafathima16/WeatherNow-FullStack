function getWeatherEmoji(code) {
    if (code === 0) {
        return "☀️";
    } else if (code <= 2) {
        return "⛅";
    } else if (code === 3) {
        return "☁️";
    } else if (code >= 51 && code <= 67) {
        return "🌧️";
    } else if (code >= 71 && code <= 77) {
        return "❄️";
    } else if (code >= 80 && code <= 82) {
        return "🌧️";
    } else if (code >= 95) {
        return "⛈️";
    } else {
        return "🌤️";
    }
}

async function getCoordinates(city) {
    const url = "https://geocoding-api.open-meteo.com/v1/search?name="
        + encodeURIComponent(city) + "&count=1";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Network error");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        return null;
    }

    return data.results[0];
}

async function getWeather(lat, lon) {
    const url = "https://api.open-meteo.com/v1/forecast"
        + "?latitude=" + lat
        + "&longitude=" + lon
        + "&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m"
        + "&daily=weather_code,temperature_2m_max,temperature_2m_min"
        + "&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Network error");
    }

    const data = await response.json();

    return data;
}

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city");
const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const errorMessage = document.getElementById("error-message");
const unitToggle = document.getElementById("unit-toggle");
const forecastContainer = document.querySelector(".forecast-container");

let isCelsius = true;
let lastWeatherData = null;

function displayWeather(city, data) {
    cityName.textContent = city;

    let temp = data.current.temperature_2m;

    if (isCelsius) {
        temperature.textContent = temp + "°C";
    } else {
        temperature.textContent =
            (temp * 9/5 + 32).toFixed(1) + "°F";
    }

    condition.textContent =
        getWeatherEmoji(data.current.weather_code);

    humidity.textContent =
        "Humidity: " + data.current.relative_humidity_2m + "%";

    windSpeed.textContent =
        "Wind Speed: " + data.current.wind_speed_10m + " km/h";
}
function displayForecast(data) {
    forecastContainer.innerHTML = "";

    for (let i = 0; i < 7; i++) {
        const date = data.daily.time[i];

        const day = new Date(date + "T00:00:00")
            .toLocaleDateString("en-US", {
                weekday: "long"
            });

        let max = data.daily.temperature_2m_max[i];
        let min = data.daily.temperature_2m_min[i];
        const emoji = getWeatherEmoji(data.daily.weather_code[i]);
        const unit = isCelsius ? "°C" : "°F";

        if (!isCelsius) {
            max = (max * 9/5 + 32).toFixed(1);
            min = (min * 9/5 + 32).toFixed(1);
        }

        forecastContainer.innerHTML += `
            <div class="forecast-card">
                <h3>${day}</h3>
                <p>${date}</p>
                <p class="forecast-emoji">${emoji}</p>
                <p>Max: ${max}${unit}</p>
                <p>Min: ${min}${unit}</p>
            </div>
        `;
    }
}

searchForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const city = cityInput.value.trim();
    errorMessage.textContent = "";

    if (city === "") {
        errorMessage.textContent = "Enter a city name";
        return;
    }

    try {
        errorMessage.textContent = "Loading...";

        const location = await getCoordinates(city);

        if (!location) {
            errorMessage.textContent = "City not found";
            return;
        }

        const data = await getWeather(
            location.latitude, location.longitude
        );

        lastWeatherData = data;

        displayWeather(location.name, data);
        displayForecast(data);

        errorMessage.textContent = "";
    } catch (error) {
        errorMessage.textContent = "Unable to load weather. Try again.";
    }
});

unitToggle.addEventListener("click", function () {
    if (!lastWeatherData) {
        return;
    }

    isCelsius = !isCelsius;

    displayWeather(cityName.textContent, lastWeatherData);
    displayForecast(lastWeatherData);
});

async function loadDefaultWeather() {
    try {
        errorMessage.textContent = "Loading...";

        const location = await getCoordinates("Coimbatore");

        if (location) {
            const data = await getWeather(
                location.latitude, location.longitude
            );

            lastWeatherData = data;

            displayWeather(location.name, data);
            displayForecast(data);
        }

        errorMessage.textContent = "";
    } catch (error) {
        errorMessage.textContent = "Unable to load weather.";
    }
}

loadDefaultWeather();