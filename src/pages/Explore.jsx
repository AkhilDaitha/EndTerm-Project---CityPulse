import { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import EventCard from "../components/EventCard";
import EventModal from "../components/EventModal";
import "./Explore.css";

function Explore() {
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(""); // No city selected by default
  const [events, setEvents] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // Fetch cities on mount
  useEffect(() => {
    async function loadCities() {
      try {
        const snapshot = await getDocs(collection(db, "events"));
        const allEvents = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        const uniqueCities = [...new Set(allEvents.map((e) => e.city))].sort();
        setCities(uniqueCities);
      } catch (err) {
        console.error("Failed to load cities:", err);
      }
      setLoadingCities(false);
    }
    loadCities();
  }, []);

  // Fetch events for selected city
  useEffect(() => {
    if (!selectedCity) return;
    setLoadingEvents(true);

    async function loadEvents() {
      try {
        const q = query(collection(db, "events"), where("city", "==", selectedCity));
        const snapshot = await getDocs(q);
        setEvents(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error("Failed to load events:", err);
      }
      setLoadingEvents(false);
    }
    loadEvents();
  }, [selectedCity]);

  const availableItems = events.filter((item) => item.status === "available");

  // Featured picks: one per category, sorted by popularity
  const categories = ["event", "place", "restaurant"];
  const featured = categories
    .map((cat) => {
      const catItems = availableItems.filter((item) => item.category === cat);
      catItems.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
      return catItems[0];
    })
    .filter(Boolean);

  return (
    <div className="explore-page">
      <div className="page-header">
        <h1 className="page-title">Explore</h1>
        <p className="page-subtitle">
          {selectedCity
            ? `Handpicked highlights and hidden gems from ${selectedCity}`
            : "Select a city to discover handpicked highlights and hidden gems"
          }
        </p>
      </div>

      {loadingCities ? (
        <div className="loading-state">
          <div className="loader" />
          <p>Loading cities...</p>
        </div>
      ) : (
        <div className="explore-city-select">
          {cities.map((city) => (
            <button
              key={city}
              className={`explore-city-btn ${selectedCity === city ? "active" : ""}`}
              onClick={() => setSelectedCity(city)}
            >
              {city}
            </button>
          ))}
        </div>
      )}

      {/* Show prompt if no city selected */}
      {!selectedCity ? (
        <div className="city-prompt">
          <span className="prompt-icon">✨</span>
          <h2 className="prompt-title">Choose a city above</h2>
          <p className="prompt-desc">Select a city to see featured picks and available events.</p>
        </div>
      ) : loadingEvents ? (
        <div className="loading-state">
          <div className="loader" />
          <p>Loading...</p>
        </div>
      ) : (
        <>
          {featured.length > 0 && (
            <section className="featured-section">
              <h2 className="section-title">
                <span className="section-icon">⭐</span> Featured Picks
              </h2>
              <div className="featured-grid">
                {featured.map((item) => (
                  <div
                    key={item.id}
                    className="featured-card"
                    onClick={() => setSelectedItem(item)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="featured-emoji">{item.image}</div>
                    <div className="featured-info">
                      <span className="featured-category">{item.category}</span>
                      <h3 className="featured-name">{item.name}</h3>
                      <p className="featured-desc">{item.description}</p>
                      <span className="featured-price">{item.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="all-section">
            <h2 className="section-title">
              <span className="section-icon">🗺️</span> All available in {selectedCity}
            </h2>
            {availableItems.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">😔</span>
                <p>Nothing available right now in {selectedCity}.</p>
              </div>
            ) : (
              <div className="cards-grid">
                {availableItems.map((item) => (
                  <EventCard
                    key={item.id}
                    item={item}
                    onCardClick={() => setSelectedItem(item)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {selectedItem && (
        <EventModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}

export default Explore;
