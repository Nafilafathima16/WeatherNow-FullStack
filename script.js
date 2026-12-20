const sampleWeather = {
    current: {
        city: "Coimbatore",
        temperature: 30,
        condition: "Sunny",
        humidity: 65,
        windSpeed: 12
    },
    daily: [
        { day: "Monday", emoji: "☀️", max: 32, min: 24 },
        { day: "Tuesday", emoji: "☁️", max: 30, min: 23 },
        { day: "Wednesday", emoji: "🌧️", max: 28, min: 22 },
        { day: "Thursday", emoji: "⛅", max: 31, min: 24 },
        { day: "Friday", emoji: "☀️", max: 33, min: 25 },
        { day: "Saturday", emoji: "☁️", max: 29, min: 23 },
        { day: "Sunday", emoji: "🌧️", max: 27, min: 21 }
    ]
};
const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
function getWeatherEmoji(condition) {
    if (condition === "Sunny") {
        return "☀️";
    } else if (condition === "Cloudy") {
        return "☁️";
    } else if (condition === "Rainy") {
        return "🌧️";
    } else {
        return "⛅";
    }
}
function renderCurrent(data) {
    cityName.textContent = data.city;
    temperature.textContent = data.temperature + "°C";
    condition.textContent = getWeatherEmoji(data.condition) + " " + data.condition;
    humidity.textContent = "💧 Humidity: " + data.humidity + "%";
    windSpeed.textContent = "💨 Wind Speed: " + data.windSpeed + " km/h";
}

renderCurrent(sampleWeather.current);
const forecastContainer = document.querySelector(".forecast-container");
function renderForecast(days) {
days.forEach(function (day) {
    const card = document.createElement("div");

    card.classList.add("forecast-card");

    card.innerHTML = `
        <h3>${day.day}</h3>
        <p>${day.emoji}</p>
        <p>Max: ${day.max}°C</p>
        <p>Min: ${day.min}°C</p>
    `;

    forecastContainer.appendChild(card);
});
}

renderForecast(sampleWeather.daily);
function toFahrenheit(c) {
    return (c * 9 / 5) + 32;
}
const unitToggle = document.getElementById("unit-toggle");

let isCelsius = true;

unitToggle.addEventListener("click", function () {
    if (isCelsius) {
        let fahrenheit = toFahrenheit(sampleWeather.current.temperature);
        temperature.textContent = fahrenheit + "°F";
        isCelsius = false;
    } else {
        temperature.textContent = sampleWeather.current.temperature + "°C";
        isCelsius = true;
    }
    updateForecastUnit();
});
function updateForecastUnit() {
    const cards = document.querySelectorAll(".forecast-card");

    cards.forEach(function (card, index) {
        const day = sampleWeather.daily[index];
        const temp = card.querySelectorAll("p");

        if (isCelsius) {
            temp[1].textContent = "Max: " + day.max + "°C";
            temp[2].textContent = "Min: " + day.min + "°C";
        } else {
            temp[1].textContent = "Max: " + toFahrenheit(day.max) + "°F";
            temp[2].textContent = "Min: " + toFahrenheit(day.min) + "°F";
        }
    });
}
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city");
const errorMessage = document.getElementById("error-message");

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const searchedCity = cityInput.value.trim();

    if (searchedCity === "") {
        errorMessage.textContent = "Please enter a city name";
        return;
    }

    errorMessage.textContent = "";
    renderCurrent({ ...sampleWeather.current, city: searchedCity });
});
cityInput.addEventListener("input", function () {
    errorMessage.textContent = "";
});

