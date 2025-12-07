import { api } from "@/convex/_generated/api";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useMutation } from "convex/react";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { unlockWithBiometrics } from "../../service/auth";

export default function Login() {
  const nav = useNavigation<any>();
  const loginUser = useMutation(api.user.registerOrLogin);

  const float = useSharedValue(0);
  const rocketBlast = useSharedValue(0);

  useEffect(() => {
    float.value = withTiming(1, {
      duration: 600,
      easing: Easing.inOut(Easing.quad),
    });
  }, [float]);

  const rocketAnimatedStyle = useAnimatedStyle(() => {
    const floatValue = float.value;
    const blastValue = rocketBlast.value;

    return {
      transform: [
        {
          translateY: blastValue
            ? withTiming(-600, {
                duration: 900,
                easing: Easing.out(Easing.cubic),
              })
            : withTiming(0, { duration: 600 }),
        },
        {
          scale: withTiming(floatValue ? 1.2 : 0.8, {
            duration: 600,
            easing: Easing.elastic(1.2),
          }),
        },
      ],
      opacity: withTiming(floatValue, { duration: 600 }),
    };
  });

  const handleUnlock = async () => {
    try {
      const id = await unlockWithBiometrics();

      // Convex: register or login user
      await loginUser({ userId: id });

      // Blast animation
      rocketBlast.value = 1;

      setTimeout(() => {
        nav.navigate("Map");
      }, 800);
    } catch (e) {
      console.log("Biometric fail:", e);
    }
  };

  const glassExitStyle = useAnimatedStyle(() => {
    const blastValue = rocketBlast.value;

    return {
      opacity: blastValue
        ? withTiming(0, { duration: 500 })
        : withTiming(1, { duration: 500 }),
      transform: [
        {
          translateY: blastValue
            ? withTiming(50, { duration: 500 })
            : withTiming(0),
        },
      ],
    };
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Space gradient */}
      <LinearGradient
        colors={["#3b0d74", "#24005a", "#120038", "#050014"]}
        style={{ flex: 1 }}
      >
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />

        <View style={styles.container}>
          {/* Huge animated rocket */}
          <Animated.View
            style={[styles.logoContainer, rocketAnimatedStyle]}
            entering={FadeInDown.delay(200).duration(600)}
          >
            <Image
              source={require("../../../../assets/images/android-icon-foreground.png")}
              style={{ width: 140, height: 140 }}
              resizeMode="contain"
            />
            <Text style={styles.logoText}>RoboFleet</Text>
          </Animated.View>

          {/* Biometric Glass Card */}
          <Animated.View
            style={[styles.glassCard, glassExitStyle]}
            entering={FadeInDown.delay(200).duration(600)}
          >
            <BlurView
              intensity={70}
              tint="light"
              experimentalBlurMethod="dimezisBlurView"
              style={styles.innerGlass}
            >
              <Text style={styles.unlockTitle}>Biometric Unlock</Text>

              <TouchableOpacity
                onPress={handleUnlock}
                activeOpacity={0.8}
                style={styles.bioButton}
              >
                <Ionicons name="finger-print" size={52} color="white" />
              </TouchableOpacity>

              <Text style={styles.bioHint}>
                Scan your fingerprint or face to continue
              </Text>
            </BlurView>
          </Animated.View>
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 26,
    justifyContent: "center",
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 50,
  },

  logoText: {
    fontSize: 36,
    fontWeight: "700",
    color: "white",
    marginTop: 16,
  },

  glassCard: {
    borderRadius: 30,
    overflow: "hidden",
  },

  innerGlass: {
    padding: 26,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
  },

  unlockTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: "white",
    marginBottom: 20,
  },

  bioButton: {
    width: 110,
    height: 110,
    borderRadius: 110,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.20)",
    marginBottom: 14,
  },

  bioHint: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
  },
});
