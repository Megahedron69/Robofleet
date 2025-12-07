import { api } from "@/convex/_generated/api";
import { Ionicons } from "@expo/vector-icons";
import BottomSheet, { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import Mapbox from "@rnmapbox/maps";
import { useMutation, useQuery } from "convex/react";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AppState,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { makeMutable, withTiming } from "react-native-reanimated";
import { storage } from "../../storage/mmkv";
import { LOCATION_TASK } from "../../utils/background.util";
import { timeAgo } from "../../utils/timeAgo.util";

Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_TOKEN!);

type AnimatedPosition = {
  lat: { value: number };
  lng: { value: number };
};

type AnimatedPositions = Record<string, AnimatedPosition>;
type PathData = Record<string, [number, number][]>;

export default function MapScreen() {
  const updateLocation = useMutation(api.location.updateLocation);
  const activeUsers = useQuery(api.location.getActiveUsers);
  const myColorFromDb = useQuery(api.user.getUserColor, {
    userId: storage.getString("robofleetUid") || "",
  });

  const [myLocation, setMyLocation] = useState<{ lat: number; lng: number }>();
  const [myColor, setMyColor] = useState<string>("#00eaff");
  const [isBackgroundEnabled, setIsBackgroundEnabled] = useState(false);
  const userId = storage.getString("robofleetUid") || "";

  // Animated marker positions for all users
  const animatedPositions = useRef<AnimatedPositions>({}).current;

  // Path trails: { userId: [[lng, lat], ...] }
  const [paths, setPaths] = useState<PathData>({});

  // Track rendered positions to avoid reading shared values during render
  const [renderedPositions, setRenderedPositions] = useState<
    Record<string, { lat: number; lng: number }>
  >({});

  // ---------------- Bottom Sheet Setup ----------------
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["5%", "45%"], []);
  const [sheetIndex, setSheetIndex] = useState(0);

  const toggleSheet = () => {
    if (sheetIndex === 0) {
      sheetRef.current?.snapToIndex(1); // open to 45%
      setSheetIndex(1);
    } else {
      sheetRef.current?.snapToIndex(0); // close to 5%
      setSheetIndex(0);
    }
  };

  // Start GPS tracking
  useEffect(() => {
    let sub: Location.LocationSubscription;

    const start = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      // Check if background location is available
      const backgroundStatus = await Location.getBackgroundPermissionsAsync();
      if (backgroundStatus.status === "granted") {
        setIsBackgroundEnabled(true);
      }

      sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 2000,
          distanceInterval: 1,
        },
        async (loc) => {
          const { latitude, longitude } = loc.coords;
          setMyLocation({ lat: latitude, lng: longitude });

          if (userId) {
            await updateLocation({
              userId,
              lat: latitude,
              lng: longitude,
            });
          }
        }
      );
    };

    start();
    return () => sub && sub.remove();
  }, [updateLocation, userId]);

  // Setup background location tracking
  useEffect(() => {
    const setupBackgroundLocation = async () => {
      if (!isBackgroundEnabled) return;

      const isTaskRegistered =
        await TaskManager.isTaskRegisteredAsync(LOCATION_TASK);

      if (!isTaskRegistered) {
        try {
          await Location.startLocationUpdatesAsync(LOCATION_TASK, {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 5000,
            distanceInterval: 10,
            foregroundService: {
              notificationTitle: "RoboFleet",
              notificationBody: "Tracking your location in background",
            },
          });
          console.log("Background location started");
        } catch (error) {
          console.error("Failed to start background location:", error);
        }
      }
    };

    setupBackgroundLocation();

    // Handle app state changes
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "background" && isBackgroundEnabled) {
        console.log("App in background - background tracking active");
      } else if (nextAppState === "active") {
        console.log("App in foreground - foreground tracking active");
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isBackgroundEnabled]);

  // Cleanup background location on unmount
  useEffect(() => {
    return () => {
      const cleanup = async () => {
        const isTaskRegistered =
          await TaskManager.isTaskRegisteredAsync(LOCATION_TASK);
        if (isTaskRegistered) {
          await Location.stopLocationUpdatesAsync(LOCATION_TASK);
          console.log("Background location stopped");
        }
      };
      cleanup();
    };
  }, []);

  // Update my color from database
  useEffect(() => {
    if (myColorFromDb) {
      setMyColor(myColorFromDb);
    }
  }, [myColorFromDb]);

  // Handle smooth marker animations + trails
  useEffect(() => {
    if (!activeUsers) return;

    // Extract my color from active users (backup)
    const myUser = activeUsers.find((u) => u.userId === userId);
    if (myUser?.color) {
      setMyColor(myUser.color);
    }

    activeUsers.forEach((u) => {
      // Create animated values if not present
      if (!animatedPositions[u.userId]) {
        animatedPositions[u.userId] = {
          lat: makeMutable(u.lat),
          lng: makeMutable(u.lng),
        };
      } else {
        // Smoothly animate to new position
        animatedPositions[u.userId].lat.value = withTiming(u.lat, {
          duration: 800,
        });
        animatedPositions[u.userId].lng.value = withTiming(u.lng, {
          duration: 800,
        });
      }

      // Update trail path
      setPaths((prev) => {
        const existingPoints = prev[u.userId] || [];
        const newPoint: [number, number] = [u.lng, u.lat];
        const newPoints: [number, number][] = [
          ...existingPoints,
          newPoint,
        ].slice(-50); // Keep last 50 points

        return {
          ...prev,
          [u.userId]: newPoints,
        };
      });

      // Sync rendered position from latest user data
      setRenderedPositions((prev) => ({
        ...prev,
        [u.userId]: { lat: u.lat, lng: u.lng },
      }));
    });
  }, [activeUsers, animatedPositions, userId]);

  if (!myLocation)
    return <View style={{ flex: 1, backgroundColor: "black" }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* Toggle Button */}
      <TouchableOpacity style={styles.toggleButton} onPress={toggleSheet}>
        <Ionicons
          name={sheetIndex === 0 ? "list-outline" : "close-outline"}
          size={28}
          color="white"
        />
      </TouchableOpacity>

      <Mapbox.MapView
        style={styles.map}
        styleURL="mapbox://styles/mapbox/dark-v11"
        logoEnabled={false}
        compassEnabled={false}
        scaleBarEnabled={false}
      >
        <Mapbox.Camera
          zoomLevel={15}
          centerCoordinate={[myLocation.lng, myLocation.lat]}
        />

        {/* My Marker */}
        <Mapbox.PointAnnotation
          id="me"
          coordinate={[myLocation.lng, myLocation.lat]}
        >
          <View style={[styles.myMarker, { backgroundColor: myColor }]} />
        </Mapbox.PointAnnotation>

        {/* Remote Users */}
        {activeUsers?.map((u) => {
          const pos = renderedPositions[u.userId];
          if (!pos) return null;

          return (
            <Mapbox.PointAnnotation
              key={u._id}
              id={u.userId}
              coordinate={[pos.lng, pos.lat]}
            >
              <View
                style={[styles.otherMarker, { backgroundColor: u.color }]}
              />
            </Mapbox.PointAnnotation>
          );
        })}

        {/* Neon Trails */}
        {Object.entries(paths).map(([uid, coords]) => {
          const typedCoords = coords as [number, number][];
          if (typedCoords.length < 2) return null;

          const userColor =
            activeUsers?.find((u) => u.userId === uid)?.color || "white";

          return (
            <Mapbox.ShapeSource
              key={`src-${uid}`}
              id={`src-${uid}`}
              shape={{
                type: "Feature",
                properties: {},
                geometry: { type: "LineString", coordinates: typedCoords },
              }}
            >
              <Mapbox.LineLayer
                id={`line-${uid}`}
                style={{
                  lineWidth: 4,
                  lineColor: userColor,
                  lineOpacity: 0.7,
                  lineCap: "round",
                  lineJoin: "round",
                  lineBlur: 1.2,
                }}
              />
            </Mapbox.ShapeSource>
          );
        })}
      </Mapbox.MapView>

      <BottomSheet
        ref={sheetRef}
        snapPoints={snapPoints}
        index={0}
        enablePanDownToClose={false}
        onChange={(i) => setSheetIndex(i)}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.handleIndicator}
      >
        <View style={styles.sheetContainer}>
          <Text style={styles.sheetTitle}>Active Users</Text>

          <BottomSheetFlatList
            data={activeUsers}
            keyExtractor={(item: any) => item.userId}
            scrollEnabled={false}
            renderItem={({ item }: { item: any }) => (
              <View style={styles.userRow}>
                <View
                  style={[styles.userColorDot, { backgroundColor: item.color }]}
                />

                <View style={styles.userInfoContainer}>
                  <Text style={styles.userId}>{item.userId}</Text>
                  <Text style={styles.lastSeen}>
                    Last sync: {timeAgo(item.updatedAt)}
                  </Text>
                </View>
              </View>
            )}
          />
        </View>
      </BottomSheet>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  toggleButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 50,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 10,
    borderRadius: 30,
  },

  map: { flex: 1 },
  myMarker: {
    width: 26,
    height: 26,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "white",
  },
  otherMarker: {
    width: 20,
    height: 20,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "white",
  },
  // BottomSheet styles
  sheetBackground: {
    backgroundColor: "#1a1a1a",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  handleIndicator: {
    backgroundColor: "#444",
  },
  sheetContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    color: "#ffffff",
  },
  sheetContent: {
    paddingBottom: 40,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 8,
    paddingVertical: 10,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
  },
  userColorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
  },
  userInfoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  userId: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  lastSeen: {
    color: "#888888",
    fontSize: 12,
    fontWeight: "400",
  },
});
