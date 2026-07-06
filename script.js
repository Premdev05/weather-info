document.getElementById('search-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const cityInput = document.getElementById('city-input').value.trim();
    const resultsContainer = document.getElementById('results-container');
    const errorMessage = document.getElementById('error-message');

    if (!cityInput) return;

    try {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityInput)}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found");
        }

        const { latitude, longitude, name, country } = geoData.results[0];


        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        
        const weatherCondition = interpretWeatherCode(weatherData.current.weather_code);

       
        document.getElementById('city-name').textContent = `${name}, ${country}`;
        document.getElementById('temp').textContent = Math.round(weatherData.current.temperature_2m);
        document.getElementById('rain-chance').textContent = weatherData.current.precipitation_probability;


        document.getElementById('humidity').textContent = weatherData.current.relative_humidity_2m;
        document.getElementById('max-temp').textContent = Math.round(weatherData.daily.temperature_2m_max[0]);
        document.getElementById('min-temp').textContent = Math.round(weatherData.daily.temperature_2m_min[0]);


        document.getElementById('wind-speed').textContent = Math.round(weatherData.current.wind_speed_10m);
        document.getElementById('condition').textContent = weatherCondition;


        resultsContainer.classList.remove('hidden');
        errorMessage.classList.add('hidden');

    } catch (error) {
        console.error(error);
        errorMessage.classList.remove('hidden');
        resultsContainer.classList.add('hidden');
    }
});

function interpretWeatherCode(code) {
    if (code === 0) return "Clear Sky";
    if (code >= 1 && code <= 3) return "Partly Cloudy";
    if (code >= 45 && code <= 48) return "Foggy";
    if (code >= 51 && code <= 55) return "Drizzle";
    if (code >= 61 && code <= 65) return "Rainy";
    if (code >= 71 && code <= 77) return "Snowy";
    if (code >= 80 && code <= 82) return "Rain Showers";
    if (code >= 95 && code <= 99) return "Thunderstorm";
    return "Cloudy";
}