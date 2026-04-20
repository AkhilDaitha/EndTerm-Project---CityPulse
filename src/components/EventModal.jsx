import { useState, useEffect } from "react";
import { useBookings } from "../context/BookingContext";
import { useFavourites } from "../context/FavouritesContext";
import { useToast } from "../context/ToastContext";
import { db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import "./EventModal.css";

function EventModal({ item, onClose }) {
  const { addBooking, isBooked } = useBookings();
  const { isFavourite, addFavourite, removeFavourite, getFavRecord } = useFavourites();
  const { showToast } = useToast();

  const [guestCount, setGuestCount] = useState(1);
  const [note, setNote] = useState("");
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [similar, setSimilar] = useState([]);

  if (!item) return null;

  const isUnavailable = item.status === "expired" || item.status === "full";
  const booked = isBooked(item.id);
  const fav = isFavourite(item.id);
  const seatsLeft = item.seatsLeft ?? 999;
  const isLowSeats = seatsLeft > 0 && seatsLeft <= 5 && !isUnavailable;

  const categoryColors = {
    event: { bg: "rgba(167, 139, 250, 0.12)", text: "#c4b5fd", border: "rgba(167, 139, 250, 0.3)" },
    place: { bg: "rgba(52, 211, 153, 0.12)", text: "#6ee7b7", border: "rgba(52, 211, 153, 0.3)" },
    restaurant: { bg: "rgba(251, 191, 36, 0.12)", text: "#fcd34d", border: "rgba(251, 191, 36, 0.3)" },
  };
  const catStyle = categoryColors[item.category] || categoryColors.event;

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };

  const weatherTag = item.venueType === "indoor"
    ? "🌧️ Indoor event"
    : "☀️ Outdoor — check weather before going";

  const handleConfirmBooking = () => {
    if (guestCount > seatsLeft) {
      showToast(`Only ${seatsLeft} seats available! 😅`);
      return;
    }
    addBooking(item, guestCount, note);
    setShowBookingForm(false);
    setGuestCount(1);
    setNote("");
  };

  const handleFavToggle = () => {
    if (fav) {
      const favRecord = getFavRecord(item.id);
      if (favRecord) removeFavourite(favRecord.id);
    } else {
      addFavourite(item);
      showToast("Added to favourites ❤️");
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target.className === "modal-overlay") {
      onClose();
    }
  };

  // Fetch "You might also like" — same city + category, excluding current
  useEffect(() => {
    async function loadSimilar() {
      try {
        const q = query(
          collection(db, "events"),
          where("city", "==", item.city),
          where("category", "==", item.category)
        );
        const snapshot = await getDocs(q);
        const results = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((e) => e.id !== item.id && e.status === "available")
          .slice(0, 3);
        setSimilar(results);
      } catch (err) {
        console.error("Failed to load similar:", err);
      }
    }
    if (item.city && item.category) loadSimilar();
  }, [item.id, item.city, item.category]);

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="modal-top">
          <div className="modal-emoji">{item.image}</div>
          <button
            className={`modal-heart ${fav ? "active" : ""}`}
            onClick={handleFavToggle}
            title={fav ? "Remove from favourites" : "Add to favourites"}
          >
            {fav ? "❤️" : "🤍"}
          </button>
        </div>

        <div className="modal-header">
          <span
            className="modal-category"
            style={{ background: catStyle.bg, color: catStyle.text, border: `1px solid ${catStyle.border}` }}
          >
            {item.category}
          </span>
          {isUnavailable && (
            <span className="modal-badge">
              {item.status === "expired" ? "Expired" : "Full"}
            </span>
          )}
          {isLowSeats && (
            <span className="modal-badge badge-urgent">🔥 Last few spots!</span>
          )}
        </div>

        <h2 className="modal-title">{item.name}</h2>

        {item.city && <p className="modal-city">📍 {item.city}</p>}

        <p className="modal-desc">{item.description}</p>

        <div className="modal-details">
          <div className="detail-row">
            <span className="detail-icon">📅</span>
            <span>{formatDate(item.date)}</span>
          </div>
          <div className="detail-row">
            <span className="detail-icon">🕐</span>
            <span>{item.time}</span>
          </div>
          <div className="detail-row">
            <span className="detail-icon">💰</span>
            <span>{item.price}</span>
          </div>
          {item.address && (
            <div className="detail-row">
              <span className="detail-icon">🏠</span>
              <span>{item.address}</span>
            </div>
          )}
          <div className="detail-row">
            <span className="detail-icon">🪑</span>
            <span>{seatsLeft} seat{seatsLeft !== 1 ? "s" : ""} available</span>
          </div>
          <div className="detail-row">
            <span className="detail-icon">{item.venueType === "indoor" ? "🏢" : "🌤️"}</span>
            <span>{weatherTag}</span>
          </div>
        </div>

        {item.tags && item.tags.length > 0 && (
          <div className="modal-tags">
            {item.tags.map((tag) => (
              <span key={tag} className="modal-tag">#{tag}</span>
            ))}
          </div>
        )}

        {/* Booking section */}
        <div className="modal-footer">
          {isUnavailable ? (
            <button className="btn-disabled" disabled>Unavailable</button>
          ) : booked ? (
            <button className="btn-booked" disabled>✓ Booked</button>
          ) : showBookingForm ? (
            <div className="booking-form">
              <h4 className="form-title">Booking Details</h4>

              <div className="form-row">
                <label className="form-label">👥 Going with friends?</label>
                <div className="guest-counter">
                  <button
                    className="counter-btn"
                    onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                    disabled={guestCount <= 1}
                  >
                    −
                  </button>
                  <span className="counter-num">{guestCount}</span>
                  <button
                    className="counter-btn"
                    onClick={() => setGuestCount((c) => Math.min(seatsLeft, c + 1))}
                    disabled={guestCount >= seatsLeft}
                  >
                    +
                  </button>
                  <span className="counter-label">
                    {guestCount === 1 ? "person" : "people"}
                  </span>
                </div>
              </div>

              <div className="form-row">
                <label className="form-label">📝 Note to self (optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. take metro, not auto"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={100}
                />
              </div>

              <div className="form-actions">
                <button className="btn-book" onClick={handleConfirmBooking}>
                  Confirm Booking ({guestCount} {guestCount === 1 ? "seat" : "seats"})
                </button>
                <button
                  className="btn-form-cancel"
                  onClick={() => { setShowBookingForm(false); setGuestCount(1); setNote(""); }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button className="btn-book" onClick={() => setShowBookingForm(true)}>
              Book Now
            </button>
          )}
        </div>

        {/* You might also like */}
        {similar.length > 0 && (
          <div className="similar-section">
            <h4 className="similar-title">You might also like</h4>
            <div className="similar-list">
              {similar.map((s) => (
                <div
                  key={s.id}
                  className="similar-card"
                  onClick={() => {
                    // Save to recently viewed
                    saveToRecentlyViewed(s);
                    onClose();
                    // Slight delay so modal closes then reopens
                    setTimeout(() => {
                      window.dispatchEvent(new CustomEvent("open-modal", { detail: s }));
                    }, 100);
                  }}
                >
                  <span className="similar-emoji">{s.image}</span>
                  <div className="similar-info">
                    <span className="similar-name">{s.name}</span>
                    <span className="similar-price">{s.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper to save to recently viewed in localStorage
function saveToRecentlyViewed(item) {
  try {
    const key = "citypulse-recently-viewed";
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    const filtered = saved.filter((s) => s.id !== item.id);
    const updated = [item, ...filtered].slice(0, 4);
    localStorage.setItem(key, JSON.stringify(updated));
  } catch (e) { /* ignore */ }
}

export default EventModal;
