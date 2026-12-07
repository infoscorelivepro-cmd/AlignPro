import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';

import './src/i18n';
import type { RootStackParamList } from './src/navigation/types';
import AlignmentScreen from './src/screens/AlignmentScreen';
import HomeScreen from './src/screens/HomeScreen';
import MachineDetailScreen from './src/screens/MachineDetailScreen';
import MachineEditScreen from './src/screens/MachineEditScreen';
import ReportScreen from './src/screens/ReportScreen';
import ResultsScreen from './src/screens/ResultsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { SettingsProvider } from './src/settings/SettingsContext';
import { DATABASE_NAME, migrate, type Db } from './src/storage/db';

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootNavigator() {
  const { t } = useTranslation();
  return (
    <Stack.Navigator initialRouteName="Home">
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: t('nav.home') }} />
      <Stack.Screen
        name="MachineEdit"
        component={MachineEditScreen}
        options={{ title: t('nav.machineEdit') }}
      />
      <Stack.Screen
        name="MachineDetail"
        component={MachineDetailScreen}
        options={{ title: t('nav.machineDetail') }}
      />
      <Stack.Screen
        name="Alignment"
        component={AlignmentScreen}
        options={{ title: t('nav.alignment') }}
      />
      <Stack.Screen name="Results" component={ResultsScreen} options={{ title: t('nav.results') }} />
      <Stack.Screen name="Report" component={ReportScreen} options={{ title: t('nav.report') }} />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: t('nav.settings') }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={(db) => migrate(db as unknown as Db)}>
      <SettingsProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <RootNavigator />
        </NavigationContainer>
      </SettingsProvider>
    </SQLiteProvider>
  );
}
