import React from "react";
import { View } from "react-native";
import { Card, Text, Button, IconButton } from "react-native-paper";
import { formatDateTime } from "../utils/time";

function getStatus(todo) {
  const now = new Date();
  const hasTime = !!todo.remindAt;
  const date = hasTime ? new Date(todo.remindAt) : null;

  if (todo.completed) return { label: "COMPLETED", color: "#22c55e" };
  if (hasTime && date < now) return { label: "MISSED", color: "#f97316" };
  if (hasTime) return { label: "UPCOMING", color: "#38bdf8" };
  return { label: "NO TIME", color: "#9ca3af" };
}

export default function TodoCard({ todo, onToggleDone, onDelete }) {
  const status = getStatus(todo);

  return (
    <Card
      style={{
        marginBottom: 10,
        borderRadius: 18,
        backgroundColor: "#020617",
        borderWidth: 1,
        borderColor: "#1f2937",
      }}
    >
      <View style={{ flexDirection: "row" }}>
        <View
          style={{
            width: 4,
            borderTopLeftRadius: 18,
            borderBottomLeftRadius: 18,
            backgroundColor: status.color,
          }}
        />

        <View style={{ flex: 1 }}>
          <Card.Content style={{ paddingVertical: 10 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text
                  variant="titleMedium"
                  style={{
                    color: "#e5e7eb",
                    fontWeight: "600",
                    textDecorationLine: todo.completed ? "line-through" : "none",
                    opacity: todo.completed ? 0.7 : 1,
                  }}
                >
                  {todo.title}
                </Text>
                <Text style={{ color: "#9ca3af", marginTop: 4, fontSize: 12 }}>
                  {formatDateTime(todo.remindAt)}
                </Text>
              </View>

              <View
                style={{
                  paddingVertical: 3,
                  paddingHorizontal: 8,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: status.color,
                  alignSelf: "flex-start",
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    letterSpacing: 0.5,
                    color: status.color,
                    fontWeight: "600",
                  }}
                >
                  {status.label}
                </Text>
              </View>
            </View>

            {!!todo.note && (
              <Text
                style={{
                  color: "#9ca3af",
                  marginTop: 8,
                  fontSize: 13,
                }}
              >
                {todo.note}
              </Text>
            )}

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 10,
                justifyContent: "space-between",
              }}
            >
              <View>
                {!!todo.notifiedAt && (
                  <Text
                    style={{
                      color: "#6b7280",
                      fontSize: 11,
                    }}
                  >
                    🔔 Sent at {formatDateTime(todo.notifiedAt)}
                  </Text>
                )}
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Button
                  compact
                  mode={todo.completed ? "outlined" : "contained-tonal"}
                  onPress={() => onToggleDone(todo)}
                  style={{ marginRight: 4 }}
                  labelStyle={{ fontSize: 11 }}
                >
                  {todo.completed ? "Undo" : "Mark done"}
                </Button>

                <IconButton
                  icon="trash-can-outline"
                  size={18}
                  onPress={() => onDelete(todo)}
                  iconColor="#f97316"
                />
              </View>
            </View>
          </Card.Content>
        </View>
      </View>
    </Card>
  );
}
