import { useBookings } from "../context/BookingContext";
import { useFavourites } from "../context/FavouritesContext";
import { useToast } from "../context/ToastContext";
import "./EventCard.css";

function EventCard({ item, showCountdown, CountdownTimer, onCardClick }) {
  const { addBooking, isBooked } = useBookings();
  const { isFavourite, addFavourite, removeFavourite, getFavRecord } = useFavourites();
  const { showToast } = useToast();

  const booked = isBooked(item.id);
  const fav = isFavourite(item.id);

  const isUnavailable = item.status === "expired" || item.status === "full";
  const seatsLeft = item.seatsLeft ?? 999;
  const isLowSeats = seatsLeft > 0 && seatsLeft <= 5 && !isUnavailable;

  const categoryColors = {
    event: { bg: "rgba(167, 139, 250, 0.12)", text: "#c4b5fd", border: "rgba(167, 139, 250, 0.3)" },
    place: { bg: "rgba(52, 211, 153, 0.12)", text: "#6ee7b7", border: "rgba(52, 211, 153, 0.3)" },
    restaurant: { bg: "rgba(251, 191, 36, 0.12)", text: "#fcd34d", border: "rgba(251, 191, 36, 0.3)" },
  };

  const catStyle = categoryColors[item.category] || categoryColors.event;

  const handleBook = (e) => {
    e.stopPropagation();
    addBooking(item);
  };

  const handleFavToggle = (e) => {
    e.stopPropagation();
    if (fav) {
      const favRecord = getFavRecord(item.id);
      if (favRecord) removeFavourite(favRecord.id);
    } else {
      addFavourite(item);
      showToast("Added to favourites ❤️");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleCardClick = () => {
    if (onCardClick) onCardClick();
  };

  // Weather tag
  const weatherTag = item.venueType === "indoor"
    ? "🌧️ Indoor event"
    : "☀️ Outdoor — check weather";

  return (
    <div
      className={`event-card ${isUnavailable ? "unavailable" : ""} ${isLowSeats ? "low-seats" : ""}`}
      onClick={handleCardClick}
      style={{ cursor: onCardClick ? "pointer" : "default" }}
    >
      <div className="card-top-row">
        <div className="card-emoji">{item.image}</div>
        <button
          className={`card-heart ${fav ? "active" : ""}`}
          onClick={handleFavToggle}
          title={fav ? "Remove from favourites" : "Add to favourites"}
        >
          {fav ? "❤️" : "🤍"}
        </button>
      </div>

      <div className="card-header">
        <span
          className="card-category"
          style={{
            background: catStyle.bg,
            color: catStyle.text,
            border: `1px solid ${catStyle.border}`,
          }}
        >
          {item.category}
        </span>

        {isUnavailable && (
          <span className="card-badge badge-unavailable">
            {item.status === "expired" ? "Expired" : "Full"}
          </span>
        )}

        {isLowSeats && (
          <span className="card-badge badge-urgent">🔥 Last few spots!</span>
        )}
      </div>

      <h3 className="card-title">{item.name}</h3>

      <p className="card-desc">{item.description}</p>

      <div className="card-meta">
        <span className="meta-item">📅 {formatDate(item.date)}</span>
        <span className="meta-item">🕐 {item.time}</span>
        <span className="meta-item">💰 {item.price}</span>
      </div>

      {/* Seats + Weather row */}
      <div className="card-info-row">
        {!isUnavailable && (
          <span className={`seats-tag ${isLowSeats ? "urgent" : ""}`}>
            🪑 {seatsLeft} seat{seatsLeft !== 1 ? "s" : ""} left
          </span>
        )}
        <span className="weather-tag">{weatherTag}</span>
      </div>

      {showCountdown && CountdownTimer && (
        <CountdownTimer targetDate={item.date} targetTime={item.time} />
      )}

      <div className="card-footer">
        {isUnavailable ? (
          <button className="btn-disabled" disabled>
            Unavailable
          </button>
        ) : booked ? (
          <button className="btn-booked" disabled>
            ✓ Booked
          </button>
        ) : (
          <button className="btn-book" onClick={handleBook}>
            Book Now
          </button>
        )}
      </div>
    </div>
  );
}

export default EventCard;
