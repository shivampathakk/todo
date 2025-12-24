import React from "react";
import { Appbar } from "react-native-paper";

export default function Header() {
  return (
    <Appbar.Header>
      <Appbar.Content
        title="Todo Reminder"
        subtitle="Smart reminders, clean UI"
      />
    </Appbar.Header>
  );
}
