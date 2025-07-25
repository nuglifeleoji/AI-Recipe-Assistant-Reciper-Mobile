import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let icon = '';
          if (route.name === 'index') icon = '🍽️';
          else if (route.name === 'profile') icon = '👤';
          else if (route.name === 'goal') icon = '🎯';
          else if (route.name === 'canieat') icon = '🤔';
          return <Text style={{ fontSize: 22 }}>{icon}</Text>;
        },
        tabBarActiveTintColor: '#f472b6',
        tabBarInactiveTintColor: '#aaa',
      })}
    >
      <Tabs.Screen name="index" options={{ title: '推荐' }} />
      <Tabs.Screen name="profile" options={{ title: '画像' }} />
      <Tabs.Screen name="goal" options={{ title: '目标' }} />
      <Tabs.Screen name="canieat" options={{ title: '能吃吗' }} />
    </Tabs>
  );
} 