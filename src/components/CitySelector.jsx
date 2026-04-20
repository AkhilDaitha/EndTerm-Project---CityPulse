import "./CitySelector.css";

function CitySelector({ cities, selectedCity, onCityChange }) {
  if (!cities || cities.length === 0) return null;

  return (
    <div className="city-selector">
      <h2 className="selector-title">Pick your city</h2>
      <div className="city-pills">
        {cities.map((city) => (
          <button
            key={city}
            className={`city-pill ${selectedCity === city ? "active" : ""}`}
            onClick={() => onCityChange(city)}
          >
            <span className="pill-dot" />
            {city}
          </button>
        ))}
      </div>
    </div>
  );
}

export default CitySelector;
