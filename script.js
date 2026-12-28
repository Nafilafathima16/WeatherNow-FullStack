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

    return await response.json();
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

// Week 4 elements
const saveCityButton = document.getElementById("save-city");
const savedCitiesList = document.getElementById("saved-cities-list");

let isCelsius = true;
let lastWeatherData = null;
let currentCity = null;
let savedCities = [];

// Read data from localStorage
function readStorage(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (error) {
        return fallback;
    }
}

// Load saved preferences
const storedCities = readStorage("savedCities", []);
savedCities = Array.isArray(storedCities) ? storedCities : [];

isCelsius = readStorage("isCelsius", true) !== false;

// Display current weather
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

// Display 7-day forecast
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

// Compare cities using coordinates
function sameCity(a, b) {
    return a.latitude === b.latitude &&
           a.longitude === b.longitude;
}

// Display saved city chips
function displaySavedCities() {
    savedCitiesList.innerHTML = "";

    if (savedCities.length === 0) {
        savedCitiesList.textContent = "No saved cities yet.";
        return;
    }

    savedCities.forEach(function(city, index) {
        const chip = document.createElement("div");
        chip.className = "city-chip";

        const cityButton = document.createElement("button");
        cityButton.textContent = city.name;
        cityButton.type = "button";

        cityButton.addEventListener("click", function() {
            loadCityWeather(city);
        });

        const removeButton = document.createElement("button");
        removeButton.textContent = "×";
        removeButton.type = "button";
        removeButton.setAttribute("aria-label", "Remove " + city.name);

        removeButton.addEventListener("click", function() {
            savedCities.splice(index, 1);

            localStorage.setItem(
                "savedCities", JSON.stringify(savedCities)
            );

            displaySavedCities();
        });

        chip.appendChild(cityButton);
        chip.appendChild(removeButton);
        savedCitiesList.appendChild(chip);
    });
}

// Save current city
saveCityButton.addEventListener("click", function() {
    if (!currentCity) {
        return;
    }

    const exists = savedCities.some(function(city) {
        return sameCity(city, currentCity);
    });

    if (exists) {
        errorMessage.textContent = "City already saved!";
        return;
    }

    savedCities.push(currentCity);

    localStorage.setItem(
        "savedCities", JSON.stringify(savedCities)
    );

    displaySavedCities();

    errorMessage.textContent = "City saved successfully!";
});

// Load weather using stored coordinates
async function loadCityWeather(city) {
    try {
        errorMessage.textContent = "Loading...";

        const data = await getWeather(
            city.latitude, city.longitude
        );

        currentCity = city;
        lastWeatherData = data;

        displayWeather(city.name, data);
        displayForecast(data);

        localStorage.setItem(
            "lastCity", JSON.stringify(city)
        );

        errorMessage.textContent = "";

    } catch (error) {
        errorMessage.textContent =
            "Unable to load weather. Try again.";
    }
}

// City search
searchForm.addEventListener("submit", async function(event) {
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

        const cityData = {
            name: location.name,
            latitude: location.latitude,
            longitude: location.longitude
        };

        await loadCityWeather(cityData);

    } catch (error) {
        errorMessage.textContent =
            "Unable to load weather. Try again.";
    }
});

// Celsius and Fahrenheit toggle
unitToggle.addEventListener("click", function() {
    if (!lastWeatherData) {
        return;
    }

    isCelsius = !isCelsius;

    localStorage.setItem("isCelsius", JSON.stringify(isCelsius));

    displayWeather(currentCity.name, lastWeatherData);
    displayForecast(lastWeatherData);
});

// Load last city or default city
async function loadDefaultWeather() {
    displaySavedCities();

    const lastCity = readStorage("lastCity", null);

    if (lastCity && lastCity.name &&
        Number.isFinite(lastCity.latitude) &&
        Number.isFinite(lastCity.longitude)) {

        await loadCityWeather(lastCity);
        return;
    }

    try {
        errorMessage.textContent = "Loading...";

        const location = await getCoordinates("Coimbatore");

        if (location) {
            await loadCityWeather({
                name: location.name,
                latitude: location.latitude,
                longitude: location.longitude
            });
        }

    } catch (error) {
        errorMessage.textContent = "Unable to load weather.";
    }
}

loadDefaultWeather();