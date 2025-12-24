import React from "react";
import { View } from "react-native";
import { Text, Button } from "react-native-paper";

export default function EmptyState() {
  return (
    <View
      style={{
        padding: 24,
        alignItems: "center",
        justifyContent: "center",
        flex: 1,
      }}
    >
      <Text
        variant="headlineSmall"
        style={{ color: "#e5e7eb", marginBottom: 4 }}
      >
        No reminders yet
      </Text>
      <Text
        style={{
          opacity: 0.7,
          marginTop: 4,
          marginBottom: 16,
          color: "#9ca3af",
          textAlign: "center",
        }}
      >
        Create your first todo with a date & time, and we&apos;ll remind you
        right on schedule.
      </Text>

      <Button
        mode="outlined"
        style={{ borderColor: "#38bdf8" }}
        textColor="#38bdf8"
        icon="bell-plus"
      >
        Tap the + button to start
      </Button>
    </View>
  );
}
