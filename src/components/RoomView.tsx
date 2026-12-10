// Shared layout used by all 4 room screens: status, goal, add expense (+ camera), expense list (+ double-tap or trash delete, with Undo).
import React, { useRef, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { useBudget } from '../BudgetContext';
import { Expense, getRoomStatus, RoomParams, RoomStatus } from '../types';
import StatusChip from './StatusChip';
import { card, colors, radius, space, type } from '../theme';

export default function RoomView({ category, roomName, emoji, label, examples }: RoomParams) {
  const { expenses, budgets, addExpense, deleteExpense, restoreExpense, setBudget, spentThisMonth } = useBudget();

  const budget = budgets[category];
  const spent = spentThisMonth(category);
  const status = getRoomStatus(spent, budget);
  const roomExpenses = expenses.filter((e) => e.category === category);

  const [goalText, setGoalText] = useState(String(budget));
  const [amountText, setAmountText] = useState('');
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [lastDeleted, setLastDeleted] = useState<Expense | null>(null); // for "Deleted · Undo"

  const saveGoal = () => {
    const value = parseFloat(goalText);
    if (isNaN(value) || value < 0) return Alert.alert('Please enter a valid goal amount');
    setBudget(category, value);
    Alert.alert('Goal saved', `${roomName} goal is now $${value.toFixed(2)} per month.`);
  };

  // ★ DEVICE CAPTURE — take a receipt photo with the camera (or pick one from the photo library)
  const takeWithCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera access denied', 'You can still add the expense without a receipt photo.');
      return;
    }
    try {
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.5 });
      if (!result.canceled) setPhotoUri(result.assets[0].uri);
    } catch {
      Alert.alert('Camera not available', 'Try choosing a photo from your library instead.');
    }
  };

  const chooseFromLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5 });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  };

  // Small delay so the popup finishes closing before iOS opens the camera/library
  const afterPopup = (fn: () => void) => () => setTimeout(fn, 600);

  const takeReceiptPhoto = () =>
    Alert.alert('Receipt photo', 'Add a photo of your receipt', [
      { text: 'Take photo', onPress: afterPopup(takeWithCamera) },
      { text: 'Choose from library', onPress: afterPopup(chooseFromLibrary) },
      { text: 'Cancel', style: 'cancel' },
    ]);

  const onAdd = () => {
    const amount = parseFloat(amountText);
    if (isNaN(amount) || amount <= 0) return Alert.alert('Please enter an amount greater than 0');
    addExpense({ category, amount, note: note.trim() || 'Expense', photoUri });
    // Haptics: success, or a warning if this expense makes the room messy
    const nowMessy = getRoomStatus(spent + amount, budget) === RoomStatus.Messy && status !== RoomStatus.Messy;
    Haptics.notificationAsync(nowMessy ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success);
    setAmountText('');
    setNote('');
    setPhotoUri(undefined);
    setLastDeleted(null);
  };

  const onDelete = (expense: Expense) => {
    deleteExpense(expense.id);
    setLastDeleted(expense);
  };

  const onUndo = () => {
    if (lastDeleted) restoreExpense(lastDeleted);
    setLastDeleted(null);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container} keyboardShouldPersistTaps="always">
      <View style={card}>
        <View style={styles.headerRow}>
          <Text style={styles.headerEmoji}>{emoji}</Text>
          <StatusChip status={status} />
        </View>
        <Text style={styles.big}>${Math.max(budget - spent, 0).toFixed(2)}</Text>
        <Text style={styles.sub}>
          left of ${budget.toFixed(2)} · {label} · ${spent.toFixed(2)} spent
        </Text>
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              {
                width: `${budget > 0 ? Math.min(spent / budget, 1) * 100 : 100}%`,
                backgroundColor: status === RoomStatus.Messy ? colors.danger : colors.accent,
              },
            ]}
          />
        </View>
        <Text style={styles.footnote}>What belongs here: {examples}</Text>
      </View>

      <Text style={styles.sectionHeader}>Monthly goal</Text>
      <View style={[card, styles.row]}>
        <Text style={styles.dollar}>$</Text>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={goalText}
          onChangeText={setGoalText}
          keyboardType="decimal-pad"
          accessibilityLabel={`${roomName} monthly goal`}
        />
        <Pressable style={({ pressed }) => [styles.textButton, pressed && styles.pressed]} onPress={saveGoal} hitSlop={8}>
          <Text style={styles.textButtonText}>Save</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionHeader}>Add expense</Text>
      <View style={card}>
        <View style={styles.row}>
          <Text style={styles.dollar}>$</Text>
          <TextInput
            style={[styles.input, { width: 96 }]}
            placeholder="0.00"
            value={amountText}
            onChangeText={setAmountText}
            keyboardType="decimal-pad"
            accessibilityLabel="Amount"
          />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Note (e.g. Groceries)" value={note} onChangeText={setNote} accessibilityLabel="Note" />
        </View>
        <View style={[styles.row, { marginTop: space.related }]}>
          <Pressable style={({ pressed }) => [styles.tinted, pressed && styles.pressed]} onPress={takeReceiptPhoto}>
            <Text style={styles.tintedText}>{photoUri ? '📷 Retake Receipt Photo' : '📷 Add Receipt Photo'}</Text>
          </Pressable>
          {photoUri && <Image source={{ uri: photoUri }} style={styles.thumb} accessibilityLabel="Receipt photo" />}
        </View>
        <Pressable style={({ pressed }) => [styles.button, pressed && styles.pressed]} onPress={onAdd}>
          <Text style={styles.buttonText}>Add Expense</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionHeader}>Expenses</Text>
      <View style={card}>
        <Text style={styles.footnote}>Double-tap an expense or tap the trash can to delete it. You can undo.</Text>
        {lastDeleted && (
          <View style={styles.undoRow}>
            <Text style={styles.undoText}>Deleted “{lastDeleted.note}”</Text>
            <Pressable onPress={onUndo} hitSlop={10} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
              <Text style={styles.textButtonText}>Undo</Text>
            </Pressable>
          </View>
        )}
        {roomExpenses.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>This room is spotless ✨</Text>
            <Text style={styles.footnote}>Expenses you add show up here.</Text>
          </View>
        )}
        {roomExpenses.map((e) => (
          <ExpenseRow key={e.id} expense={e} onDelete={() => onDelete(e)} />
        ))}
      </View>
    </ScrollView>
  );
}

