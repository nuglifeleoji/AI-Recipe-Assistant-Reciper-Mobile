import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_BASE = __DEV__ ? 'http://localhost:3001' : 'https://your-production-api.com';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const router = useRouter();
  
  // 逐字动画
  const subtitleText = "您的个性化食谱助手";
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);

  // 欢迎文字动画
  const welcomeText = "𝓦𝓮𝓵𝓬𝓸𝓶𝓮";
  const [welcomeDisplayText, setWelcomeDisplayText] = useState('');
  const [welcomeCurrentIndex, setWelcomeCurrentIndex] = useState(0);
  const [welcomeShowCursor, setWelcomeShowCursor] = useState(true);
  const [welcomeIsAnimating, setWelcomeIsAnimating] = useState(false);
  const [welcomeAnimationComplete, setWelcomeAnimationComplete] = useState(false);

  useEffect(() => {
    // 只在组件挂载时开始动画，避免重复执行
    if (!isAnimating && currentIndex === 0) {
      setIsAnimating(true);
      
      const timer = setTimeout(() => {
        const interval = setInterval(() => {
          setCurrentIndex(prev => {
            if (prev < subtitleText.length) {
              setDisplayText(subtitleText.slice(0, prev + 1));
              return prev + 1;
            } else {
              clearInterval(interval);
              setAnimationComplete(true); // 标记动画完成
              return prev;
            }
          });
        }, 150);

        return () => clearInterval(interval);
      }, 800);

      return () => clearTimeout(timer);
    }
  }, []); // 只在组件挂载时执行一次

  // 欢迎文字动画 - 在副标题动画完成后开始
  useEffect(() => {
    if (animationComplete && !welcomeIsAnimating && welcomeCurrentIndex === 0) {
      setWelcomeIsAnimating(true);
      
      const timer = setTimeout(() => {
        const interval = setInterval(() => {
          setWelcomeCurrentIndex(prev => {
            if (prev < welcomeText.length) {
              setWelcomeDisplayText(welcomeText.slice(0, prev + 1));
              return prev + 1;
            } else {
              clearInterval(interval);
              setWelcomeAnimationComplete(true);
              return prev;
            }
          });
        }, 100); // 稍微快一点

        return () => clearInterval(interval);
      }, 300); // 副标题完成后延迟300ms开始

      return () => clearTimeout(timer);
    }
  }, [animationComplete]);

  // 光标闪烁动画 - 只在动画未完成时闪烁
  useEffect(() => {
    if (!animationComplete) {
      const cursorInterval = setInterval(() => {
        setShowCursor(prev => !prev);
      }, 500);

      return () => clearInterval(cursorInterval);
    } else {
      // 动画完成后隐藏光标
      setShowCursor(false);
    }
  }, [animationComplete]);

  // 欢迎文字光标闪烁
  useEffect(() => {
    if (!welcomeAnimationComplete && welcomeIsAnimating) {
      const cursorInterval = setInterval(() => {
        setWelcomeShowCursor(prev => !prev);
      }, 400);

      return () => clearInterval(cursorInterval);
    } else if (welcomeAnimationComplete) {
      setWelcomeShowCursor(false);
    }
  }, [welcomeAnimationComplete, welcomeIsAnimating]);

  const handleSubmit = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setError(''); 
    setLoading(true); 
    Keyboard.dismiss();
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 增加到30秒超时
      
      console.log('Attempting to connect to:', `${API_BASE}/api/auth/${isRegister ? 'register' : 'login'}`);
      
      const res = await fetch(`${API_BASE}/api/auth/${isRegister ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(isRegister ? { email, password, nickname } : { email, password }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      console.log('Response status:', res.status);
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      console.log('Response data:', data);
      
      if (data.error) {
        setError(data.error);
      } else {
        await AsyncStorage.setItem('token', data.token);
        router.replace('/');
      }
    } catch (error) {
      console.error('Login error:', error);
      if (error.name === 'AbortError') {
        setError('请求超时，请检查网络连接');
      } else if (error.message.includes('Network request failed')) {
        setError('网络连接失败，请检查网络设置');
      } else if (error.message.includes('fetch')) {
        setError('无法连接到服务器，请检查网络');
      } else {
        setError(`网络错误: ${error.message}`);
      }
    }
    setLoading(false);
  };

  const handleSwitchMode = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsRegister(r => !r);
    setError('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <View style={styles.headerSection}>
          <Image 
            source={require('../assets/images/logo.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <Text style={styles.title}>ℜ𝔢𝔠𝔦𝔭𝔢𝔯</Text>
          <Text style={styles.subtitle}>
            {displayText}
            <Text style={styles.cursor}>{showCursor ? '|' : ''}</Text>
          </Text>
        </View>

        {welcomeDisplayText && (
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>
              {welcomeDisplayText}
              <Text style={styles.welcomeCursor}>{welcomeShowCursor ? '|' : ''}</Text>
            </Text>
          </View>
        )}
        
        <View style={styles.formSection}>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>邮箱</Text>
            <TextInput 
              style={styles.input} 
              placeholder="请输入邮箱地址" 
              placeholderTextColor="#A0AEC0"
              value={email} 
              onChangeText={setEmail} 
              autoCapitalize="none" 
              keyboardType="email-address" 
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>密码</Text>
            <TextInput 
              style={styles.input} 
              placeholder="请输入密码" 
              placeholderTextColor="#A0AEC0"
              value={password} 
              onChangeText={setPassword} 
              secureTextEntry 
            />
          </View>
          
          {isRegister && (
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>昵称（可选）</Text>
              <TextInput 
                style={styles.input} 
                placeholder="请输入昵称" 
                placeholderTextColor="#A0AEC0"
                value={nickname} 
                onChangeText={setNickname} 
              />
            </View>
          )}
          
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          
          <TouchableOpacity 
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
            onPress={handleSubmit} 
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.submitBtnText}>
                {isRegister ? '创建账户' : '登录'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.switchSection}>
          <TouchableOpacity onPress={handleSwitchMode} activeOpacity={0.8}>
            <Text style={styles.switchText}>
              {isRegister ? '已有账号？去登录' : '没有账号？去注册'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F7FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    width: '100%',
    maxWidth: 400,
    padding: 20,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 48,
  },
  headerLogo: {
    width: 100,
    height: 100,
    marginBottom: 16,
  },
  headerLogo: {
    width: 100,
    height: 100,
    marginBottom: 16,
  },
  title: { 
    fontSize: 42, 
    fontWeight: '400', 
    color: '#2D3748', 
    marginBottom: 8,
    letterSpacing: 2,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#718096',
    textAlign: 'center',
    fontWeight: '300',
    letterSpacing: 1,
    fontStyle: 'italic',
    lineHeight: 24,
  },
  cursor: {
    color: '#4299E1',
    fontWeight: 'bold',
  },
  formSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  welcomeContainer: {
    marginBottom: 12,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '400',
    color: '#2D3748',
    textAlign: 'center',
    letterSpacing: 1,
  },
  welcomeCursor: {
    color: '#2D3748',
    fontWeight: 'bold',
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    color: '#4A5568',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: { 
    width: '100%', 
    borderWidth: 1, 
    borderColor: '#E2E8F0', 
    borderRadius: 12, 
    padding: 14, 
    backgroundColor: '#FFFFFF', 
    fontSize: 15,
    color: '#2D3748',
  },
  errorContainer: {
    backgroundColor: '#FED7D7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FEB2B2',
  },
  errorText: { 
    color: '#C53030', 
    fontWeight: '600', 
    fontSize: 14, 
    textAlign: 'center' 
  },
  submitBtn: { 
    backgroundColor: '#4299E1', 
    borderRadius: 12, 
    paddingVertical: 18, 
    alignItems: 'center',
    shadowColor: '#4299E1',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitBtnDisabled: {
    backgroundColor: '#A0AEC0',
    shadowOpacity: 0.1,
  },
  submitBtnText: { 
    color: '#FFFFFF', 
    fontWeight: '700', 
    fontSize: 18 
  },
  switchSection: {
    alignItems: 'center',
  },
  switchText: { 
    color: '#4299E1', 
    fontSize: 16, 
    fontWeight: '600',
    textAlign: 'center' 
  },
});