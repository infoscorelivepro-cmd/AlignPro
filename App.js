import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './app/screens/HomeScreen';
import MachineDetailScreen from './app/screens/MachineDetailScreen';
import AlignmentScreen from './app/screens/AlignmentScreen';
import ResultsScreen from './app/screens/ResultsScreen';
import ReportScreen from './app/screens/ReportScreen';
import SettingsScreen from './app/screens/SettingsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'AlignPro' }} />
        <Stack.Screen name="MachineDetail" component={MachineDetailScreen} options={{ title: 'Macchina' }} />
        <Stack.Screen name="Alignment" component={AlignmentScreen} options={{ title: 'Allineamento' }} />
        <Stack.Screen name="Results" component={ResultsScreen} options={{ title: 'Risultati' }} />
        <Stack.Screen name="Report" component={ReportScreen} options={{ title: 'Report' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Impostazioni' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
