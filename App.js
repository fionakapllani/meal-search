import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import ListScreen from './screens/ListScreen';
import DetailScreen from './screens/DetailScreen';
import { colors } from './theme';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator
        screenOptions={{
          headerTintColor: colors.accent,
          headerTitleStyle: { color: colors.text },
        }}
      >
        <Stack.Screen
          name="List"
          component={ListScreen}
          options={{ title: 'Recipes' }}
        />
        <Stack.Screen
          name="Detail"
          component={DetailScreen}
          // Use the meal name passed in the params as the header title
          options={({ route }) => ({ title: route.params?.name ?? 'Recipe' })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
