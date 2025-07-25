import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function GoalScreen() {
  const [aiGoal, setAiGoal] = useState(null);
  const [loading, setLoading] = useState(false);

  const API_BASE = 'http://30.201.212.95:3001';

  const handleGenerateGoal = async () => {
    setLoading(true);
    // 这里用你自己的API和profile数据
    try {
      // const res = await fetch('http://你的后端IP:3001/api/ai-user-goal', {...});
      // const data = await res.json();
      // setAiGoal(data);
      setTimeout(() => {
        setAiGoal({
          calories: 2200,
          protein: 120,
          fat: 60,
          carbs: 300,
          profileDesc: '你的AI健康目标建议：均衡饮食，适量运动，保持好心情！'
        });
        setLoading(false);
      }, 1000);
    } catch {
      Alert.alert('生成失败', '请检查网络或稍后重试');
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={handleGenerateGoal} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? '生成中...' : '生成AI目标'}</Text>
      </TouchableOpacity>
      {aiGoal && (
        <View style={styles.result}>
          <Text style={styles.resultText}>热量：{aiGoal.calories} kcal</Text>
          <Text style={styles.resultText}>蛋白质：{aiGoal.protein} g</Text>
          <Text style={styles.resultText}>脂肪：{aiGoal.fat} g</Text>
          <Text style={styles.resultText}>碳水：{aiGoal.carbs} g</Text>
          <Text style={styles.resultText}>{aiGoal.profileDesc}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff' },
  button: { backgroundColor: '#38bdf8', padding: 16, borderRadius: 8, alignItems: 'center', marginBottom: 24 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  result: { marginTop: 24, padding: 16, backgroundColor: '#f1f5f9', borderRadius: 8 },
  resultText: { fontSize: 16, marginBottom: 8 }
});