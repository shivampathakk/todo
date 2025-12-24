import React from "react";
import { PaperProvider } from "react-native-paper";
import { appTheme } from "./src/theme/theme";
import HomeScreen from "./src/screens/HomeScreen";

export default function App() {
  return (
    <PaperProvider theme={appTheme}>
      <HomeScreen />
    </PaperProvider>
  );
}
