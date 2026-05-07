import { KanbanColumn } from "@/components/kanbancolumn";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import {
  createData,
  deleteDataById,
  subscribeToCollection,
  updateDataById,
} from "../../src/service/database";

interface EventItem {
  id: string;
  title: string;
  date: string;
  status: string;
  priority?: string;
  location?: string;
}

const parseDate = (dateStr: string) => {
  const months: { [key: string]: number } = {
    januari: 0,
    februari: 1,
    maret: 2,
    april: 3,
    mei: 4,
    juni: 5,
    juli: 6,
    agustus: 7,
    september: 8,
    oktober: 9,
    november: 10,
    desember: 11,
  };
  const parts = (dateStr || "").toLowerCase().split(" ");
  if (parts.length < 3) return new Date(0);
  const day = parseInt(parts[0]);
  const month = months[parts[1]] ?? 0;
  const year = parseInt(parts[2]);
  return new Date(year, month, day);
};

export default function JadwalScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    if (typeof subscribeToCollection === "function") {
      const unsubscribe = subscribeToCollection(
        "events",
        (data: EventItem[]) => {
          setEvents(data);
        },
      );
      return () => unsubscribe();
    }
  }, []);

  const handleAdd = (status: string = "upcoming") => {
    Alert.prompt(
      "1. Nama Acara",
      `Masukkan nama agenda untuk ${status.toUpperCase()}:`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Lanjut",
          onPress: (titleInput: string | undefined) => {
            if (!titleInput) return;
            Alert.prompt(
              "2. Prioritas",
              "Ketik: high, medium, atau low",
              [
                {
                  text: "Lanjut",
                  onPress: (priorityInput: string | undefined) => {
                    const finalPriority =
                      priorityInput?.toLowerCase().trim() || "medium";
                    Alert.prompt(
                      "3. Tanggal",
                      "Contoh: 12 Mei 2026",
                      [
                        {
                          text: "Simpan",
                          onPress: async (dateInput: string | undefined) => {
                            try {
                              await createData("events", {
                                title: titleInput,
                                date: dateInput || "10 Mei 2026",
                                status: status.toLowerCase(),
                                priority: finalPriority,
                                location: "Sekretariat HIMATIF",
                                createdAt: new Date().toISOString(),
                              });
                            } catch (error) {
                              Alert.alert("Error", "Gagal simpan ke Firebase");
                            }
                          },
                        },
                      ],
                      "plain-text",
                      "10 Mei 2026",
                    );
                  },
                },
              ],
              "plain-text",
              "",
            );
          },
        },
      ],
      "plain-text",
    );
  };

  const handleCardPress = (event: EventItem) => {
    Alert.alert("Manajemen Acara", `Pilih aksi untuk "${event.title}":`, [
      {
        text: "Edit Detail",
        onPress: () => {
          Alert.prompt(
            "Edit Nama Acara",
            "",
            [
              { text: "Batal", style: "cancel" },
              {
                text: "Lanjut",
                onPress: (newTitle: string | undefined) => {
                  Alert.prompt(
                    "Edit Prioritas",
                    "high / medium / low",
                    [
                      {
                        text: "Lanjut",
                        onPress: (newPriority: string | undefined) => {
                          Alert.prompt(
                            "Edit Tanggal",
                            "Format: 15 Mei 2026",
                            [
                              {
                                text: "Simpan Perubahan",
                                onPress: async (
                                  newDate: string | undefined,
                                ) => {
                                  try {
                                    await updateDataById("events", event.id, {
                                      title: newTitle || event.title,
                                      priority:
                                        newPriority?.toLowerCase().trim() ||
                                        event.priority,
                                      date: newDate || event.date,
                                    });
                                  } catch (error) {
                                    Alert.alert(
                                      "Error",
                                      "Gagal memperbarui data",
                                    );
                                  }
                                },
                              },
                            ],
                            "plain-text",
                            event.date,
                          );
                        },
                      },
                    ],
                    "plain-text",
                    event.priority,
                  );
                },
              },
            ],
            "plain-text",
            event.title,
          );
        },
      },
      {
        text: "Ubah Status",
        onPress: () => {
          Alert.prompt(
            "Status Baru",
            "upcoming / active / completed",
            [
              {
                text: "Update",
                onPress: async (newStatus: string | undefined) => {
                  if (newStatus) {
                    await updateDataById("events", event.id, {
                      status: newStatus.toLowerCase().trim(),
                    });
                  }
                },
              },
            ],
            "plain-text",
            event.status,
          );
        },
      },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => {
          Alert.alert("Konfirmasi", "Hapus acara ini?", [
            { text: "Batal", style: "cancel" },
            {
              text: "Ya, Hapus",
              onPress: async () => await deleteDataById("events", event.id),
            },
          ]);
        },
      },
      { text: "Batal", style: "cancel" },
    ]);
  };

  const sortedEvents = [...events].sort(
    (a, b) => parseDate(a.date).getTime() - parseDate(b.date).getTime(),
  );

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/")
          }
        >
          <ThemedText style={styles.backBtn}>← Dashboard</ThemedText>
        </Pressable>
        <ThemedText type="title" style={styles.title}>
          HIMATIF BOARD
        </ThemedText>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.boardScroll}
      >
        <KanbanColumn
          title="Upcoming"
          items={sortedEvents.filter((e) => e.status === "upcoming")}
          onAddPress={() => handleAdd("upcoming")}
          onCardPress={handleCardPress}
        />
        <KanbanColumn
          title="In Progress"
          items={sortedEvents.filter((e) => e.status === "active")}
          onAddPress={() => handleAdd("active")}
          onCardPress={handleCardPress}
        />
        <KanbanColumn
          title="Done"
          items={sortedEvents.filter((e) => e.status === "completed")}
          onAddPress={() => handleAdd("completed")}
          onCardPress={handleCardPress}
        />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000000" },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    marginBottom: 20,
    zIndex: 10,
    backgroundColor: "#000",
  },
  backBtn: { color: "#ff0000", fontWeight: "bold", marginBottom: 10 },
  title: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -1,
  },
  boardScroll: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    flexDirection: "row",
    alignItems: "flex-start",
  },
});
