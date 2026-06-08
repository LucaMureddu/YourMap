/* Global types for YourMap */
import { Timestamp, GeoPoint } from "firebase/firestore";

/** Map themes available in the UI */
export type MapTheme = "love" | "classic" | "travel" | "treasure" | "standard";

/** Mapbox style URL (e.g. mapbox://styles/...) */
export type MapboxStyleUrl = string;

export interface User {
  uid: string;
  email: string;
  displayName: string | null;
  createdAt: Timestamp;
}

export interface LoveMap {
  id: string;
  title: string;
  theme: MapTheme;
  /** Mapbox style URL – persisted per-map if the user changes it */
  style?: MapboxStyleUrl;
  ownerId: string; // Ref: users.uid
  sharedWith: string[]; // Array of users.uid
  createdAt: Timestamp;
  joinCode: string | null; // Invite code for joining
}

export interface Memory {
  id: string;
  mapId: string; // Ref: maps.id
  userId: string; // Ref: users.uid (creator)
  title: string;
  description: string;
  date: Timestamp;
  location: GeoPoint;
  pin: string; // Emoji (e.g. "❤️")
  imageUrl: string | null; // Firebase Storage URL
}

/** Serialized GeoPoint as returned from Firestore via Admin SDK */
export interface SerializedGeoPoint {
  _latitude: number;
  _longitude: number;
}