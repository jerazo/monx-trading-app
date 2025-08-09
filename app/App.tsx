import React, { useCallback, useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import ItemsScreen from './src/screens/ItemsScreen';
import AccountScreen from './src/screens/AccountScreen';
import CreateItemScreen from './src/screens/CreateItemScreen';
import ItemDetailScreen from './src/screens/ItemDetailScreen';
import UserProfileScreen from './src/screens/UserProfileScreen';
import { AuthProvider } from './src/auth/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from './src/design/colors';
import { Typography } from './src/design/typography';
import { Spacing } from './src/design/spacing';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'storefront-outline';
          if (route.name === 'Items') iconName = 'storefront-outline';
          else if (route.name === 'Create') iconName = 'add-circle-outline';
          else if (route.name === 'Account') iconName = 'person-circle-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        // HIG-compliant tab bar styling
        tabBarActiveTintColor: Colors.systemBlue,
        tabBarInactiveTintColor: Colors.systemGray,
        tabBarStyle: {
          backgroundColor: Colors.systemBackground,
          borderTopColor: Colors.separator,
          borderTopWidth: 0.5,
          paddingBottom: 2,
          height: Spacing.navigation.tabBarHeight,
        },
        tabBarLabelStyle: {
          fontSize: Typography.caption2.fontSize,
          fontWeight: Typography.weights.medium,
        },
        // HIG-compliant navigation bar styling
        headerStyle: {
          backgroundColor: Colors.systemBackground,
        },
        headerShadowVisible: false,
        headerTitleStyle: {
          fontSize: Typography.headline.fontSize,
          fontWeight: Typography.headline.fontWeight,
          color: Colors.label,
        },
        headerTintColor: Colors.systemBlue,
      })}
    >
      <Tab.Screen name="Items" component={ItemsScreen} />
      <Tab.Screen name="Create" component={CreateItemScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        // Keep splash screen visible longer to ensure it shows
        await new Promise(resolve => setTimeout(resolve, 3000)); // 3 second splash
      } catch (e) {
        console.warn(e);
      } finally {
        // Tell the application to render
        setAppIsReady(true);
      }
    }

    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      // This tells the splash screen to hide immediately! If we call this after
      // `setAppIsReady`, then we may see a blank screen while the app is
      // loading its initial state and rendering its first pixels. So instead,
      // we hide the splash screen once we know the root view has already
      // performed layout.
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <SafeAreaProvider onLayout={onLayoutRootView}>
      <AuthProvider>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerStyle: {
                backgroundColor: Colors.systemBackground,
              },
              headerShadowVisible: false,
              headerTitleStyle: {
                fontSize: Typography.headline.fontSize,
                fontWeight: Typography.headline.fontWeight,
                color: Colors.label,
              },
              headerTintColor: Colors.systemBlue,
            }}
          >
            <Stack.Screen name="Root" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen 
              name="ItemDetail" 
              component={ItemDetailScreen} 
              options={{ headerShown: false }} 
            />
            <Stack.Screen 
              name="UserProfile" 
              component={UserProfileScreen} 
              options={{ title: 'User Profile' }} 
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
