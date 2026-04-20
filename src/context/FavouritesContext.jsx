import { createContext, useState, useEffect, useContext } from "react";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";

const FavouritesContext = createContext();

export function FavouritesProvider({ children }) {
  const [favourites, setFavourites] = useState([]);

  // Load favourites from Firestore on mount, fallback to localStorage
  useEffect(() => {
    async function loadFavourites() {
      try {
        const snapshot = await getDocs(collection(db, "favourites"));
        const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setFavourites(data);
        localStorage.setItem("citypulse-favourites", JSON.stringify(data));
      } catch (err) {
        console.error("Failed to load favourites:", err);
        // Fallback to localStorage
        const saved = localStorage.getItem("citypulse-favourites");
        if (saved) {
          try { setFavourites(JSON.parse(saved)); } catch (e) { /* ignore */ }
        }
      }
    }
    loadFavourites();
  }, []);

  // Sync to localStorage whenever favourites change
  useEffect(() => {
    localStorage.setItem("citypulse-favourites", JSON.stringify(favourites));
  }, [favourites]);

  const addFavourite = async (item) => {
    const eventId = item.id;
    if (!eventId) return;

    // Store full event data
    const favData = {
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
      eventPopularity: item.popularity || 0,
      addedAt: new Date().toISOString(),
    };

    try {
      const docRef = await addDoc(collection(db, "favourites"), favData);
      setFavourites((prev) => [...prev, { id: docRef.id, ...favData }]);
    } catch (err) {
      console.error("Failed to save favourite:", err);
      setFavourites((prev) => [...prev, { id: "temp-" + Date.now(), ...favData }]);
    }
  };

  const removeFavourite = async (favId) => {
    setFavourites((prev) => prev.filter((f) => f.id !== favId));

    try {
      await deleteDoc(doc(db, "favourites", favId));
    } catch (err) {
      console.error("Failed to delete favourite:", err);
    }
  };

  const isFavourite = (eventId) => {
    return favourites.some((f) => f.eventId === eventId);
  };

  const getFavRecord = (eventId) => {
    return favourites.find((f) => f.eventId === eventId);
  };

  return (
    <FavouritesContext.Provider
      value={{ favourites, addFavourite, removeFavourite, isFavourite, getFavRecord }}
    >
      {children}
    </FavouritesContext.Provider>
  );
}

export function useFavourites() {
  return useContext(FavouritesContext);
}
