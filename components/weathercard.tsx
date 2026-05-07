import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

export function WeatherCard() {
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const API_KEY = "d2ee570d30e297d05fa8b15710a2d73f";
  const CITY = "Bandung";

  useEffect(() => {
    fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${API_KEY}&units=metric`,
    )
      .then((res) => res.json())
      .then((data) => {
        setWeather(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <ThemedView style={styles.card}>
        <ActivityIndicator color="#ff0000" />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.card}>
      <ThemedText style={styles.city}>{weather?.name || "Bandung"}</ThemedText>
      <ThemedText style={styles.temp}>
        {Math.round(weather?.main?.temp || 0)}°C
      </ThemedText>
      <ThemedText style={styles.desc}>
        {weather?.weather ? weather.weather[0].description : "Awan mendung"}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#09090b",
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#27272a",
    alignItems: "center",
    marginVertical: 15,
  },
  city: {
    fontSize: 14,
    color: "#a1a1aa",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  temp: {
    fontSize: 42,
    fontWeight: "900",
    color: "#ffffff",
    marginVertical: 5,
  },
  desc: {
    fontSize: 12,
    color: "#ff0000",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
