// App entry: shared budget data + navigation between Home and the 4 room screens.
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BudgetProvider } from './src/BudgetContext';
import { RootStackParamList } from './src/types';
import HomeScreen from './src/screens/HomeScreen';
import LivingRoomScreen from './src/screens/LivingRoomScreen';
import KitchenScreen from './src/screens/KitchenScreen';
import BedroomScreen from './src/screens/BedroomScreen';
import GarageScreen from './src/screens/GarageScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <BudgetProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={({ route }) => {
            const params = route.params as { emoji: string; roomName: string } | undefined;
            return {
              headerStyle: { backgroundColor: '#FBF6EC' },
              headerTintColor: '#4A3B2A',
              headerBackTitle: 'Home',
              // Title comes from the data passed in, e.g. "🍳 Kitchen"
              title: params ? `${params.emoji} ${params.roomName}` : 'Arca',
            };
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="LivingRoom" component={LivingRoomScreen} />
          <Stack.Screen name="Kitchen" component={KitchenScreen} />
          <Stack.Screen name="Bedroom" component={BedroomScreen} />
          <Stack.Screen name="Garage" component={GarageScreen} />
        </Stack.Navigator>
      </NavigationContainer>
      <StatusBar style="dark" />
    </BudgetProvider>
  );
}
