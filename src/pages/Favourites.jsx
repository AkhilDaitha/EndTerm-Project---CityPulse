import { useFavourites } from "../context/FavouritesContext";
import { useState } from "react";
import EventCard from "../components/EventCard";
import EventModal from "../components/EventModal";
import "./Favourites.css";

function Favourites() {
  const { favourites } = useFavourites();
  const [selectedItem, setSelectedItem] = useState(null);

  // Reshape favourite data into event-like objects for EventCard
  const favItems = favourites.map((f) => ({
    id: f.eventId,
    favId: f.id,
    name: f.eventName,
    category: f.eventCategory,
    city: f.eventCity,
    date: f.eventDate,
    time: f.eventTime,
    description: f.eventDescription,
    image: f.eventImage,
    price: f.eventPrice,
    status: f.eventStatus,
    address: f.eventAddress,
    tags: f.eventTags,
    popularity: f.eventPopularity,
  })).filter((f) => f.name);

  return (
    <div className="favourites-page">
      <div className="page-header">
        <h1 className="page-title">Your Favourites</h1>
        <p className="page-subtitle">
          {favItems.length === 0
            ? "You haven't saved any favourites yet. Tap the ❤️ on any card!"
            : `${favItems.length} saved item${favItems.length > 1 ? "s" : ""}`}
        </p>
      </div>

      {favItems.length > 0 ? (
        <div className="cards-grid">
          {favItems.map((item) => (
            <EventCard
              key={item.id}
              item={item}
              onCardClick={() => setSelectedItem(item)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-favourites">
          <span className="empty-emoji">❤️</span>
          <p>No favourites yet — explore and save items you love!</p>
        </div>
      )}

      {selectedItem && (
        <EventModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}

export default Favourites;
