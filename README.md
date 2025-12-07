# 🚀 RoboFleet

<div align="center">

**Real-time Fleet Tracking & Location Sharing Platform**

_A cutting-edge proof-of-concept showcasing real-time GPS tracking, animated markers, and collaborative location sharing_

[![React Native](https://img.shields.io/badge/React%20Native-0.76.6-blue.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-54.0-black.svg)](https://expo.dev/)
[![Convex](https://img.shields.io/badge/Convex-1.30.0-orange.svg)](https://convex.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Configuration](#-configuration)
- [Key Technologies](#-key-technologies)
- [Screenshots](#-screenshots)

---

## 🎯 Overview

**RoboFleet** is a proof-of-concept real-time fleet tracking application built with React Native and powered by Convex for real-time data synchronization. The app enables multiple users to track each other's locations on an interactive dark-themed map with smooth animations, colored trails, and biometric authentication.

### Purpose

This POC demonstrates:

- Real-time location tracking and sharing
- Smooth marker animations with Reanimated
- Background location tracking capabilities
- Real-time data synchronization across multiple users
- Modern UI/UX with glassmorphism and dark themes

---

## ✨ Features

### 🗺️ **Real-time Map Tracking**

- Live GPS location updates every 2 seconds
- Smooth animated marker transitions (800ms duration)
- Color-coded user markers with unique identifiers
- Dark-themed Mapbox map style

### 🎨 **Visual Trail System**

- Neon-colored path trails for each user
- Maintains last 50 location points per user
- Smooth line rendering with blur effects
- Color-matched to user markers

### 📱 **Background Location Tracking**

- Foreground: High accuracy updates (2s interval, 1m distance)
- Background: Balanced accuracy (5s interval, 10m distance)
- Persistent foreground service notification (Android)
- Automatic state management (foreground ↔ background)

### 🔐 **Biometric Authentication**

- Fingerprint and Face ID support
- Beautiful animated login screen with rocket blast effect
- Glassmorphism UI design
- Automatic user registration/login with Convex

### 👥 **Active Users Panel**

- Bottom sheet with user list
- Real-time last sync timestamps
- Color-coded user indicators
- Smart toggle with icon updates

### 🎭 **Advanced Animations**

- Reanimated 3 for smooth 60fps animations
- Shared value-based marker positioning
- Elastic animations for login screen
- Timing-based trail animations

---

## 🛠️ Tech Stack

### **Frontend**

- **React Native** (0.76.6) - Cross-platform mobile framework
- **Expo** (54.0) - Development platform and build tools
- **TypeScript** (5.3) - Type-safe JavaScript
- **React Navigation** (7.1) - Navigation library

### **Mapping & Location**

- **@rnmapbox/maps** (10.2) - Mapbox GL Native integration
- **expo-location** (18.0) - GPS and location services
- **expo-task-manager** - Background task management

### **Real-time Backend**

- **Convex** (1.30) - Real-time database and serverless functions
- **ConvexHttpClient** - HTTP client for background tasks

### **UI & Animations**

- **react-native-reanimated** (3.17) - High-performance animations
- **@gorhom/bottom-sheet** (5.2) - Gesture-driven bottom sheet
- **expo-blur** (15.0) - Native blur effects
- **expo-linear-gradient** (15.0) - Gradient backgrounds

### **Authentication**

- **expo-local-authentication** (15.0) - Biometric authentication
- **react-native-mmkv** (3.2) - Fast key-value storage

### **Utilities**

- **react-native-get-random-values** - UUID generation
- **react-native-gesture-handler** - Touch gesture system

---

## 🏗️ Architecture

### **Data Flow**

```
┌─────────────────┐
│   User Device   │
│  (GPS Tracker)  │
└────────┬────────┘
         │ Location Update
         ▼
┌─────────────────────────────────────┐
│        Convex Backend               │
│  ┌─────────────────────────────┐   │
│  │  location.updateLocation()  │   │
│  │  - Stores GPS coordinates   │   │
│  │  - Updates timestamp        │   │
│  │  - Creates user if needed   │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  location.getActiveUsers()  │   │
│  │  - Queries last 20s window  │   │
│  │  - Joins with user colors   │   │
│  │  - Returns active users     │   │
│  └─────────────────────────────┘   │
└─────────────┬───────────────────────┘
              │ Real-time Subscription
              ▼
┌─────────────────────────────────────┐
│       All Connected Clients         │
│  - Receive location updates         │
│  - Update markers on map            │
│  - Draw animated trails             │
└─────────────────────────────────────┘
```

### **Component Architecture**

```
App.tsx (Convex Provider)
└── Routes
    └── AuthStack
        ├── Login (Biometric Auth)
        └── MapScreen
            ├── Mapbox MapView
            │   ├── My Marker (Dynamic Color)
            │   ├── Remote User Markers
            │   └── Trail LineStrings
            └── Bottom Sheet
                └── Active Users List
```

### **State Management**

- **Location State**: React useState for current GPS coordinates
- **Animated Positions**: Ref-based mutable shared values for smooth animations
- **Paths**: State-based trail coordinate arrays (max 50 points)
- **Rendered Positions**: State for marker rendering (avoids reading shared values)
- **User Color**: Direct query + state fallback system

---

## 🚀 Getting Started

### **Prerequisites**

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- Mapbox account and access token
- Convex account
- Android Studio (for Android) or Xcode (for iOS)

### **Installation**

1. **Clone the repository**

```bash
git clone <repository-url>
cd RoboFleet
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
# Create .env file with:
EXPO_PUBLIC_MAPBOX_TOKEN=your_mapbox_token
EXPO_PUBLIC_CONVEX_URL=your_convex_url
```

4. **Initialize Convex**

```bash
npx convex dev
```

5. **Start the development server**

```bash
npx expo start
```

6. **Run on device**

```bash
# Android
npx expo run:android

# iOS
npx expo run:ios
```

### **First Run**

1. App opens to the Login screen
2. Tap the fingerprint icon for biometric authentication
3. User is auto-registered with a random color
4. MapScreen loads with your location
5. Grant location permissions when prompted
6. Background location permission for continuous tracking (optional)

---

## 📁 Project Structure

```
RoboFleet/
├── app/
│   └── src/
│       ├── routes/
│       │   └── routes.tsx              # Navigation configuration
│       ├── screens/
│       │   ├── auth/
│       │   │   ├── Login.tsx           # Biometric login screen
│       │   │   └── Register.tsx        # Registration screen
│       │   └── map/
│       │       └── MapScreen.tsx       # Main map interface
│       ├── service/
│       │   └── auth.ts                 # Biometric authentication service
│       ├── stacks/
│       │   ├── AppStack.tsx            # Authenticated stack
│       │   └── AuthStack.tsx           # Auth stack with Map
│       ├── storage/
│       │   └── mmkv.ts                 # MMKV storage instance
│       └── utils/
│           ├── background.util.ts      # Background location task
│           └── timeAgo.util.ts         # Time formatting utility
├── convex/
│   ├── location.ts                     # Location mutations & queries
│   ├── user.ts                         # User mutations & queries
│   └── _generated/                     # Auto-generated Convex types
├── assets/                             # Images and static assets
├── app.tsx                             # Root component with Convex provider
├── index.ts                            # Entry point
└── app.json                            # Expo configuration
```

---

## ⚙️ Configuration

### **Convex Schema**

```typescript
// Tables
users {
  userId: string
  color: string
  createdAt: number
  lastActive: number
}

locations {
  userId: string
  lat: number
  lng: number
  updatedAt: number
}
```

### **Location Tracking Settings**

```typescript
// Foreground
accuracy: Location.Accuracy.High
timeInterval: 2000ms
distanceInterval: 1m

// Background
accuracy: Location.Accuracy.Balanced
timeInterval: 5000ms
distanceInterval: 10m
```

### **Active Users Query Window**

- Users shown if location updated within last **20 seconds**
- Trail maintains last **50 location points**

---

## 🔑 Key Technologies

### **Convex Real-time Database**

- Serverless functions with automatic API generation
- Real-time subscriptions via `useQuery`
- Mutations via `useMutation`
- HTTP client for background tasks (`ConvexHttpClient`)

### **React Native Reanimated**

- Uses `makeMutable` for dynamic shared value creation
- `withTiming` for smooth 800ms marker animations
- Avoids reading `.value` during render (strict mode compliant)

### **Mapbox GL Native**

- Dark theme: `mapbox://styles/mapbox/dark-v11`
- Point annotations for markers
- ShapeSource + LineLayer for trails
- Camera follows user location

### **Background Location Tracking**

- TaskManager for background task registration
- Foreground service with notification (Android)
- AppState listener for foreground/background detection
- Automatic cleanup on unmount

---

## 📸 Screenshots

_Beautiful dark-themed interface with neon trails and smooth animations_

### Features Showcase:

- 🎭 Glassmorphic login with rocket animation
- 🗺️ Real-time map with color-coded markers
- 🌈 Neon path trails following user movement
- 📊 Bottom sheet with active users list
- 🔔 Background tracking notification

---

## 🤝 Contributing

This is a proof-of-concept project. Contributions, issues, and feature requests are welcome!

---

## 📝 License

This project is for demonstration purposes.

---

## 👨‍💻 Author

Built with ❤️ using React Native, Convex, and Mapbox

---

<div align="center">

**⭐ Star this repo if you found it helpful!**

</div>
