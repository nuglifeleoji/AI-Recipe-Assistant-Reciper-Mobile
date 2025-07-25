import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tabs, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function TabLayout() {
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const router = useRouter();

  useEffect(() => {
    // 登录后自动记忆用户信息
    const loadUserInfo = async () => {
      try {
        const profileStr = await AsyncStorage.getItem('userProfile');
        const token = await AsyncStorage.getItem('token');
        if (!token) return; // 未登录不显示
        let profile = {};
        if (profileStr) profile = JSON.parse(profileStr);
        setNickname(profile.nickname || '');
        setEmail(profile.email || '');
      } catch {
        setNickname('');
        setEmail('');
      }
    };
    loadUserInfo();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('userProfile');
    router.replace('/login');
  };

  // 登录后无论昵称是否为空都不显示'未登录'，无昵称时显示邮箱或'用户'
  const displayName = nickname || email || '用户';

  return (
    <>
      <View style={styles.headerBox}>
        <View style={{ flex: 1 }} />
        <View style={styles.userBox}>
          <Text style={styles.nickname}>{displayName}</Text>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>退出</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    </>
  );
}

const styles = StyleSheet.create({
  headerBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 36, paddingBottom: 8, backgroundColor: '#fff', zIndex: 10 },
  userBox: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nickname: { color: '#f472b6', fontWeight: 'bold', fontSize: 16, marginRight: 8 },
  logoutBtn: { backgroundColor: '#f3f4f6', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  logoutText: { color: '#ef4444', fontWeight: 'bold', fontSize: 15 },
}); 