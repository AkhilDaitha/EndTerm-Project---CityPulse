// Utility to seed Firestore with mock data
// Clears and re-seeds to avoid duplicates

import { db } from "../firebase";
import { collection, addDoc, getDocs, deleteDoc } from "firebase/firestore";
import seedData from "./data";

export async function seedFirestore() {
  const eventsRef = collection(db, "events");

  // Force re-seed: clear all existing events first
  const existing = await getDocs(eventsRef);
  if (existing.size !== 24) {
    console.log(`🔄 Clearing ${existing.size} stale events, re-seeding with 24...`);
    for (const docSnap of existing.docs) {
      await deleteDoc(docSnap.ref);
    }
  } else {
    console.log(`⚠️ Firestore already seeded (${existing.size} events). Skipping.`);
    return false;
  }

  // Add all seed data
  let count = 0;
  for (const item of seedData) {
    await addDoc(eventsRef, item);
    count++;
  }

  console.log(`🌱 Seeded ${count} events to Firestore!`);
  return true;
}

export async function clearFirestore() {
  const collections = ["events", "bookings", "favourites"];

  for (const colName of collections) {
    const colRef = collection(db, colName);
    const snapshot = await getDocs(colRef);
    for (const docSnap of snapshot.docs) {
      await deleteDoc(docSnap.ref);
    }
    console.log(`🗑️ Cleared ${colName} (${snapshot.size} docs)`);
  }
}
