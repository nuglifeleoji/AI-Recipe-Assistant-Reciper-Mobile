import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_BASE = 'http://30.201.212.95:3001';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const router = useRouter();

  const handleSubmit = async () => {
    setError(''); setLoading(true); Keyboard.dismiss();
    try {
      const res = await fetch(`${API_BASE}/api/auth/${isRegister ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isRegister ? { email, password, nickname } : { email, password })
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else {
        await AsyncStorage.setItem('token', data.token);
        router.replace('/');
      }
    } catch {
      setError('网络错误');
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isRegister ? '注册' : '登录'}到 RECIPER</Text>
      <TextInput style={styles.input} placeholder="邮箱" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="密码" value={password} onChangeText={setPassword} secureTextEntry />
      {isRegister && <TextInput style={styles.input} placeholder="昵称（可选）" value={nickname} onChangeText={setNickname} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{isRegister ? '注册' : '登录'}</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setIsRegister(r => !r)}>
        <Text style={styles.switchText}>{isRegister ? '已有账号？去登录' : '没有账号？去注册'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f3f4f6', padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#f472b6', marginBottom: 32 },
  input: { width: 280, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 12, marginBottom: 16, backgroundColor: '#fff', fontSize: 16 },
  button: { backgroundColor: '#f472b6', borderRadius: 8, paddingVertical: 14, width: 280, alignItems: 'center', marginBottom: 16 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  error: { color: '#ef4444', marginBottom: 12, fontWeight: 'bold', textAlign: 'center' },
  switchText: { color: '#38bdf8', fontSize: 15, textAlign: 'center' },
});