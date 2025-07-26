import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Tabs, useRouter } from 'expo-router';
import { StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';


function TabBarIcon({ name, focused, size = 28 }) {
  return (
    <Ionicons
      name={name}
      size={focused ? size + 4 : size}
      color={focused ? '#2D3748' : '#A0AEC0'}
      style={{
        opacity: focused ? 1 : 0.6,
        transform: [{ scale: focused ? 1.1 : 1 }]
      }}
    />
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();

  const handleTabPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('userProfile');
      router.replace('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <>
      {/* 退出按钮 */}
      <TouchableOpacity 
        style={styles.logoutButton} 
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Ionicons name="arrow-forward" size={24} color="#E53E3E" />
      </TouchableOpacity>

      <Tabs
        screenOptions={{
          tabBarActiveTintColor: '#2D3748',
          tabBarInactiveTintColor: '#A0AEC0',
          tabBarStyle: {
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: '#E2E8F0',
            height: 80,
            paddingBottom: 12,
            paddingTop: 12,
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: -2,
            },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 8,
          },
          tabBarLabelStyle: {
            display: 'none',
          },
          headerShown: false,
        }}
        screenListeners={{
          tabPress: handleTabPress,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: '',
            tabBarIcon: ({ focused }) => <TabBarIcon name="restaurant" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="canieat"
          options={{
            title: '',
            tabBarIcon: ({ focused }) => <TabBarIcon name="help-circle" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="goal"
          options={{
            title: '',
            tabBarIcon: ({ focused }) => <TabBarIcon name="trophy" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: '',
            tabBarIcon: ({ focused }) => <TabBarIcon name="person" focused={focused} />,
          }}
        />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  logoutButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1000,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
}); 