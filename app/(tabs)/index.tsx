import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from "react-native";
import React, { useState, useCallback } from "react";
import { createTicketAPI, getQueueAPI } from "../services/api";

// Types
interface Ticket {
  ticketId: string;
  ticketType: string;
  currentPriority: number;
  displacementCount: number;
  queuePosition: number;
  currentStatus: string;
  createdAt: string;
}

const Index = () => {
  const [selectedType, setSelectedType] = useState<"billing" | "technical">("billing");
  const [ticketData, setTicketData] = useState<Ticket | null>(null);
  const [queue, setQueue] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  // Create a new ticket
  const createTicket = async () => {
    setLoading(true);
    try {
      const data = await createTicketAPI(selectedType);
      setTicketData(data.ticket);
      Alert.alert("Success", `Ticket ${data.ticket.ticketId} created!`);
    } catch (error: any) {
      const msg =
        error?.response?.data?.message || error?.message || "Network error";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  // Fetch queue
  const fetchQueue = async () => {
    setRefreshing(true);
    try {
      const data = await getQueueAPI();
      setQueue(data.queue);
      setShowQueue(true);
    } catch (error: any) {
      const msg =
        error?.response?.data?.message || error?.message || "Network error";
      Alert.alert("Error", msg);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    fetchQueue();
  }, []);

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "waiting":
        return "#F59E0B";
      case "assigned":
        return "#3B82F6";
      case "completed":
        return "#10B981";
      default:
        return "#6B7280";
    }
  };

  // Get priority label
  const getPriorityLabel = (priority: number) => {
    if (priority >= 5) return "🔴 Critical";
    if (priority >= 3) return "🟡 High";
    if (priority >= 2) return "🟠 Medium";
    return "🟢 Normal";
  };

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.heading}>🎫 Support Queue</Text>
        <Text style={styles.subHeading}>
          Real-Time Intelligent Queue System
        </Text>
      </View>

      {/* Ticket Type Selection */}
      <Text style={styles.sectionLabel}>Select Ticket Type</Text>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            selectedType === "billing" && styles.activeButton,
          ]}
          onPress={() => setSelectedType("billing")}
          activeOpacity={0.7}
        >
          <Text style={styles.typeEmoji}>💳</Text>
          <Text
            style={[
              styles.buttonText,
              selectedType === "billing" && styles.activeButtonText,
            ]}
          >
            Billing
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.typeButton,
            selectedType === "technical" && styles.activeButton,
          ]}
          onPress={() => setSelectedType("technical")}
          activeOpacity={0.7}
        >
          <Text style={styles.typeEmoji}>🔧</Text>
          <Text
            style={[
              styles.buttonText,
              selectedType === "technical" && styles.activeButtonText,
            ]}
          >
            Technical
          </Text>
        </TouchableOpacity>
      </View>

      {/* Create Ticket Button */}
      <TouchableOpacity
        style={[styles.createButton, loading && styles.disabledButton]}
        onPress={createTicket}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.createButtonText}>Create Ticket</Text>
        )}
      </TouchableOpacity>

      {/* Created Ticket Info */}
      {ticketData && (
        <View style={styles.ticketCard}>
          <Text style={styles.cardTitle}>Your Ticket</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Ticket ID</Text>
            <Text style={styles.infoValue}>{ticketData.ticketId}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Type</Text>
            <Text style={styles.infoValue}>
              {ticketData.ticketType === "billing" ? "💳 Billing" : "🔧 Technical"}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Priority</Text>
            <Text style={styles.infoValue}>
              {getPriorityLabel(ticketData.currentPriority)}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Queue Position</Text>
            <View style={styles.positionBadge}>
              <Text style={styles.positionText}>
                #{ticketData.queuePosition}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(ticketData.currentStatus) + "20" },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: getStatusColor(ticketData.currentStatus) },
                ]}
              >
                {ticketData.currentStatus.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Displaced</Text>
            <Text style={styles.infoValue}>
              {ticketData.displacementCount}/3
            </Text>
          </View>
        </View>
      )}

      {/* View Queue Button */}
      <TouchableOpacity
        style={styles.queueButton}
        onPress={fetchQueue}
        activeOpacity={0.8}
      >
        <Text style={styles.queueButtonText}>
          {showQueue ? "🔄 Refresh Queue" : "📋 View Queue"}
        </Text>
      </TouchableOpacity>

      {/* Queue List */}
      {showQueue && (
        <View style={styles.queueContainer}>
          <Text style={styles.cardTitle}>
            Queue ({queue.length} tickets)
          </Text>
          {queue.length === 0 ? (
            <Text style={styles.emptyText}>No tickets in queue</Text>
          ) : (
            queue.map((item) => (
              <View key={item.ticketId} style={styles.queueItem}>
                <View style={styles.queueLeft}>
                  <Text style={styles.queuePosition}>#{item.queuePosition}</Text>
                </View>
                <View style={styles.queueRight}>
                  <Text style={styles.queueTicketId}>{item.ticketId}</Text>
                  <Text style={styles.queueMeta}>
                    {item.ticketType === "billing" ? "💳" : "🔧"}{" "}
                    {item.ticketType} • Priority: {item.currentPriority} •
                    Displaced: {item.displacementCount}/3
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

export default Index;

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: "#0F172A",
  },

  container: {
    padding: 20,
    paddingTop: 60,
  },

  header: {
    marginBottom: 30,
  },

  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#F8FAFC",
    marginBottom: 4,
  },

  subHeading: {
    fontSize: 14,
    color: "#94A3B8",
    fontWeight: "400",
  },

  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
  },

  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },

  typeButton: {
    flex: 1,
    backgroundColor: "#1E293B",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#334155",
  },

  activeButton: {
    backgroundColor: "#1D4ED8",
    borderColor: "#3B82F6",
  },

  typeEmoji: {
    fontSize: 24,
    marginBottom: 6,
  },

  buttonText: {
    color: "#94A3B8",
    fontWeight: "600",
    fontSize: 14,
  },

  activeButtonText: {
    color: "#FFFFFF",
  },

  createButton: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 24,
  },

  disabledButton: {
    backgroundColor: "#1E40AF",
    opacity: 0.7,
  },

  createButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  ticketCard: {
    backgroundColor: "#1E293B",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#334155",
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#F8FAFC",
    marginBottom: 16,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },

  infoLabel: {
    fontSize: 14,
    color: "#94A3B8",
    fontWeight: "500",
  },

  infoValue: {
    fontSize: 14,
    color: "#F1F5F9",
    fontWeight: "600",
  },

  positionBadge: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 20,
  },

  positionText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusText: {
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 0.5,
  },

  queueButton: {
    backgroundColor: "#1E293B",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#334155",
    marginBottom: 20,
  },

  queueButtonText: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "600",
  },

  queueContainer: {
    backgroundColor: "#1E293B",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#334155",
  },

  emptyText: {
    color: "#64748B",
    textAlign: "center",
    paddingVertical: 20,
  },

  queueItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },

  queueLeft: {
    width: 50,
    alignItems: "center",
  },

  queuePosition: {
    fontSize: 18,
    fontWeight: "800",
    color: "#3B82F6",
  },

  queueRight: {
    flex: 1,
    marginLeft: 12,
  },

  queueTicketId: {
    fontSize: 13,
    fontWeight: "600",
    color: "#E2E8F0",
    marginBottom: 2,
  },

  queueMeta: {
    fontSize: 12,
    color: "#64748B",
  },
});
