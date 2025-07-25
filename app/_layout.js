import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter, useSegments } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    AsyncStorage.getItem('token').then(token => {
      setIsLoggedIn(!!token);
      setIsReady(true);
      // 路由守卫：未登录强制跳转到 /login，已登录不能访问 /login
      if (!token && segments[0] !== 'login') {
        router.replace('/login');
      } else if (token && segments[0] === 'login') {
        router.replace('/');
      }
    });
  }, [segments]);

  if (!isReady) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#f472b6" />;
  return <Stack />;
} 