
const apiKey = "65505787fd071a3a246776cf7bb71e98";

const citySearchForms = document.querySelectorAll('.city-search-form');
const cities = ["Srinagar", "Delhi", "Mumbai", "Chennai", "Kolkata", "Bangalore", "Hyderabad", "Pune", "Ahmedabad", "Jaipur","Jammu", "Lucknow", "Kanpur", "Nagpur", "Indore", "Thane", "Bhopal", "Visakhapatnam", "Pimpri-Chinchwad", "Patna", "Vadodara"];

function setText(id, value) {
    document.getElementById(id).textContent = value;
}

function changeBackground(weatherType) {

    const body = document.body;

    // Remove the previous weather class
    body.classList.remove(
        "weather-clear",
        "weather-clouds",
        "weather-rain",
        "weather-snow",
        "weather-thunderstorm"
    );

    // Add the class for the current weather
    switch (weatherType.toLowerCase()) {

        case "clear":
            body.classList.add("weather-clear");
            break;

        case "clouds":
            body.classList.add("weather-clouds");
            break;

        case "rain":
        case "drizzle":
            body.classList.add("weather-rain");
            break;

        case "snow":
            body.classList.add("weather-snow");
            break;

        case "thunderstorm":
            body.classList.add("weather-thunderstorm");
            break;

        default:
            body.classList.add("weather-clouds");
    }
}



async function fetchWeather(city = "Srinagar") {

    const url =
    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("City not found");
        }

        const data = await response.json();
        
        const iconCode = data.weather[0].icon;

        const iconUrl =`https://openweathermap.org/img/wn/${iconCode}@2x.png`;

        document.getElementById("weatherIcon").src = iconUrl;


        
        console.log(data.weather[0].main);

        changeBackground(data.weather[0].main);



        console.log(data);

        // Header
        setText("cityNameHeader", data.name);

        // Temperature
        setText("mainTemp", data.main.temp);
        setText("feelsLike", data.main.feels_like);

        // Atmosphere
        setText("humidity", data.main.humidity);
        setText("cloudPct", data.clouds.all);
        setText("maxTemp", data.main.temp_max);
        setText("minTemp", data.main.temp_min);

        // Wind
        setText("windSpeed", data.wind.speed);
        setText("windDegrees", data.wind.deg);

    } catch (error) {

        console.error(error);

        alert("Could not fetch weather data");

    }
}

citySearchForms.forEach(form => {
    const citySearchInput = form.querySelector(".city-search-input");
    const suggestionsContainer = form.querySelector(".suggestions");

    citySearchInput.addEventListener("input", () => {
        const inputValue = citySearchInput.value.trim().toLowerCase();
        suggestionsContainer.innerHTML = "";

        if (!inputValue) {
            return;
        }

        const filteredCities = cities.filter(city =>
            city.toLowerCase().includes(inputValue)
        );

        filteredCities.forEach(city => {
            const suggestionItem = document.createElement("div");
            suggestionItem.classList.add("suggestion-item");
            suggestionItem.textContent = city;

            suggestionItem.addEventListener("click", () => {
                citySearchInput.value = city;
                suggestionsContainer.innerHTML = "";
                fetchWeather(city);
                fetchForecast(city);
            });

            suggestionsContainer.appendChild(suggestionItem);
        });
    });

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const city = citySearchInput.value.trim();

        if (!city) {
            return;
        }

        suggestionsContainer.innerHTML = "";
        fetchWeather(city);
        fetchForecast(city);
    });
});

fetchWeather();
fetchForecast();

async function fetchForecast(city = "Srinagar") {
    setText("cityNameHeader", city); // immediately update city name in header for better UX. imp for change forcast accoring to input city

    const url =
    `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Forecast city not found");
        }

        const data = await response.json();

        const forecastContainer =
        document.querySelector(".forecast-container");

        forecastContainer.innerHTML = "";

        const dailyForecasts =
        data.list.filter(item =>
            item.dt_txt.includes("12:00:00")
        );

        dailyForecasts.forEach(day => {

            const date = new Date(day.dt_txt);

            const dayName =
            date.toLocaleDateString("en-US", {
                weekday: "short"
            });

            const icon =
            `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;

            
const card = `
    <div class="forecast-card">

        <p class="forecast-day">${dayName}</p>

        <img
            class="forecast-icon"
            src="${icon}"
            alt="${day.weather[0].description}"
        >

        <p class="forecast-condition">
            ${day.weather[0].main}
        </p>

        <h2 class="forecast-main-temp">
            ${Math.round(day.main.temp)}°C
        </h2>

        <div class="forecast-temp">
            <span class="max-temp">
                ${Math.round(day.main.temp_max)}°
            </span>
            /
            <span class="min-temp">
                ${Math.round(day.main.temp_min)}°
            </span>
        </div>

        <p class="forecast-humidity">
            Humidity: ${day.main.humidity}%
        </p>

    </div>
  `;


            forecastContainer.innerHTML += card;

        });

    } catch(error){

        console.log(error);

    }
}
