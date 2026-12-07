import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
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
import { useTheme } from './src/ui/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootNavigator() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text, fontSize: 18, fontWeight: '600' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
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

function useNavigationTheme(): Theme {
  const { dark, colors } = useTheme();
  const base = dark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };
}

export default function App() {
  const navigationTheme = useNavigationTheme();
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={(db) => migrate(db as unknown as Db)}>
      <SettingsProvider>
        <NavigationContainer theme={navigationTheme}>
          <StatusBar style="auto" />
          <RootNavigator />
        </NavigationContainer>
      </SettingsProvider>
    </SQLiteProvider>
  );
}
