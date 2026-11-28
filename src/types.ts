import type { GeoPoint, Timestamp } from "firebase/firestore";

export interface Place {
  id: string;
  name: string;
  address: string;
  category: string;
  location: GeoPoint;
  declaredFeatures: string[];
  createdBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  declarationAccepted?: boolean;
  osmType?: string;
  osmId?: string;
}
