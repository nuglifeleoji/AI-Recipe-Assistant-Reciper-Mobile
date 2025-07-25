import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function CanIEatScreen() {
  const router = useRouter();
  const [dish, setDish] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // 移除 getToken 校验和相关 import
  }, []);

  const handleCheck = async () => {
    setLoading(true);
    setResult(null);
    try {
      // const res = await fetch('http://30.201.212.95:3001/canieat', {...});
      // const data = await res.json();
      // setResult(data);
      setTimeout(() => {
        setResult({
          analysis: '该菜品热量适中，蛋白丰富，适合你的健康目标。',
          suggest: '可以尝试清蒸鱼、鸡胸肉等低脂高蛋白菜品。',
          quote: '健康饮食，快乐生活！'
        });
        setLoading(false);
      }, 1000);
    } catch {
      Alert.alert('分析失败', '请检查网络或稍后重试');
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🤔</Text>
      <Text style={styles.title}>我能吃这个吗？</Text>
      <TextInput
        style={styles.input}
        placeholder="请输入菜品名，如：烤肉、蛋糕、火锅..."
        value={dish}
        onChangeText={setDish}
      />
      <TouchableOpacity style={styles.button} onPress={handleCheck} disabled={loading || !dish}>
        <Text style={styles.buttonText}>{loading ? '分析中...' : '分析'}</Text>
      </TouchableOpacity>
      {result && (
        <View style={styles.result}>
          <Text style={styles.resultText}>分析：{result.analysis}</Text>
          <Text style={styles.resultText}>建议：{result.suggest}</Text>
          <Text style={styles.quote}>“{result.quote}”</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff' },
  emoji: { fontSize: 48, textAlign: 'center', marginBottom: 8 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 16 },
  button: { backgroundColor: '#38bdf8', padding: 16, borderRadius: 8, alignItems: 'center', marginBottom: 24 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  result: { marginTop: 24, padding: 16, backgroundColor: '#f1f5f9', borderRadius: 8 },
  resultText: { fontSize: 16, marginBottom: 8 },
  quote: { fontSize: 20, color: '#38bdf8', fontWeight: 'bold', textAlign: 'center', marginTop: 12 }
}); 