// ★ MULTI-TAP — two taps within 450 ms count as a double-tap
function ExpenseRow({ expense, onDelete }: { expense: Expense; onDelete: () => void }) {
  const lastTap = useRef(0);
  const onPress = () => {
    const now = Date.now();
    if (now - lastTap.current < 450) {
      onDelete();
      lastTap.current = 0;
    } else {
      lastTap.current = now;
    }
  };
  return (
    <Pressable
      onPress={onPress}
      style={styles.expense}
      accessibilityLabel={`${expense.note}, $${expense.amount.toFixed(2)}, ${new Date(expense.date).toLocaleDateString()}`}
      accessibilityHint="Double-tap quickly twice to delete"
    >
      {expense.photoUri ? <Image source={{ uri: expense.photoUri }} style={styles.thumb} /> : <Text style={styles.noPhoto}>🧾</Text>}
      <View style={{ flex: 1 }}>
        <Text style={styles.expenseNote}>{expense.note}</Text>
        <Text style={styles.footnote}>{new Date(expense.date).toLocaleDateString()}</Text>
      </View>
      <Text style={styles.expenseAmount}>${expense.amount.toFixed(2)}</Text>
      {/* Visible alternative to double-tap: same delete */}
      <Pressable
        onPress={onDelete}
        hitSlop={8}
        style={({ pressed }) => [styles.trash, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${expense.note}`}
      >
        <Text style={styles.trashText}>🗑</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  container: { padding: space.margin, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerEmoji: { fontSize: 36 },
  big: { fontSize: type.title, fontWeight: '700', color: colors.label, marginTop: 4 },
  sub: { fontSize: type.subhead, color: colors.secondary, marginTop: 2 },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.track, marginVertical: space.related, overflow: 'hidden' },
  fill: { height: '100%' },
  footnote: { fontSize: type.footnote, color: colors.secondary },
  sectionHeader: {
    fontSize: type.footnote,
    fontWeight: '600',
    color: colors.secondary,
    textTransform: 'uppercase',
    marginTop: space.section,
    marginBottom: 8,
    marginLeft: 4,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dollar: { fontSize: type.body, color: colors.label },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: space.related,
    height: 44,
    fontSize: type.body,
    backgroundColor: colors.background,
    color: colors.label,
  },
  pressed: { opacity: 0.85 },
  button: { backgroundColor: colors.accent, height: 50, borderRadius: radius.button, alignItems: 'center', justifyContent: 'center', marginTop: space.related },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: type.body },
  tinted: { flex: 1, backgroundColor: 'rgba(181,131,90,0.14)', height: 44, borderRadius: radius.button, alignItems: 'center', justifyContent: 'center' },
  tintedText: { color: colors.accentText, fontWeight: '600', fontSize: type.subhead },
  textButton: { paddingHorizontal: 8, height: 44, justifyContent: 'center' },
  textButtonText: { color: colors.accentText, fontWeight: '600', fontSize: type.body },
  thumb: { width: 44, height: 44, borderRadius: 8 },
  undoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F6E6CF',
    borderRadius: radius.button,
    paddingHorizontal: space.related,
    height: 44,
    marginTop: space.related,
  },
  undoText: { fontSize: type.subhead, color: colors.label, flex: 1 },
  empty: { paddingVertical: space.card, alignItems: 'center', gap: 4 },
  emptyTitle: { fontSize: type.body, fontWeight: '600', color: colors.label },
  expense: { flexDirection: 'row', alignItems: 'center', gap: space.related, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 8 },
  noPhoto: { width: 44, fontSize: 26, textAlign: 'center' },
  expenseNote: { fontSize: type.body, color: colors.label },
  expenseAmount: { fontSize: type.body, fontWeight: '700', color: colors.label },
  trash: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  trashText: { fontSize: 20, color: colors.danger },
});
