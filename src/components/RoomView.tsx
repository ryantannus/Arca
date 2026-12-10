// Shared layout used by all 4 room screens: goal, status, add expense (+ camera), expense list (+ double-tap delete).
import React, { useRef, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useBudget } from '../BudgetContext';
import { Expense, getRoomStatus, RoomParams, STATUS_LOOK } from '../types';

export default function RoomView({ category, roomName, emoji }: RoomParams) {
  const { expenses, budgets, addExpense, deleteExpense, setBudget, spentThisMonth } = useBudget();

  const budget = budgets[category];
  const spent = spentThisMonth(category);
  const status = getRoomStatus(spent, budget);
  const look = STATUS_LOOK[status];
  const roomExpenses = expenses.filter((e) => e.category === category);

  const [goalText, setGoalText] = useState(String(budget));
  const [amountText, setAmountText] = useState('');
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>();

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
    setAmountText('');
    setNote('');
    setPhotoUri(undefined);
  };

  return (
    <ScrollView style={{ backgroundColor: look.color }} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={styles.title}>
          {emoji} {roomName} {look.emoji}
        </Text>
        <Text style={styles.sub}>
          {category} · {status}
        </Text>
        <Text style={styles.message}>{look.message}</Text>
        <Text style={styles.big}>
          Spent ${spent.toFixed(2)} · Left ${Math.max(budget - spent, 0).toFixed(2)}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Monthly goal</Text>
        <View style={styles.row}>
          <Text style={styles.dollar}>$</Text>
          <TextInput style={[styles.input, { flex: 1 }]} value={goalText} onChangeText={setGoalText} keyboardType="decimal-pad" />
          <Pressable style={styles.button} onPress={saveGoal}>
            <Text style={styles.buttonText}>Save</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Add expense</Text>
        <View style={styles.row}>
          <Text style={styles.dollar}>$</Text>
          <TextInput style={[styles.input, { width: 90 }]} placeholder="0.00" value={amountText} onChangeText={setAmountText} keyboardType="decimal-pad" />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Note (e.g. Groceries)" value={note} onChangeText={setNote} />
        </View>
        <View style={styles.row}>
          <Pressable style={[styles.button, styles.secondary]} onPress={takeReceiptPhoto}>
            <Text style={styles.buttonText}>{photoUri ? '📷 Retake receipt' : '📷 Receipt photo'}</Text>
          </Pressable>
          {photoUri && <Image source={{ uri: photoUri }} style={styles.thumb} />}
          <Pressable style={[styles.button, { marginLeft: 'auto' }]} onPress={onAdd}>
            <Text style={styles.buttonText}>Add</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Expenses</Text>
        <Text style={styles.hint}>Double-tap an expense to delete it</Text>
        {roomExpenses.length === 0 && <Text style={styles.empty}>No expenses yet. This room is spotless! ✨</Text>}
        {roomExpenses.map((e) => (
          <ExpenseRow key={e.id} expense={e} onDoubleTap={() => deleteExpense(e.id)} />
        ))}
      </View>
    </ScrollView>
  );
}

// ★ MULTI-TAP — two taps within 450 ms count as a double-tap
function ExpenseRow({ expense, onDoubleTap }: { expense: Expense; onDoubleTap: () => void }) {
  const lastTap = useRef(0);
  const onPress = () => {
    const now = Date.now();
    if (now - lastTap.current < 450) {
      onDoubleTap();
      lastTap.current = 0;
    } else {
      lastTap.current = now;
    }
  };
  return (
    <Pressable onPress={onPress} style={styles.expense}>
      {expense.photoUri ? <Image source={{ uri: expense.photoUri }} style={styles.thumb} /> : <Text style={styles.noPhoto}>🧾</Text>}
      <View style={{ flex: 1 }}>
        <Text style={styles.expenseNote}>{expense.note}</Text>
        <Text style={styles.hint}>{new Date(expense.date).toLocaleDateString()}</Text>
      </View>
      <Text style={styles.expenseAmount}>${expense.amount.toFixed(2)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  card: { backgroundColor: '#FFFDF8', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#E8D9BC' },
  title: { fontSize: 24, fontWeight: '700', color: '#4A3B2A' },
  sub: { fontSize: 15, color: '#8A7457', marginTop: 2 },
  message: { fontSize: 15, color: '#4A3B2A', marginTop: 8 },
  big: { fontSize: 17, fontWeight: '600', color: '#4A3B2A', marginTop: 8 },
  section: { fontSize: 17, fontWeight: '700', color: '#4A3B2A', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  dollar: { fontSize: 18, color: '#4A3B2A' },
  input: { borderWidth: 1, borderColor: '#D8C6A5', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, fontSize: 16, backgroundColor: '#fff' },
  button: { backgroundColor: '#B5835A', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 },
  secondary: { backgroundColor: '#8A9A6B' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  thumb: { width: 40, height: 40, borderRadius: 6 },
  hint: { fontSize: 12, color: '#9C8A70' },
  empty: { marginTop: 8, color: '#8A7457' },
  expense: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F0E5D0' },
  noPhoto: { width: 40, fontSize: 24, textAlign: 'center' },
  expenseNote: { fontSize: 16, color: '#4A3B2A' },
  expenseAmount: { fontSize: 16, fontWeight: '700', color: '#4A3B2A' },
});
