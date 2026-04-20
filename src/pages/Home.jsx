import { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { seedFirestore } from "../data/seed";
import CitySelector from "../components/CitySelector";
import CategoryFilter from "../components/CategoryFilter";
import SearchBar from "../components/SearchBar";
import EventCard from "../components/EventCard";
import EventModal from "../components/EventModal";
import "./Home.css";

function Home() {
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");
  const [events, setEvents] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [loadingCities, setLoadingCities] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [weekendFilter, setWeekendFilter] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  // Load recently viewed from localStorage
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("citypulse-recently-viewed") || "[]");
      setRecentlyViewed(saved);
    } catch (e) { /* ignore */ }
  }, []);

  // Listen for modal open events (from "You might also like" clicks)
  useEffect(() => {
    const handler = (e) => {
      setSelectedItem(e.detail);
    };
    window.addEventListener("open-modal", handler);
    return () => window.removeEventListener("open-modal", handler);
  }, []);

  // Fetch all events on mount, extract unique cities, and seed if empty
  useEffect(() => {
    async function init() {
      try {
        await seedFirestore();

        const snapshot = await getDocs(collection(db, "events"));
        const allEvents = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

        const uniqueCities = [...new Set(allEvents.map((e) => e.city))].sort();
        setCities(uniqueCities);
        setLoadingCities(false);
      } catch (err) {
        console.error("Init error:", err);
        setLoadingCities(false);
      }
    }
    init();
  }, []);

  // Fetch events when city changes
  useEffect(() => {
    if (!selectedCity) return;

    async function loadEvents() {
      setLoadingEvents(true);
      try {
        const q = query(collection(db, "events"), where("city", "==", selectedCity));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setEvents(data);
      } catch (err) {
        console.error("Failed to load events:", err);
      }
      setLoadingEvents(false);
    }
    loadEvents();
  }, [selectedCity]);

  // Utility — check if a date is within the next 2 days
  const isThisWeekend = (dateStr) => {
    if (!dateStr) return false;
    const now = new Date();
    const eventDate = new Date(dateStr + "T00:00:00");
    const diffMs = eventDate - now;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 2;
  };

  // Filter + search + sort pipeline
  let filteredData = events;

  // Category filter
  if (activeCategory !== "all") {
    filteredData = filteredData.filter((item) => item.category === activeCategory);
  }

  // Weekend filter
  if (weekendFilter) {
    filteredData = filteredData.filter((item) => isThisWeekend(item.date));
  }

  // Search filter
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredData = filteredData.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }

  // Sort
  if (sortBy === "date-asc") {
    filteredData = [...filteredData].sort((a, b) => new Date(a.date) - new Date(b.date));
  } else if (sortBy === "date-desc") {
    filteredData = [...filteredData].sort((a, b) => new Date(b.date) - new Date(a.date));
  } else if (sortBy === "popularity") {
    filteredData = [...filteredData].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
  }

  // Card click handler — save to recently viewed
  const handleCardClick = (item) => {
    // Save to recently viewed
    try {
      const key = "citypulse-recently-viewed";
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      const filtered = saved.filter((s) => s.id !== item.id);
      const updated = [item, ...filtered].slice(0, 4);
      localStorage.setItem(key, JSON.stringify(updated));
      setRecentlyViewed(updated);
    } catch (e) { /* ignore */ }

    setSelectedItem(item);
  };

  const handleCityChange = (city) => {
    setSelectedCity(city);
    setActiveCategory("all");
    setSearchQuery("");
    setSortBy("");
    setWeekendFilter(false);
  };

  return (
    <div className="home-page">
      <div className="hero-section">
        <h1 className="hero-title">
          {selectedCity
            ? <>Discover what's happening in{" "}<span className="hero-city">{selectedCity}</span></>
            : "Discover your next experience"
          }
        </h1>
        <p className="hero-subtitle">
          {selectedCity
            ? "Events, places & restaurants — all in one pulse."
            : "Select a city below to explore events, places & restaurants."
          }
        </p>
      </div>

      {loadingCities ? (
        <div className="loading-state">
          <div className="loader" />
          <p>Loading cities...</p>
        </div>
      ) : (
        <CitySelector
          cities={cities}
          selectedCity={selectedCity}
          onCityChange={handleCityChange}
        />
      )}

      {!selectedCity ? (
        <div className="city-prompt">
          <span className="prompt-icon">🌆</span>
          <h2 className="prompt-title">Pick a city to get started</h2>
          <p className="prompt-desc">
            Choose from {cities.length > 0 ? cities.join(", ") : "available cities"} to see what's happening there.
          </p>

          {/* Recently Viewed section */}
          {recentlyViewed.length > 0 && (
            <div className="recently-viewed">
              <h3 className="rv-title">🕐 Recently Viewed</h3>
              <div className="rv-list">
                {recentlyViewed.map((item) => (
                  <div
                    key={item.id}
                    className="rv-card"
                    onClick={() => setSelectedItem(item)}
                  >
                    <span className="rv-emoji">{item.image}</span>
                    <div className="rv-info">
                      <span className="rv-name">{item.name}</span>
                      <span className="rv-city">{item.city} · {item.category}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          {/* Quick filter bar */}
          <div className="quick-filters">
            <CategoryFilter
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
            />
            <button
              className={`weekend-btn ${weekendFilter ? "active" : ""}`}
              onClick={() => setWeekendFilter(!weekendFilter)}
            >
              ⚡ This Weekend
            </button>
          </div>

          {/* Recently viewed — inline when city is selected */}
          {recentlyViewed.length > 0 && (
            <div className="recently-viewed-inline">
              <h3 className="rv-inline-title">🕐 Recently Viewed</h3>
              <div className="rv-inline-list">
                {recentlyViewed.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="rv-chip"
                    onClick={() => setSelectedItem(item)}
                  >
                    <span>{item.image}</span>
                    <span className="rv-chip-name">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {loadingEvents ? (
            <div className="loading-state">
              <div className="loader" />
              <p>Loading events...</p>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🔍</span>
              <p>No {activeCategory === "all" ? "items" : activeCategory + "s"} found
              {searchQuery ? ` matching "${searchQuery}"` : ""}
              {weekendFilter ? " this weekend" : ""} in {selectedCity}.</p>
            </div>
          ) : (
            <div className="cards-grid">
              {filteredData.map((item) => (
                <EventCard
                  key={item.id}
                  item={item}
                  onCardClick={() => handleCardClick(item)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {selectedItem && (
        <EventModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}

export default Home;
