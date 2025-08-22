import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_BASE = __DEV__ ? 'http://localhost:3001' : 'https://your-production-api.com';

// Food Safety Analysis Screen - AI-powered dietary recommendation system
export default function CanIEat({ user }) {
  // State management for food analysis functionality
  const [dish, setDish] = useState(''); // User input food/dish name
  const [result, setResult] = useState(null); // AI analysis result
  const [loading, setLoading] = useState(false); // Loading state for API call
  const [error, setError] = useState(''); // Error message display
  const [userProfile, setUserProfile] = useState({}); // User's dietary profile from local storage

  useEffect(() => {
    // Load user profile information from local storage
    AsyncStorage.getItem('userProfile').then(profile => {
      try {
        setUserProfile(profile ? JSON.parse(profile) : {});
      } catch {
        setUserProfile({});
      }
    });
  }, []);

  // Handle food safety analysis request
  const handleCheck = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true); 
    setError(''); 
    setResult(null); 
    Keyboard.dismiss();
    
    try {
      // Get authentication token and make API request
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
      setError('Request failed, please check backend service');
    }
    setLoading(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.contentContainer}>
        <View style={styles.headerSection}>
          <Text style={styles.title}>饮食评估</Text>
          <Text style={styles.subtitle}>AI智能分析，个性化建议</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>食物分析</Text>
          <Text style={styles.description}>
            请输入你想吃的菜品，AI会结合你的饮食画像和目标，分析是否适合，并给出替代建议。
          </Text>
          
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={dish}
              onChangeText={setDish}
              placeholder="如：烤肉、蛋糕、火锅..."
              placeholderTextColor="#A0AEC0"
              editable={!loading}
              returnKeyType="done"
            />
            <TouchableOpacity 
              style={[styles.analyzeBtn, (!dish || loading) && styles.analyzeBtnDisabled]} 
              onPress={handleCheck} 
              disabled={!dish || loading}
              activeOpacity={0.8}
            >
              <Text style={styles.analyzeBtnText}>
                {loading ? '分析中...' : '分析'}
              </Text>
            </TouchableOpacity>
          </View>
          
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="#48BB78" size="large" />
              <Text style={styles.loadingText}>AI正在分析中...</Text>
            </View>
          )}
        </View>

        {result && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>AI分析结果</Text>
            <View style={styles.resultContainer}>
              <View style={styles.analysisContainer}>
                <Text style={styles.analysisText}>{result.analysis}</Text>
              </View>
              
              {result.suggest && (
                <View style={styles.suggestContainer}>
                  <Text style={styles.suggestLabel}>可替代食物建议：</Text>
                  <Text style={styles.suggestText}>{result.suggest}</Text>
                </View>
              )}
              
              {result.quote && (
                <View style={styles.quoteContainer}>
                  <Text style={styles.quoteText}>"{result.quote}"</Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F7FAFC',
  },
  contentContainer: {
    padding: 20,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
    paddingTop: 8,
    paddingBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1C1E',
    textAlign: 'center',
    fontFamily: 'System',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#718096',
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: '#4A5568',
    marginBottom: 20,
    lineHeight: 22,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    fontSize: 16,
    color: '#2D3748',
  },
  analyzeBtn: {
    backgroundColor: '#48BB78',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#48BB78',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  analyzeBtnDisabled: {
    backgroundColor: '#A0AEC0',
    shadowOpacity: 0.1,
  },
  analyzeBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  errorContainer: {
    backgroundColor: '#FED7D7',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FEB2B2',
  },
  errorText: {
    color: '#C53030',
    fontWeight: '600',
    fontSize: 14,
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    color: '#718096',
    fontSize: 14,
    marginTop: 12,
  },
  resultContainer: {
    gap: 16,
  },
  analysisContainer: {
    backgroundColor: '#F0FFF4',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#C6F6D5',
  },
  analysisText: {
    color: '#2F855A',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
  },
  suggestContainer: {
    backgroundColor: '#FEF5E7',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  suggestLabel: {
    color: '#C05621',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  suggestText: {
    color: '#C05621',
    fontSize: 15,
    lineHeight: 22,
  },
  quoteContainer: {
    backgroundColor: '#E6FFFA',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#B2F5EA',
    alignItems: 'center',
  },
  quoteText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#319795',
    textAlign: 'center',
    lineHeight: 26,
    fontStyle: 'italic',
  },
});
