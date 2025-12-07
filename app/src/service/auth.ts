import * as LocalAuthentication from "expo-local-authentication";
import "react-native-get-random-values";
import { v4 as uuidv4 } from "uuid";
import { storage } from "../storage/mmkv";

const KEY = "robofleetUid";

export async function unlockWithBiometrics() {
  // biometric scan
  const bio = await LocalAuthentication.authenticateAsync({
    promptMessage: "Unlock RoboFleet",
    disableDeviceFallback: false,
  });

  if (!bio.success) throw new Error("Biometric auth failed");

  // get or create uuid
  let uid = storage.getString(KEY);

  if (!uid) {
    uid = uuidv4();
    storage.set(KEY, uid);
  }

  return uid;
}
