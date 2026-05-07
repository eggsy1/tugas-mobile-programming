import React from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

interface KanbanColumnProps {
  title: string;
  items: any[];
  onAddPress?: () => void;
  onCardPress?: (item: any) => void;
}

export function KanbanColumn({
  title,
  items,
  onAddPress,
  onCardPress,
}: KanbanColumnProps) {
  // Fungsi penentu warna badge prioritas
  const getPriorityStyles = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return { color: "#ff4d4d", bg: "rgba(255, 77, 77, 0.15)" };
      case "medium":
        return { color: "#eab308", bg: "rgba(234, 179, 8, 0.15)" };
      case "low":
        return { color: "#22c55e", bg: "rgba(34, 197, 94, 0.15)" };
      default:
        return { color: "#a1a1aa", bg: "rgba(161, 161, 170, 0.15)" };
    }
  };

  return (
    <ThemedView style={styles.column}>
      {/* Header Kolom */}
      <View style={styles.columnHeader}>
        <ThemedText style={styles.columnTitle}>{title}</ThemedText>
        <View style={styles.countBadge}>
          <ThemedText style={styles.countText}>{items.length}</ThemedText>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.cardList}
      >
        {items.map((item) => {
          const pStyles = getPriorityStyles(item.priority);

          return (
            <Pressable
              key={item.id}
              onPress={() => onCardPress?.(item)}
              style={({ pressed }) => [
                styles.card,
                pressed && styles.cardPressed,
              ]}
            >
              {/* Badge Prioritas ala Trello */}
              <View style={[styles.badge, { backgroundColor: pStyles.bg }]}>
                <View
                  style={[styles.dot, { backgroundColor: pStyles.color }]}
                />
                <ThemedText
                  style={[styles.priorityLabel, { color: pStyles.color }]}
                >
                  {item.priority || "NORMAL"}
                </ThemedText>
              </View>

              <ThemedText style={styles.eventTitle}>{item.title}</ThemedText>

              {/* Info Tambahan (Lokasi/Tanggal) */}
              <View style={styles.cardFooter}>
                <ThemedText style={styles.dateText}>
                  📅 {item.date || "No Date"}
                </ThemedText>
                {item.location && (
                  <ThemedText style={styles.locationText} numberOfLines={1}>
                    📍 {item.location}
                  </ThemedText>
                )}
              </View>
            </Pressable>
          );
        })}

        {/* Tombol Tambah Kartu */}
        <Pressable
          onPress={onAddPress}
          style={({ pressed }) => [
            styles.addBtn,
            pressed && styles.addBtnPressed,
          ]}
        >
          <ThemedText style={styles.addBtnText}>+ Add a card</ThemedText>
        </Pressable>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  column: {
    width: 290,
    backgroundColor: "#0c0c0e", // Lebih gelap dikit biar kontras
    borderRadius: 20,
    marginRight: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#1f1f22",
    maxHeight: "95%",
  },
  columnHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  columnTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#71717a", // Warna abu-abu ala Trello dashboard
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  countBadge: {
    backgroundColor: "#1f1f22",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  countText: {
    fontSize: 11,
    color: "#ffffff",
    fontWeight: "bold",
  },
  cardList: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#18181b",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#27272a",
    // Efek Shadow halus (untuk iOS)
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    // Elevasi (untuk Android)
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
    borderColor: "#ff0000", // Border merah pas ditekan biar "HIMATIF banget"
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 10,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  priorityLabel: {
    fontSize: 9,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
    lineHeight: 22,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: "column",
    gap: 4,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.03)",
    paddingTop: 10,
  },
  dateText: {
    fontSize: 11,
    color: "#a1a1aa",
    fontWeight: "500",
  },
  locationText: {
    fontSize: 10,
    color: "#71717a",
    fontStyle: "italic",
  },
  addBtn: {
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 4,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#27272a",
  },
  addBtnPressed: {
    backgroundColor: "rgba(255,0,0,0.05)",
    borderColor: "#ff0000",
  },
  addBtnText: {
    color: "#71717a",
    fontSize: 13,
    fontWeight: "600",
  },
});
