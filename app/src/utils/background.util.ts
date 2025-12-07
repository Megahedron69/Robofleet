import { api } from "@/convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";
import * as TaskManager from "expo-task-manager";
import { storage } from "../storage/mmkv";

const convexClient = new ConvexHttpClient(process.env.EXPO_PUBLIC_CONVEX_URL!);

export const LOCATION_TASK = "robofleet-background-location";

TaskManager.defineTask(LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.log("Background Task Error:", error);
    return;
  }

  if (!data) return;

  const { locations } = data as any;
  if (!locations?.length) return;

  const { latitude, longitude } = locations[0].coords;

  const userId = storage.getString("robofleetUid");
  if (!userId) return;

  try {
    await convexClient.mutation(api.location.updateLocation, {
      userId,
      lat: latitude,
      lng: longitude,
    });
  } catch (err) {
    console.log("Convex background update failed:", err);
  }
});
