// Living Room screen: Fun spending. Gets its data from the Home screen.
import React from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import RoomView from '../components/RoomView';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'LivingRoom'>;

export default function LivingRoomScreen({ route }: Props) {
  // ★ DATA PASSING: read the room info Home sent (category, roomName, emoji)
  return <RoomView {...route.params} />;
}
