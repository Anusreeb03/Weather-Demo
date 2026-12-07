"use client";
import './Weather.css'
import { useState } from "react";

interface WeatherData {
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  wind_speed_10m: number;
}

interface CityData {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export default function Weather() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [cityDetails, setCityDetails] = useState<CityData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function searchWeather() {
    if (!city.trim()) {
      setError("Please enter a city name");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setWeather(null);

      // Step 1: Get city coordinates
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
      );

      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found");
        return;
      }
      const selectedCity = geoData.results[0];
    setCityDetails({
        name: selectedCity.name,
        country: selectedCity.country,
        latitude: selectedCity.latitude,
        longitude: selectedCity.longitude,
      });

      // Step 2: Get weather using coordinates
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.latitude}&longitude=${selectedCity.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m`
      );
      const weatherData = await weatherResponse.json();
      setWeather(weatherData.current);
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="weather-container">
      <h1>Weather Dashboard</h1>
      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") searchWeather();
          }}
        />
        <button onClick={searchWeather}>
          Search
        </button>
      </div>

      {/* Loading */}
      {loading && <p>Loading weather...</p>}

      {/* Error */}
      {error && <p className="error">{error}</p>}

      {/* Weather Details */}
      {weather && cityDetails && (
        <div className="weather-card">
          <h2>
            {cityDetails.name}, {cityDetails.country}
          </h2>
          <h1>{weather.temperature_2m}°C</h1>
          <p>
            Feels Like: {weather.apparent_temperature}°C
          </p>
          <p>
            Humidity: {weather.relative_humidity_2m}%
          </p>
          <p>
            Wind Speed: {weather.wind_speed_10m} km/h
          </p>
        </div>
      )}

    </div>
  );
}
