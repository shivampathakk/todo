import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { FAB, Text, Surface, Divider } from "react-native-paper";

import Header from "../components/Header";
import EmptyState from "../components/EmptyState";
import TodoCard from "../components/TodoCard";
import TodoModal from "../components/TodoModal";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  listTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  upsertDeviceToken,
} from "../api/api";
import { getOrCreateDeviceId } from "../utils/device";
import { initFCM, getFCMToken, onTokenRefresh } from "../notifications/fcm";

export default function HomeScreen() {
  const [todos, setTodos] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    try {
      setLoading(true);
      const data = await listTodos();
      setTodos(data);
    } finally {
      setLoading(false);
    }
  };

  const summary = useMemo(() => {
    const now = new Date();
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const upcoming = todos.filter(
      (t) => !t.completed && t.remindAt && new Date(t.remindAt) >= now
    ).length;
    return { total, completed, upcoming };
  }, [todos]);

  const registerTokenToServer = async () => {
    try {
      const deviceId = await getOrCreateDeviceId();
      const token = await getFCMToken();

      if (!token) {
        console.log("❌ FCM token missing");
        return;
      }

      await upsertDeviceToken({
        deviceId,
        token,
        platform: "android",
        updatedAt: new Date().toISOString(),
      });

      const unsub = onTokenRefresh(async (newToken) => {
        if (!newToken) return;
        await upsertDeviceToken({
          deviceId,
          token: newToken,
          platform: "android",
          updatedAt: new Date().toISOString(),
        });
      });

      return unsub;
    } catch (e) {
      console.log("registerTokenToServer error:", e);
    }
  };

  useEffect(() => {
    let cleanupFCM;
    let unsubTokenRefresh;
    let intervalId;

    (async () => {
      await refresh();

      cleanupFCM = await initFCM({
        onOpenTodo: (todoId) => {
          console.log("Opened from notification todoId:", todoId);
        },
      });

      unsubTokenRefresh = await registerTokenToServer();

      intervalId = setInterval(() => {
        refresh();
      }, 15000);
    })();

    return () => {
      cleanupFCM && cleanupFCM();
      unsubTokenRefresh && unsubTokenRefresh();
      intervalId && clearInterval(intervalId);
    };
  }, []);

  const addTodo = async ({ title, note, remindAt }) => {
    await createTodo({
      title,
      note,
      remindAt,
      completed: false,
      createdAt: new Date().toISOString(),
      notifiedAt: null,
    });
    setModalVisible(false);
    await refresh();
  };

  const toggleDone = async (t) => {
    await updateTodo(t.id, { completed: !t.completed });
    await refresh();
  };

  const remove = async (t) => {
    await deleteTodo(t.id);
    await refresh();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0f172a" }}>
      <Header />

      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 4 }}>
        <Surface
          style={{
            borderRadius: 20,
            padding: 14,
            backgroundColor: "#111827",
            elevation: 2,
          }}
        >
          <Text
            variant="titleMedium"
            style={{ color: "#e5e7eb", marginBottom: 8 }}
          >
            Today&apos;s Overview
          </Text>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View>
              <Text style={{ color: "#9ca3af", fontSize: 12 }}>Total</Text>
              <Text style={{ color: "#e5e7eb", fontSize: 18, fontWeight: "600" }}>
                {summary.total}
              </Text>
            </View>

            <Divider
              style={{ height: 36, width: 1, backgroundColor: "#1f2937" }}
            />

            <View>
              <Text style={{ color: "#9ca3af", fontSize: 12 }}>Upcoming</Text>
              <Text style={{ color: "#38bdf8", fontSize: 18, fontWeight: "600" }}>
                {summary.upcoming}
              </Text>
            </View>

            <Divider
              style={{ height: 36, width: 1, backgroundColor: "#1f2937" }}
            />

            <View>
              <Text style={{ color: "#9ca3af", fontSize: 12 }}>Completed</Text>
              <Text style={{ color: "#22c55e", fontSize: 18, fontWeight: "600" }}>
                {summary.completed}
              </Text>
            </View>
          </View>
        </Surface>
      </View>
      <ScrollView>
      <View
        style={{
          flex: 1,
          paddingHorizontal: 16,
          paddingTop: 8,
          backgroundColor: "#020617",
        }}
      >
        {todos.length === 0 && !loading ? (
          <EmptyState />
        ) : (
          todos.map((item) => (
            <TodoCard
              key={String(item.id)}
              todo={item}
              onToggleDone={toggleDone}
              onDelete={remove}
            />
          ))
        )}
      </View>
      </ScrollView>
      <FAB
        icon="plus"
        style={{
          position: "absolute",
          right: 20,
          bottom: 70,
          borderRadius: 20,
          backgroundColor: "#22c55e",
        }}
        color="#020617"
        onPress={() => setModalVisible(true)}
      />

      <TodoModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={addTodo}
      />
      
    </SafeAreaView>
  );
}
