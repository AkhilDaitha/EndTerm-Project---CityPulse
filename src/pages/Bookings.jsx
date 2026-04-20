import { useBookings } from "../context/BookingContext";
import CountdownTimer from "../components/CountdownTimer";
import "./Bookings.css";

function Bookings() {
  const { bookings, removeBooking } = useBookings();

  // Reshape booking data for display
  const bookingItems = bookings.map((b) => ({
    id: b.eventId,
    bookingId: b.id,
    name: b.eventName,
    category: b.eventCategory,
    city: b.eventCity,
    date: b.eventDate,
    time: b.eventTime,
    description: b.eventDescription,
    image: b.eventImage,
    price: b.eventPrice,
    status: b.eventStatus,
    address: b.eventAddress,
    tags: b.eventTags,
    guestCount: b.guestCount || 1,
    note: b.note || "",
    bookedAt: b.bookedAt,
  })).filter((b) => b.name); // filter out any incomplete records

  // Summary counts
  const now = new Date();
  const upcomingCount = bookingItems.filter((item) => {
    const eventDate = new Date(`${item.date}T${item.time}:00`);
    return eventDate > now;
  }).length;
  const expiredCount = bookingItems.length - upcomingCount;

  // Group by category
  const grouped = {
    event: bookingItems.filter((item) => item.category === "event"),
    place: bookingItems.filter((item) => item.category === "place"),
    restaurant: bookingItems.filter((item) => item.category === "restaurant"),
  };

  const categoryLabels = {
    event: { label: "Events", icon: "🎉" },
    place: { label: "Places", icon: "📍" },
    restaurant: { label: "Restaurants", icon: "🍴" },
  };

  const categoryColors = {
    event: { bg: "rgba(167, 139, 250, 0.12)", text: "#c4b5fd", border: "rgba(167, 139, 250, 0.3)" },
    place: { bg: "rgba(52, 211, 153, 0.12)", text: "#6ee7b7", border: "rgba(52, 211, 153, 0.3)" },
    restaurant: { bg: "rgba(251, 191, 36, 0.12)", text: "#fcd34d", border: "rgba(251, 191, 36, 0.3)" },
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div className="bookings-page">
      <div className="page-header">
        <h1 className="page-title">Your Bookings</h1>
        <p className="page-subtitle">
          {bookingItems.length === 0
            ? "You haven't booked anything yet. Head to the Home page to explore!"
            : `You have ${bookingItems.length} booking${bookingItems.length > 1 ? "s" : ""}`}
        </p>
      </div>

      {bookingItems.length > 0 && (
        <>
          {/* Summary Bar */}
          <div className="bookings-summary">
            <div className="summary-item upcoming">
              <span className="summary-num">{upcomingCount}</span>
              <span className="summary-label">Upcoming</span>
            </div>
            <div className="summary-sep">·</div>
            <div className="summary-item expired">
              <span className="summary-num">{expiredCount}</span>
              <span className="summary-label">Expired</span>
            </div>
            <div className="summary-sep">·</div>
            <div className="summary-item total">
              <span className="summary-num">{bookingItems.length}</span>
              <span className="summary-label">Total</span>
            </div>
          </div>

          {/* Grouped by category */}
          {Object.entries(grouped).map(([cat, items]) => {
            if (items.length === 0) return null;
            const catInfo = categoryLabels[cat];
            const catColor = categoryColors[cat];
            return (
              <section key={cat} className="booking-group">
                <h2 className="group-title">
                  <span>{catInfo.icon}</span> {catInfo.label}
                  <span className="group-count">{items.length}</span>
                </h2>
                <div className="bookings-grid">
                  {items.map((item) => (
                    <div key={item.bookingId} className="booking-card">
                      <div className="card-emoji">{item.image}</div>

                      <div className="card-header">
                        <span
                          className="card-category"
                          style={{
                            background: catColor.bg,
                            color: catColor.text,
                            border: `1px solid ${catColor.border}`,
                          }}
                        >
                          {item.category}
                        </span>
                        <span className="booked-badge">✓ Booked</span>
                      </div>

                      <h3 className="card-title">{item.name}</h3>
                      <p className="card-desc">{item.description}</p>

                      <div className="card-meta">
                        <span className="meta-item">📅 {formatDate(item.date)}</span>
                        <span className="meta-item">🕐 {item.time}</span>
                        <span className="meta-item">💰 {item.price}</span>
                      </div>

                      {/* Guest count + Note */}
                      <div className="booking-extras">
                        {item.guestCount > 1 && (
                          <span className="extra-tag">👥 {item.guestCount} people</span>
                        )}
                        {item.guestCount === 1 && (
                          <span className="extra-tag">👤 1 person</span>
                        )}
                        {item.note && (
                          <span className="extra-note">📝 {item.note}</span>
                        )}
                      </div>

                      <div className="countdown-section">
                        <span className="countdown-heading">⏳ Starts in</span>
                        <CountdownTimer targetDate={item.date} targetTime={item.time} />
                      </div>

                      <button className="btn-cancel" onClick={() => removeBooking(item.bookingId)}>
                        Cancel Booking
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}

      {bookingItems.length === 0 && (
        <div className="empty-bookings">
          <span className="empty-emoji">🎟️</span>
          <p>No bookings yet — go explore your city!</p>
        </div>
      )}
    </div>
  );
}

export default Bookings;
