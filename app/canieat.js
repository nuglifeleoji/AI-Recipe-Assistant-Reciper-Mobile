import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_BASE = 'http://30.201.212.95:3001';

export default function CanIEat({ user }) {
  const [dish, setDish] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userProfile, setUserProfile] = useState({});

  useEffect(() => {
    // 获取画像页信息
    AsyncStorage.getItem('userProfile').then(profile => {
      try {
        setUserProfile(profile ? JSON.parse(profile) : {});
      } catch {
        setUserProfile({});
      }
    });
  }, []);

  const handleCheck = async () => {
    setLoading(true); setError(''); setResult(null); Keyboard.dismiss();
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_BASE}/canieat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ dish, userProfile })
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setResult(data);
    } catch (e) {
      setError('请求失败，请检查后端服务');
    }
    setLoading(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>🤔 我能吃这个吗？</Text>
      <Text style={styles.desc}>请输入你想吃的菜品，AI会结合你的饮食画像和目标，分析是否适合，并给出替代建议。</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={dish}
          onChangeText={setDish}
          placeholder="如：烤肉、蛋糕、火锅..."
          editable={!loading}
          returnKeyType="done"
        />
        <TouchableOpacity style={[styles.button, (!dish || loading) && styles.buttonDisabled]} onPress={handleCheck} disabled={!dish || loading}>
          <Text style={styles.buttonText}>{loading ? '分析中...' : '分析'}</Text>
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && <ActivityIndicator color="#22c55e" style={{ marginTop: 8 }} />}
      {result && (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>AI分析结果</Text>
          <Text style={styles.analysis}>{result.analysis}</Text>
          {result.suggest ? <Text style={styles.suggest}>可替代食物建议：{result.suggest}</Text> : null}
          {result.quote && (
            <View style={styles.quoteBox}>
              <Text style={styles.quote}>“{result.quote}”</Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f3f4f6',
    padding: 24,
    paddingTop: 48,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#22c55e',
    marginBottom: 12,
    textAlign: 'center',
  },
  desc: {
    fontSize: 15,
    color: '#374151',
    marginBottom: 18,
    textAlign: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    width: '100%',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    fontSize: 16,
    marginRight: 8,
  },
  button: {
    backgroundColor: '#22c55e',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonDisabled: {
    backgroundColor: '#a7f3d0',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  error: {
    color: '#ef4444',
    marginBottom: 8,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  resultBox: {
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
    padding: 18,
    marginTop: 16,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  resultTitle: {
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 8,
    color: '#22c55e',
  },
  analysis: {
    color: '#374151',
    fontSize: 16,
    marginBottom: 8,
    lineHeight: 22,
  },
  suggest: {
    color: '#15803d',
    fontSize: 15,
    marginTop: 4,
    marginBottom: 4,
  },
  quoteBox: {
    marginTop: 12,
    alignItems: 'center',
  },
  quote: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#22c55e',
    textAlign: 'center',
    lineHeight: 30,
  },
}); 