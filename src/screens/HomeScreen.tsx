// Home screen: "Left to spend" summary (with live € / £ from the API) + the house with 4 rooms (2×2 grid from the sketch).
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { useBudget } from '../BudgetContext';
import { fetchUsdRates, RatesResponse } from '../api';
import { Category, getRoomStatus, RoomStatus, ROOMS, RootStackParamList } from '../types';
import StatusChip from '../components/StatusChip';
import { card, colors, radius, space, type } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

// Dollhouse paint: wall and floor color for each room
const ROOM_PAINT: Record<Category, { wall: string; floor: string }> = {
  [Category.Fun]: { wall: '#F6E7D2', floor: '#D9B48F' },
  [Category.Food]: { wall: '#EAF0E3', floor: '#E2DBCF' },
  [Category.Bills]: { wall: '#EFE6F2', floor: '#D9B48F' },
  [Category.Transport]: { wall: '#E7E4DF', floor: '#CFCAC2' },
};

export default function HomeScreen({ navigation }: Props) {
  const { budgets, spentThisMonth } = useBudget();

  const totalSpent = spentThisMonth();
  const totalBudget = Object.values(budgets).reduce((sum, b) => sum + b, 0);
  const left = Math.max(totalBudget - totalSpent, 0);
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = daysInMonth - now.getDate();
  const monthName = now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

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
      <Text style={styles.title}>Arca</Text>
      <Text style={styles.month}>{monthName}</Text>

      <View style={[card, styles.summary]}>
        <Text style={styles.subhead}>Left to spend</Text>
        <Text style={styles.amount}>${left.toFixed(2)}</Text>
        <Text style={styles.footnote}>
          of ${totalBudget.toFixed(0)} · {daysLeft} days left
        </Text>
        <View style={styles.summaryTrack}>
          <View style={[styles.summaryFill, { width: `${totalBudget > 0 ? Math.min(totalSpent / totalBudget, 1) * 100 : 0}%` }]} />
        </View>
        {rates ? (
          <Text style={styles.footnote}>
            ≈ €{(left * rates.rates.EUR).toFixed(2)} · £{(left * rates.rates.GBP).toFixed(2)} · rates updated {rates.date}
          </Text>
        ) : apiError ? (
          <Pressable onPress={loadRates} hitSlop={10}>
            <Text style={styles.footnote}>
              Rates unavailable · <Text style={styles.retry}>Retry</Text>
            </Text>
          </Pressable>
        ) : (
          <Text style={styles.footnote}>≈ €… · £…</Text>
        )}
      </View>

      <View style={styles.roof} />
      <View style={styles.house}>
        {[ROOMS.slice(0, 2), ROOMS.slice(2, 4)].map((level, i) => (
          <View key={i} style={[styles.level, i === 1 && styles.floorSlab]}>
            {level.map((room, j) => {
              const { category, roomName, emoji, label, examples } = room.params;
              const spent = spentThisMonth(category);
              const budget = budgets[category];
              const status = getRoomStatus(spent, budget);
              const paint = ROOM_PAINT[category];
              const pct = budget > 0 ? Math.min(spent / budget, 1) : 1;
              return (
                <Pressable
                  key={room.screen}
                  style={({ pressed }) => [styles.room, j === 1 && styles.innerWall, { backgroundColor: paint.wall }, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`${roomName}, ${label} budget, $${spent.toFixed(0)} of $${budget.toFixed(0)} spent, ${status}`}
                  // ★ DATA PASSING — send this room's info to its screen
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    navigation.navigate(room.screen, room.params);
                  }}
                >
                  <View style={styles.roomTop}>
                    <StatusChip status={status} />
                    {/* ⓘ explains what spending belongs in this room */}
                    <Pressable
                      hitSlop={12}
                      accessibilityRole="button"
                      accessibilityLabel={`What goes in the ${roomName}?`}
                      onPress={() => Alert.alert(`What goes in the ${roomName}?`, `${label}: ${examples}`)}
                      style={({ pressed }) => [styles.info, pressed && styles.pressed]}
                    >
                      <Text style={styles.infoText}>ⓘ</Text>
                    </Pressable>
                  </View>

                  <View style={styles.plaque}>
                    <Text style={styles.roomName}>{roomName}</Text>
                    <Text style={styles.roomLabel}>{label}</Text>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: status === RoomStatus.Messy ? colors.danger : colors.accent }]} />
                    </View>
                    <Text style={styles.roomMoney}>
                      ${spent.toFixed(0)} / ${budget.toFixed(0)}
                    </Text>
                  </View>

                  <View>
                    {/* Furniture stands on the floor; boxes appear when the room gets cluttered */}
                    <Text style={styles.furniture}>
                      {emoji}
                      {status === RoomStatus.Cluttered ? ' 📦' : status === RoomStatus.Messy ? ' 📦📦' : ''}
                    </Text>
                    <View style={[styles.floor, { backgroundColor: paint.floor }]} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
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

const HOUSE_WIDTH = 344;

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  container: { padding: space.margin, paddingTop: 64, paddingBottom: 40 },
  title: { fontSize: type.title, fontWeight: '700', color: colors.label },
  month: { fontSize: type.subhead, color: colors.secondary, marginBottom: space.section },
  summary: { marginBottom: space.section },
  subhead: { fontSize: type.subhead, color: colors.secondary },
  amount: { fontSize: type.title, fontWeight: '700', color: colors.label },
  footnote: { fontSize: type.footnote, color: colors.secondary },
  retry: { color: colors.accentText, fontWeight: '600' },
  summaryTrack: { height: 6, borderRadius: 3, backgroundColor: colors.track, marginVertical: 10, overflow: 'hidden' },
  summaryFill: { height: '100%', backgroundColor: colors.accent },
  roof: {
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: HOUSE_WIDTH / 2 + 12,
    borderRightWidth: HOUSE_WIDTH / 2 + 12,
    borderBottomWidth: 64,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.roof,
  },
  house: { alignSelf: 'center', width: HOUSE_WIDTH, backgroundColor: colors.houseWall, padding: 4 },
  level: { flexDirection: 'row' },
  floorSlab: { marginTop: 6 }, // floor between the two levels
  innerWall: { marginLeft: 4 }, // wall between rooms
  room: { flex: 1, height: 210, justifyContent: 'space-between' },
  pressed: { opacity: 0.85 },
  roomTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 8 },
  info: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  infoText: { fontSize: 20, color: colors.accentText },
  plaque: {
    marginHorizontal: 10,
    backgroundColor: colors.surface,
    borderRadius: radius.plaque,
    borderWidth: 1,
    borderColor: '#E6DCC8',
    padding: 8,
    alignItems: 'center',
  },
  roomName: { fontSize: type.subhead, fontWeight: '700', color: colors.label },
  roomLabel: { fontSize: type.footnote, color: colors.secondary },
  barTrack: { width: '100%', height: 6, backgroundColor: colors.track, borderRadius: 3, marginTop: 6, overflow: 'hidden' },
  barFill: { height: '100%' },
  roomMoney: { fontSize: type.footnote, color: colors.label, marginTop: 4 },
  floor: { height: 24, borderTopWidth: 3, borderTopColor: colors.baseboard },
  furniture: { fontSize: 32, lineHeight: 40, textAlign: 'center', marginBottom: -14, zIndex: 1 },
  alert: { backgroundColor: '#FFF1D6', borderRadius: radius.button, padding: space.related, marginTop: space.section },
  alertText: { color: '#6B4E2E', textAlign: 'center', fontSize: type.subhead },
});
