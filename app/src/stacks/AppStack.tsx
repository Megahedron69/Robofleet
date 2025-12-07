// src/stacks/AppStack.tsx
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import MapScreen from "../screens/map/MapScreen";

const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Map" component={MapScreen} />
    </Stack.Navigator>
  );
}
