import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import type { RootStackParamList } from './src/navigation/types';
import AlignmentScreen from './src/screens/AlignmentScreen';
import HomeScreen from './src/screens/HomeScreen';
import MachineDetailScreen from './src/screens/MachineDetailScreen';
import MachineEditScreen from './src/screens/MachineEditScreen';
import ReportScreen from './src/screens/ReportScreen';
import ResultsScreen from './src/screens/ResultsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { DATABASE_NAME, migrate, type Db } from './src/storage/db';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={(db) => migrate(db as unknown as Db)}>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator initialRouteName="Home">
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'AlignPro' }} />
          <Stack.Screen
            name="MachineEdit"
            component={MachineEditScreen}
            options={{ title: 'Nuova macchina' }}
          />
          <Stack.Screen
            name="MachineDetail"
            component={MachineDetailScreen}
            options={{ title: 'Macchina' }}
          />
          <Stack.Screen
            name="Alignment"
            component={AlignmentScreen}
            options={{ title: 'Allineamento' }}
          />
          <Stack.Screen name="Results" component={ResultsScreen} options={{ title: 'Risultati' }} />
          <Stack.Screen name="Report" component={ReportScreen} options={{ title: 'Report' }} />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: 'Impostazioni' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SQLiteProvider>
  );
}
