// Home screen: the house with 4 rooms (2×2 grid from the sketch) + live currency line from the API.
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useBudget } from '../BudgetContext';
import { fetchUsdRates, RatesResponse } from '../api';
import { getRoomStatus, RoomStatus, ROOMS, RootStackParamList, STATUS_LOOK } from '../types';
import StatusChip from '../components/StatusChip';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const { budgets, spentThisMonth } = useBudget();
  const total = spentThisMonth();

  // ★ API — load exchange rates, with loading and error states
  const [rates, setRates] = useState<RatesResponse | null>(null);
  const [apiError, setApiError] = useState(false);
  const loadRates = () => {
    setApiError(false);
    fetchUsdRates()
      .then(setRates)
      .catch(() => setApiError(true));
  };
  useEffect(loadRates, []);

  // Gentle alert for rooms that are close to or over their goal
  const needsAttention = ROOMS.filter(
    (r) => getRoomStatus(spentThisMonth(r.params.category), budgets[r.params.category]) !== RoomStatus.Tidy,
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.logo}>ARCA</Text>

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Spent this month</Text>
        <Text style={styles.total}>${total.toFixed(2)}</Text>
        {rates ? (
          <Text style={styles.rates}>
            ≈ €{(total * rates.rates.EUR).toFixed(2)} · £{(total * rates.rates.GBP).toFixed(2)} (rates {rates.date})
          </Text>
        ) : apiError ? (
          <Pressable onPress={loadRates}>
            <Text style={styles.rates}>Offline: currency rates unavailable. Tap to retry.</Text>
          </Pressable>
        ) : (
          <Text style={styles.rates}>Loading currency rates…</Text>
        )}
      </View>

      <View style={styles.roof} />
      <View style={styles.house}>
        {ROOMS.map((room) => {
          const { category, roomName, emoji, label, examples } = room.params;
          const spent = spentThisMonth(category);
          const budget = budgets[category];
          const status = getRoomStatus(spent, budget);
          const look = STATUS_LOOK[status];
          const pct = budget > 0 ? Math.min(spent / budget, 1) : 1;
          return (
            <Pressable
              key={room.screen}
              style={[styles.room, { backgroundColor: look.color }]}
              // ★ DATA PASSING — send this room's info to its screen
              onPress={() => navigation.navigate(room.screen, room.params)}
            >
              {/* ⓘ explains what spending belongs in this room */}
              <Pressable
                style={styles.info}
                hitSlop={12}
                accessibilityLabel={`What goes in the ${roomName}?`}
                onPress={() => Alert.alert(`What goes in the ${roomName}?`, `${label}: ${examples}`)}
              >
                <Text style={styles.infoText}>ⓘ</Text>
              </Pressable>
              <Text style={styles.roomEmoji}>{emoji}</Text>
              <Text style={styles.roomName}>{roomName}</Text>
              <Text style={styles.roomCategory}>{label}</Text>
              <StatusChip status={status} style={{ alignSelf: 'center' }} />
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: status === RoomStatus.Messy ? '#B5654A' : '#B5835A' }]} />
              </View>
              <Text style={styles.roomMoney}>
                ${spent.toFixed(0)} / ${budget.toFixed(0)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {needsAttention.length > 0 && (
        <View style={styles.alert}>
          <Text style={styles.alertText}>
            🧺 {needsAttention.map((r) => r.params.roomName).join(', ')} could use a little tidying. You've got this!
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: '#FBF6EC' },
  container: { padding: 20, paddingTop: 70, alignItems: 'center' },
  logo: { fontSize: 44, fontWeight: '900', letterSpacing: 6, color: '#4A3B2A', marginBottom: 16 },
  info: { position: 'absolute', top: 6, right: 6, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  infoText: { fontSize: 20, color: '#8A5F3C' },
  totalCard: { width: '100%', backgroundColor: '#FFFDF8', borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#E8D9BC', marginBottom: 20 },
  totalLabel: { color: '#8A7457' },
  total: { fontSize: 28, fontWeight: '800', color: '#4A3B2A' },
  rates: { color: '#8A7457', marginTop: 4, textAlign: 'center' },
  roof: { width: 0, height: 0, borderLeftWidth: 170, borderRightWidth: 170, borderBottomWidth: 60, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#B5835A' },
  house: { width: 340, flexDirection: 'row', flexWrap: 'wrap', borderWidth: 4, borderColor: '#7A5A3C', backgroundColor: '#7A5A3C', gap: 4 },
  room: { width: 164, height: 164, padding: 10, justifyContent: 'center', alignItems: 'center' },
  roomEmoji: { fontSize: 34 },
  roomName: { fontSize: 16, fontWeight: '700', color: '#4A3B2A' },
  roomCategory: { fontSize: 13, color: '#6B5B4A', marginBottom: 4 },
  barTrack: { width: '90%', height: 8, backgroundColor: '#E8D9BC', borderRadius: 4, marginTop: 6, overflow: 'hidden' },
  barFill: { height: '100%' },
  roomMoney: { fontSize: 13, color: '#4A3B2A', marginTop: 4 },
  alert: { width: '100%', backgroundColor: '#FFF1D6', borderRadius: 12, padding: 12, marginTop: 16 },
  alertText: { color: '#6B4E2E', textAlign: 'center' },
});
