import React, { useState } from "react";
import { View, Platform } from "react-native";
import { Portal, Modal, Text, TextInput, Button } from "react-native-paper";
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";

export default function TodoModal({ visible, onClose, onSave }) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [remindAt, setRemindAt] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  const reset = () => {
    setTitle("");
    setNote("");
    setRemindAt(new Date());
    setShowPicker(false);
  };

  const save = async () => {
    if (!title.trim()) return;
    await onSave({
      title: title.trim(),
      note: note.trim(),
      remindAt: remindAt.toISOString(),
    });
    reset();
  };

  const openAndroidPicker = () => {
    const current = remindAt || new Date();

    DateTimePickerAndroid.open({
      value: current,
      mode: "date",
      onChange: (event, selectedDate) => {
        if (event.type === "dismissed" || !selectedDate) return;
        const pickedDate = selectedDate;

        DateTimePickerAndroid.open({
          value: pickedDate,
          mode: "time",
          is24Hour: false,
          onChange: (event2, selectedTime) => {
            if (event2.type === "dismissed" || !selectedTime) return;

            const finalDate = new Date(
              pickedDate.getFullYear(),
              pickedDate.getMonth(),
              pickedDate.getDate(),
              selectedTime.getHours(),
              selectedTime.getMinutes(),
              0,
              0
            );
            setRemindAt(finalDate);
          },
        });
      },
    });
  };

  const onPressPickTime = () => {
    if (Platform.OS === "android") {
      openAndroidPicker();
    } else {
      setShowPicker(true);
    }
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={() => {
          onClose();
          reset();
        }}
        contentContainerStyle={{
          margin: 16,
          padding: 16,
          backgroundColor: "white",
          borderRadius: 18,
        }}
      >
        <Text variant="titleLarge" style={{ marginBottom: 12 }}>
          New Todo
        </Text>

        <TextInput
          label="Title"
          mode="outlined"
          value={title}
          onChangeText={setTitle}
          style={{ marginBottom: 10 }}
        />

        <TextInput
          label="Note (optional)"
          mode="outlined"
          multiline
          value={note}
          onChangeText={setNote}
          style={{ marginBottom: 10 }}
        />

        <Button mode="outlined" onPress={onPressPickTime} style={{ marginBottom: 8 }}>
          Pick reminder time: {remindAt.toLocaleString()}
        </Button>

        {Platform.OS === "ios" && showPicker && (
          <DateTimePicker
            value={remindAt}
            mode="datetime"
            display="default"
            onChange={(event, date) => {
              if (!date) return;
              setShowPicker(false);
              setRemindAt(date);
            }}
          />
        )}

        <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 14 }}>
          <Button
            onPress={() => {
              onClose();
              reset();
            }}
            style={{ marginRight: 8 }}
          >
            Cancel
          </Button>
          <Button mode="contained" onPress={save}>
            Save
          </Button>
        </View>

        <Text style={{ marginTop: 10, opacity: 0.7 }}>
          Reminder will be sent by push-scheduler at exact time.
        </Text>
      </Modal>
    </Portal>
  );
}
