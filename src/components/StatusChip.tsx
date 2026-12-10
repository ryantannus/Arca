// Small pill showing a room's status (from the RoomStatus enum) as an emoji + word + color.
import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { RoomStatus, STATUS_LOOK } from '../types';

export default function StatusChip({ status, style }: { status: RoomStatus; style?: StyleProp<ViewStyle> }) {
  const look = STATUS_LOOK[status];
  return (
    <View style={[styles.chip, { backgroundColor: look.chipBg }, style]}>
      <Text style={[styles.text, { color: look.chipText }]}>
        {look.emoji} {status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: 10, paddingVertical: 3, paddingHorizontal: 8, alignSelf: 'flex-start' },
  text: { fontSize: 12, fontWeight: '600' },
});
