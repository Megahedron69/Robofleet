// app.tsx
import { NavigationContainer } from "@react-navigation/native";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import React from "react";
import Routes from "./app/src/routes/routes";

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

export default function App() {
  return (
    <ConvexProvider client={convex}>
      <NavigationContainer>
        <Routes />
      </NavigationContainer>
    </ConvexProvider>
  );
}
