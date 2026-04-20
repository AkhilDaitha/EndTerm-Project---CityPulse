import { createContext, useState, useEffect, useContext } from "react";
import { useToast } from "./ToastContext";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  increment,
} from "firebase/firestore";

const BookingContext = createContext();

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState([]);
  const { showToast } = useToast();

  // Load bookings from Firestore on mount
  useEffect(() => {
    async function loadBookings() {
      try {
        const snapshot = await getDocs(collection(db, "bookings"));
        const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setBookings(data);
      } catch (err) {
        console.error("Failed to load bookings:", err);
      }
    }
    loadBookings();
  }, []);

  const addBooking = async (item, guestCount = 1, note = "") => {
    const eventId = item.id;

    // Check local duplicates
    const alreadyBooked = bookings.some((b) => b.eventId === eventId);
    if (alreadyBooked) return false;

    // Deduct seats from the event in Firestore
    try {
      const eventRef = doc(db, "events", eventId);
      await updateDoc(eventRef, {
        seatsLeft: increment(-guestCount),
      });
    } catch (err) {
      console.error("Failed to update seats:", err);
    }

    // Save booking to Firestore
    const bookingData = {
      eventId,
      eventName: item.name,
      eventCategory: item.category,
      eventCity: item.city,
      eventDate: item.date,
      eventTime: item.time,
      eventDescription: item.description,
      eventImage: item.image,
      eventPrice: item.price,
      eventStatus: item.status,
      eventAddress: item.address || "",
      eventTags: item.tags || [],
      eventVenueType: item.venueType || "outdoor",
      guestCount,
      note,
      bookedAt: new Date().toISOString(),
    };

    try {
      const docRef = await addDoc(collection(db, "bookings"), bookingData);
      setBookings((prev) => [...prev, { id: docRef.id, ...bookingData }]);
    } catch (err) {
      console.error("Failed to save booking:", err);
      setBookings((prev) => [...prev, { id: "temp-" + Date.now(), ...bookingData }]);
    }

    showToast(`Booked for ${guestCount} ${guestCount > 1 ? "people" : "person"}! 🎉`);
    return true;
  };

  const removeBooking = async (bookingId) => {
    // Find booking to restore seats
    const booking = bookings.find((b) => b.id === bookingId);

    setBookings((prev) => prev.filter((b) => b.id !== bookingId));

    try {
      // Restore seats
      if (booking && booking.eventId && booking.guestCount) {
        const eventRef = doc(db, "events", booking.eventId);
        await updateDoc(eventRef, {
          seatsLeft: increment(booking.guestCount),
        });
      }
      await deleteDoc(doc(db, "bookings", bookingId));
    } catch (err) {
      console.error("Failed to delete booking:", err);
    }
  };

  const isBooked = (eventId) => {
    return bookings.some((b) => b.eventId === eventId);
  };

  return (
    <BookingContext.Provider
      value={{ bookings, addBooking, removeBooking, isBooked }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  return useContext(BookingContext);
}
