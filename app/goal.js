import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width - 40;
const API_BASE = 'http://30.201.212.95:3001';

export default function GoalScreen(props) {
  const [aiGoalLoading, setAIGoalLoading] = useState(false);
  const [aiGoal, setAIGoal] = useState({ calories: 2200, protein: 120, fat: 60, carbs: 300 });
  const [calorieGoal, setCalorieGoal] = useState('2200');
  const [overGoal, setOverGoal] = useState(false);
  const [todayCalories, setTodayCalories] = useState(0);
  const [todayStats, setTodayStats] = useState({ protein: 80, fat: 40, carbs: 200 });
  
  // 动画值
  const carbScale = useRef(new Animated.Value(1)).current;
  const fatScale = useRef(new Animated.Value(1)).current;
  const proteinScale = useRef(new Animated.Value(1)).current;
  
  const [weekStats, setWeekStats] = useState({ protein: 500, fat: 250, carbs: 1400, calories: 14000 });
  const [targetIntake, setTargetIntake] = useState({ protein: 120, fat: 60, carbs: 300, targetCalories: 2200 });
  const [dishName, setDishName] = useState('');
  const [autoInfo, setAutoInfo] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [statData, setStatData] = useState([]);
  const [statDataLoading, setStatDataLoading] = useState(false);
  const [foodRecords, setFoodRecords] = useState([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState({ age: 25, gender: '男', height: 175, weight: 70, goalTags: ['减重', '健康'] });
  const [goal, setGoal] = useState({ currentWeight: 70, targetWeight: 65 });
  const [infoAlert, setInfoAlert] = useState('');

  function checkProfileComplete() {
    return profile && profile.age && profile.gender && profile.height && profile.weight;
  }

  function handleAIGoalGenerate() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setAIGoalLoading(true);
    setTimeout(() => {
      setAIGoal({ calories: 2100, protein: 110, fat: 55, carbs: 280 });
      setAIGoalLoading(false);
    }, 1500);
  }

  function handleGenerateClick() {
    if (!checkProfileComplete()) {
      setInfoAlert('请先完善个人信息后再生成目标');
      setTimeout(() => setInfoAlert(''), 2000);
      return;
    }
    handleAIGoalGenerate();
  }

  function getColor(idx) {
    const colors = ['#4299E1', '#F6AD55', '#F687B3', '#48BB78', '#9F7AEA', '#F6E05E'];
    return colors[idx % colors.length];
  }

  function getBallScale(current, target) {
    const ratio = target > 0 ? current / target : 0;
    return Math.max(0.6, Math.min(1.4, 0.8 + ratio * 0.6));
  }

  // 获取用户统计数据
  const fetchUserStats = async () => {
    try {
      setStatDataLoading(true);
      const token = await AsyncStorage.getItem('token');
      console.log('fetchUserStats 当前token:', token);
      if (!token) {
        console.log('用户未登录，使用默认数据');
        return;
      }

      console.log('正在获取用户统计数据...');
      const response = await fetch(`${API_BASE}/getUserStats`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('响应状态:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('获取到的数据:', data);
        if (data.dailyStats) {
          console.log('设置每日统计数据:', data.dailyStats);
          setStatData(data.dailyStats);
        }
        if (data.weekStats) {
          console.log('设置周统计数据:', data.weekStats);
          setWeekStats(data.weekStats);
        }
        
        // 计算今日数据
        const today = new Date().toISOString().slice(0, 10);
        const todayRecords = data.dailyStats?.find(day => day.date === today);
        if (todayRecords) {
          // 从今日记录中提取营养素数据
          const todayNutrition = {
            carbs: todayRecords.carbs || 0,
            fat: todayRecords.fat || 0,
            protein: todayRecords.protein || 0
          };
          setTodayStats(todayNutrition);
          setTodayCalories(todayRecords.calories || 0);
          console.log('设置今日数据:', todayNutrition, '热量:', todayRecords.calories);
        } else {
          // 如果没有今日数据，设为0
          setTodayStats({ carbs: 0, fat: 0, protein: 0 });
          setTodayCalories(0);
          console.log('今日无数据，设为0');
        }
      } else {
        console.log('获取统计数据失败，使用默认数据');
      }
    } catch (error) {
      console.error('获取统计数据错误:', error);
    } finally {
      setStatDataLoading(false);
    }
  };

  // 获取饮食记录列表
  const fetchFoodRecords = async () => {
    try {
      setRecordsLoading(true);
      const token = await AsyncStorage.getItem('token');
      console.log('fetchFoodRecords 当前token:', token);
      if (!token) {
        console.log('用户未登录，无法获取饮食记录');
        return;
      }

      console.log('正在获取饮食记录...');
      console.log('API地址:', `${API_BASE}/getFoodRecords`);
      const response = await fetch(`${API_BASE}/getFoodRecords`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('饮食记录响应状态:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('获取到的饮食记录:', data);
        if (data.success && data.records) {
          console.log('设置饮食记录到状态:', data.records);
          setFoodRecords(data.records);
        } else {
          console.log('API返回数据格式不正确:', data);
        }
      } else {
        console.log('获取饮食记录失败，状态码:', response.status);
        const errorText = await response.text();
        console.log('错误响应:', errorText);
      }
    } catch (error) {
      console.error('获取饮食记录错误:', error);
    } finally {
      setRecordsLoading(false);
    }
  };

  // 删除饮食记录
  const deleteFoodRecord = async (recordId) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        console.log('用户未登录，无法删除记录');
        return;
      }

      console.log('正在删除饮食记录:', recordId);
      const response = await fetch(`${API_BASE}/deleteFoodRecord/${recordId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('删除响应状态:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('删除结果:', data);
        if (data.success) {
          // 删除成功后重新获取记录和统计数据
          await fetchFoodRecords();
          await fetchUserStats();
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      } else {
        console.log('删除饮食记录失败');
      }
    } catch (error) {
      console.error('删除饮食记录错误:', error);
    }
  };

  // 下拉刷新处理
  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchUserStats(), fetchFoodRecords()]);
    setRefreshing(false);
  };

  // 更新小球动画
  useEffect(() => {
    const carbTargetScale = getBallScale(todayStats.carbs, aiGoal.carbs);
    const fatTargetScale = getBallScale(todayStats.fat, aiGoal.fat);
    const proteinTargetScale = getBallScale(todayStats.protein, aiGoal.protein);

    // 缩放动画
    Animated.parallel([
      Animated.spring(carbScale, {
        toValue: carbTargetScale,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
      Animated.spring(fatScale, {
        toValue: fatTargetScale,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
      Animated.spring(proteinScale, {
        toValue: proteinTargetScale,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
    ]).start();
  }, [todayStats, aiGoal]);

  // 组件加载时获取统计数据
  useEffect(() => {
    fetchUserStats();
    fetchFoodRecords();
  }, []);

  function handleGoalSave() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function handleAutoComplete() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLoading(true);
    setError('');
    
    // 调用API获取真实的食材识别结果
    fetch(`${API_BASE}/analyzeDish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        dishName: dishName
      }),
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        setAutoInfo({
          name: dishName,
          ingredients: data.ingredients || ['未知食材'],
          calories: data.calories || 300,
          nutrition: data.nutrition || { protein: 12, fat: 10, carbs: 20 },
          tasteTags: data.tasteTags || ['家常']
        });
      } else {
        // 如果API失败，使用默认数据
        setAutoInfo({
          name: dishName,
          ingredients: ['食材识别中...'],
          calories: 300,
          nutrition: { protein: 12, fat: 10, carbs: 20 },
          tasteTags: ['家常']
        });
      }
    })
    .catch(error => {
      console.error('食材识别错误:', error);
      setError('食材识别失败，请稍后重试');
      // 使用默认数据
      setAutoInfo({
        name: dishName,
        ingredients: ['识别失败'],
        calories: 300,
        nutrition: { protein: 12, fat: 10, carbs: 20 },
        tasteTags: ['家常']
      });
    })
    .finally(() => {
      setLoading(false);
    });
  }

  function handleSave() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setError('');
    
    // 准备要保存的数据
    const recordData = {
      dishName: dishName,
      calories: autoInfo?.calories || 300,
      nutrition: autoInfo?.nutrition || { protein: 12, fat: 10, carbs: 20 },
      ingredients: autoInfo?.ingredients || ['未知食材'],
      date: new Date().toISOString().split('T')[0] // 当前日期 YYYY-MM-DD
    };
    
    // 异步获取token并保存记录
    const saveRecord = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        console.log('准备保存饮食记录:', recordData);
        console.log('API地址:', `${API_BASE}/addFoodRecord`);
        
        // 调用API保存记录
        const response = await fetch(`${API_BASE}/addFoodRecord`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(recordData),
        });
        
        console.log('保存记录响应状态:', response.status);
        const data = await response.json();
        console.log('保存记录响应数据:', data);
        
        if (data.success) {
          // 保存成功，清空表单
          setDishName('');
          setAutoInfo(null);
          
          // 保存记录后刷新统计数据
          setTimeout(() => {
            fetchUserStats();
            fetchFoodRecords();
          }, 500);
        } else {
          setError(data.error || '保存失败，请重试');
        }
      } catch (error) {
        console.error('保存记录错误:', error);
        setError('网络错误，请检查网络连接');
      } finally {
        setLoading(false);
      }
    };
    
    saveRecord();
  }

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#4299E1']}
          tintColor="#4299E1"
        />
      }
    >
      <View style={styles.contentContainer}>
        <View style={styles.headerSection}>
          <Text style={styles.title}>营养目标</Text>
          <Text style={styles.subtitle}>科学设定，智能追踪</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.aiGoalHeaderRowAligned}>
            <Text style={styles.sectionTitle}>每日摄入量</Text>
            <TouchableOpacity 
              style={[styles.aiGoalBtnSmall, aiGoalLoading && styles.aiGoalBtnDisabled]} 
              onPress={handleGenerateClick} 
              disabled={aiGoalLoading}
              activeOpacity={0.8}
            >
              <Text style={styles.aiGoalBtnTextSmall}>
                {aiGoalLoading ? '生成中...' : '生成目标'}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.aiGoalList}>
            <View style={styles.aiGoalRow}>
              <Text style={styles.aiGoalLabel}>热量</Text>
              <TextInput
                style={styles.aiGoalInput}
                keyboardType="numeric"
                value={String(aiGoal.calories)}
                onChangeText={v => setAIGoal(g => ({ ...g, calories: v.replace(/[^\d]/g, '') }))}
                placeholder="kcal"
                placeholderTextColor="#A0AEC0"
              />
              <Text style={styles.aiGoalInputUnit}>kcal</Text>
            </View>
            <View style={styles.aiGoalRow}>
              <Text style={styles.aiGoalLabel}>蛋白质</Text>
              <TextInput
                style={styles.aiGoalInput}
                keyboardType="numeric"
                value={String(aiGoal.protein)}
                onChangeText={v => setAIGoal(g => ({ ...g, protein: v.replace(/[^\d]/g, '') }))}
                placeholder="g"
                placeholderTextColor="#A0AEC0"
              />
              <Text style={styles.aiGoalInputUnit}>g</Text>
            </View>
            <View style={styles.aiGoalRow}>
              <Text style={styles.aiGoalLabel}>脂肪</Text>
              <TextInput
                style={styles.aiGoalInput}
                keyboardType="numeric"
                value={String(aiGoal.fat)}
                onChangeText={v => setAIGoal(g => ({ ...g, fat: v.replace(/[^\d]/g, '') }))}
                placeholder="g"
                placeholderTextColor="#A0AEC0"
              />
              <Text style={styles.aiGoalInputUnit}>g</Text>
            </View>
            <View style={styles.aiGoalRow}>
              <Text style={styles.aiGoalLabel}>碳水</Text>
              <TextInput
                style={styles.aiGoalInput}
                keyboardType="numeric"
                value={String(aiGoal.carbs)}
                onChangeText={v => setAIGoal(g => ({ ...g, carbs: v.replace(/[^\d]/g, '') }))}
                placeholder="g"
                placeholderTextColor="#A0AEC0"
              />
              <Text style={styles.aiGoalInputUnit}>g</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.aiGoalSaveBtn} onPress={() => setAIGoal({ ...aiGoal })} activeOpacity={0.8}>
            <Text style={styles.aiGoalSaveBtnText}>保存</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>今日热量摄入</Text>
          <View style={styles.nutritionCard}>
            <View style={styles.macroBalls}>
              <Animated.View style={[
                styles.macroBall, 
                styles.carbBall, 
                { 
                  transform: [
                    { scale: carbScale }
                  ] 
                }
              ]}>
                <Text style={styles.ballText}>{todayStats.carbs}g</Text>
              </Animated.View>
              <Animated.View style={[
                styles.macroBall, 
                styles.fatBall, 
                { 
                  transform: [
                    { scale: fatScale }
                  ] 
                }
              ]}>
                <Text style={styles.ballText}>{todayStats.fat}g</Text>
              </Animated.View>
              <Animated.View style={[
                styles.macroBall, 
                styles.proteinBall, 
                { 
                  transform: [
                    { scale: proteinScale }
                  ] 
                }
              ]}>
                <Text style={styles.ballText}>{todayStats.protein}g</Text>
              </Animated.View>
            </View>
            <View style={styles.calorieInfo}>
              <Text style={styles.calorieText}>{todayCalories}</Text>
              <Text style={styles.calorieUnit}>kcal</Text>
            </View>
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.carbDot]} />
              <Text style={styles.legendText}>碳水</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.fatDot]} />
              <Text style={styles.legendText}>脂肪</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.proteinDot]} />
              <Text style={styles.legendText}>蛋白质</Text>
            </View>
          </View>
          {calorieGoal && (
            <Text style={styles.targetText}>今日 {todayCalories} / 目标 {aiGoal.calories} kcal</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>添加饮食记录</Text>
          <View style={styles.inputContainer}>
          <TextInput
              style={styles.recordInput}
            value={dishName}
            onChangeText={setDishName}
            placeholder="请输入菜品名，如：番茄炒蛋"
              placeholderTextColor="#A0AEC0"
            editable={!loading}
          />
            <TouchableOpacity 
              style={[styles.autoBtn, (!dishName || loading) && styles.autoBtnDisabled]} 
              onPress={handleAutoComplete} 
              disabled={!dishName || loading}
              activeOpacity={0.8}
            >
            <Text style={styles.autoBtnText}>自动补全</Text>
          </TouchableOpacity>
        </View>
          
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          
        {autoInfo && (
          <View style={styles.autoInfoBox}>
              <View style={styles.autoInfoRow}>
                <Text style={styles.autoInfoLabel}>菜名：</Text>
                <Text style={styles.autoInfoValue}>{autoInfo.name}</Text>
              </View>
              <View style={styles.autoInfoRow}>
                <Text style={styles.autoInfoLabel}>食材：</Text>
                <Text style={styles.autoInfoValue}>{autoInfo.ingredients?.join(', ')}</Text>
              </View>
              <View style={styles.autoInfoRow}>
                <Text style={styles.autoInfoLabel}>热量：</Text>
                <Text style={styles.autoInfoValue}>{autoInfo.calories} kcal</Text>
              </View>
              <View style={styles.autoInfoRow}>
                <Text style={styles.autoInfoLabel}>营养素：</Text>
                <Text style={styles.autoInfoValue}>
                  蛋白{autoInfo.nutrition?.protein}g 脂肪{autoInfo.nutrition?.fat}g 碳水{autoInfo.nutrition?.carbs}g
                </Text>
              </View>
              <View style={styles.autoInfoRow}>
                <Text style={styles.autoInfoLabel}>口味：</Text>
                <Text style={styles.autoInfoValue}>{autoInfo.tasteTags?.join(', ')}</Text>
              </View>
              <TouchableOpacity 
                style={[styles.confirmBtn, loading && styles.confirmBtnDisabled]} 
                onPress={handleSave}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text style={styles.confirmBtnText}>
                  {loading ? '保存中...' : '确认添加'}
                </Text>
              </TouchableOpacity>
          </View>
        )}
      </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>饮食记录</Text>
          {recordsLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4299E1" />
              <Text style={styles.loadingText}>加载中...</Text>
            </View>
          ) : foodRecords.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>暂无记录</Text>
            </View>
          ) : (
            <View style={styles.recordsContainer}>
            {foodRecords.map((record, i) => (
              <View key={record._id} style={styles.recordRow}>
                  <View style={styles.recordInfo}>
                    <Text style={styles.recordDate}>{record.date}</Text>
                    <Text style={styles.recordName}>{record.dishName}</Text>
                    <View style={[styles.recordCalories, { backgroundColor: getColor(i) }]}>
                      <Text style={styles.recordCaloriesText}>{record.calories} kcal</Text>
                    </View>
                    <Text style={styles.recordNutrition}>
                      蛋白{record.nutrition?.protein || 0}g 脂肪{record.nutrition?.fat || 0}g 碳水{record.nutrition?.carbs || 0}g
                    </Text>
                  </View>
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => deleteFoodRecord(record._id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.deleteButtonText}>🗑️</Text>
                  </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>每日热量摄入趋势</Text>
          {statDataLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4299E1" />
              <Text style={styles.loadingText}>加载中...</Text>
            </View>
          ) : statData.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>暂无数据</Text>
              <Text style={styles.emptySubtext}>添加饮食记录后这里会显示趋势图</Text>
            </View>
          ) : (
            <View style={styles.chartContainer}>
              <LineChart
                data={{
                  labels: statData.map(d => d.date),
                  datasets: [{ data: statData.map(d => d.calories) }]
                }}
                width={screenWidth}
                height={200}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
              />
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>本周三大营养素摄入</Text>
          <View style={styles.chartContainer}>
        <BarChart
          data={{
            labels: ['蛋白质', '脂肪', '碳水'],
            datasets: [
              { data: [weekStats.protein, weekStats.fat, weekStats.carbs] }
            ]
          }}
          width={screenWidth}
          height={220}
          chartConfig={{
            ...chartConfig,
            propsForBackgroundLines: {
              strokeDasharray: [5, 5],
              stroke: '#E2E8F0',
              strokeWidth: 1,
            },
            propsForLabels: {
              fontSize: 12,
            },
            formatYLabel: (value) => `${Math.round(value)}g`,
          }}
          style={styles.chart}
          fromZero
          showBarTops
          showValuesOnTopOfBars
          withHorizontalLabels
          withVerticalLabels
          withInnerLines
          withDots={false}
          segments={4}
          horizontalLines={[
            { value: aiGoal.protein, color: '#4299E1', strokeWidth: 2, strokeDasharray: [5, 5] },
            { value: aiGoal.fat, color: '#F6AD55', strokeWidth: 2, strokeDasharray: [5, 5] },
            { value: aiGoal.carbs, color: '#48BB78', strokeWidth: 2, strokeDasharray: [5, 5] }
          ]}
        />
        <View style={styles.targetLinesContainer}>
          <Text style={styles.targetLineText}>
            目标线：<Text style={{color: '#4299E1'}}>蛋白质 {aiGoal.protein}g</Text> | 
            <Text style={{color: '#F6AD55'}}> 脂肪 {aiGoal.fat}g</Text> | 
            <Text style={{color: '#48BB78'}}> 碳水 {aiGoal.carbs}g</Text>
          </Text>
        </View>
      </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI饮食分析与建议</Text>
          <View style={styles.analysisContainer}>
            <Text style={styles.analysisText}>
              {Array.isArray(profile.goalTags) && profile.goalTags.length > 0 
                ? `你的目标：${profile.goalTags.join('、')}` 
                : '请设置健康目标以获得更精准建议。'
              }
            </Text>
            <Text style={styles.analysisText}>
              {profile.height ? `身高：${profile.height}cm` : ''} 
              {goal.currentWeight ? ` 当前体重：${goal.currentWeight}kg` : ''} 
              {goal.targetWeight ? ` 目标体重：${goal.targetWeight}kg` : ''}
            </Text>
            <Text style={styles.analysisText}>
              {weekStats.calories > aiGoal.calories * 7 
                ? '本周热量摄入高于目标，建议减少主食和高脂肪食物摄入。' 
                : '本周热量摄入达标，继续保持！'
              }
            </Text>
            <Text style={styles.analysisText}>
              蛋白质摄入{weekStats.protein < aiGoal.protein * 7 
                ? '偏低，建议多吃高蛋白食物如鸡蛋、鱼肉、豆制品。' 
                : '充足，继续保持！'
              }
            </Text>
            <Text style={styles.analysisText}>
              {Array.isArray(profile.goalTags) && profile.goalTags.includes('减重') && weekStats.fat > aiGoal.fat * 7 
                ? '你在减重，建议减少高脂肪食物摄入。' 
                : ''
              }
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const chartConfig = {
  backgroundGradientFrom: '#FFFFFF',
  backgroundGradientTo: '#FFFFFF',
  color: (opacity = 1) => `rgba(66, 153, 225, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(74, 85, 104, ${opacity})`,
  propsForDots: { r: '4', strokeWidth: '2', stroke: '#4299E1' },
  barPercentage: 0.6,
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F7FAFC' 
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
  nutritionCard: {
    backgroundColor: '#F7FAFC',
    borderRadius: 20,
    padding: 24,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    minHeight: 200,
  },
  calorieInfo: {
    alignItems: 'center',
    marginTop: 16,
  },
  calorieCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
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
    elevation: 2,
  },
  calorieText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3748',
  },
  calorieUnit: {
    fontSize: 12,
    color: '#718096',
    marginTop: -2,
  },
  macroBalls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 120,
    width: '100%',
    paddingHorizontal: 20,
  },
  macroBall: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  carbBall: {
    backgroundColor: '#48BB78',
  },
  fatBall: {
    backgroundColor: '#F6AD55',
  },
  proteinBall: {
    backgroundColor: '#F687B3',
  },
  ballText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  carbDot: {
    backgroundColor: '#48BB78',
  },
  fatDot: {
    backgroundColor: '#F6AD55',
  },
  proteinDot: {
    backgroundColor: '#F687B3',
  },
  legendText: {
    fontSize: 12,
    color: '#4A5568',
    fontWeight: '600',
  },
  targetText: {
    fontSize: 14,
    color: '#718096',
    textAlign: 'center',
    marginTop: 12,
  },
  aiGoalHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  aiBtn: {
    backgroundColor: '#4299E1',
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginBottom: 8,
    shadowColor: '#4299E1',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  aiBtnDisabled: {
    backgroundColor: '#A0AEC0',
    shadowOpacity: 0.1,
  },
  aiBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  grayText: {
    color: '#718096',
    fontSize: 14,
    textAlign: 'center',
  },
  alertContainer: {
    backgroundColor: '#FED7D7',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FEB2B2',
  },
  infoAlert: {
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
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  nutritionItem: {
    flex: 1,
    minWidth: 80,
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  nutritionLabel: {
    color: '#4A5568',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  nutritionValue: {
    color: '#2D3748',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 2,
  },
  nutritionUnit: {
    color: '#718096',
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyText: {
    color: '#A0AEC0',
    fontSize: 14,
    textAlign: 'center',
  },
  emptySubtext: {
    color: '#CBD5E0',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: '#718096',
    fontSize: 14,
    marginTop: 12,
  },
  goalInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  goalLabel: {
    color: '#4A5568',
    fontSize: 16,
    fontWeight: '600',
  },
  goalInput: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
    minWidth: 80,
    backgroundColor: '#FFFFFF',
    fontSize: 16,
    color: '#2D3748',
  },
  saveBtn: {
    backgroundColor: '#4299E1',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#4299E1',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBarBg: {
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    height: 32,
    marginBottom: 8,
    position: 'relative',
    justifyContent: 'center',
  },
  progressBar: {
    height: 32,
    borderRadius: 12,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  progressText: {
    position: 'absolute',
    left: 12,
    top: 0,
    height: 32,
    textAlignVertical: 'center',
    color: '#2D3748',
    fontSize: 14,
    fontWeight: '600',
  },
  progressTextRight: {
    position: 'absolute',
    right: 12,
    top: 0,
    height: 32,
    textAlignVertical: 'center',
    color: '#2D3748',
    fontSize: 14,
    fontWeight: '600',
  },
  overGoalAlert: {
    alignItems: 'center',
    marginTop: 8,
  },
  overGoalText: {
    color: '#E53E3E',
    fontWeight: '700',
    fontSize: 16,
  },
  todayStats: {
    marginTop: 8,
  },
  statsText: {
    color: '#4A5568',
    fontSize: 14,
    lineHeight: 20,
  },
  proteinText: {
    color: '#4299E1',
    fontWeight: '600',
  },
  fatText: {
    color: '#F6AD55',
    fontWeight: '600',
  },
  carbsText: {
    color: '#48BB78',
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  recordInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#FFFFFF',
    fontSize: 16,
    color: '#2D3748',
  },
  autoBtn: {
    backgroundColor: '#48BB78',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    shadowColor: '#48BB78',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  autoBtnDisabled: {
    backgroundColor: '#A0AEC0',
    shadowOpacity: 0.1,
  },
  autoBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  errorContainer: {
    backgroundColor: '#FED7D7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FEB2B2',
  },
  errorText: {
    color: '#C53030',
    fontWeight: '600',
    fontSize: 14,
  },
  autoInfoBox: {
    backgroundColor: '#F7FAFC',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  autoInfoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  autoInfoLabel: {
    color: '#4A5568',
    fontSize: 14,
    fontWeight: '600',
    minWidth: 60,
  },
  autoInfoValue: {
    color: '#2D3748',
    fontSize: 14,
    flex: 1,
  },
  confirmBtn: {
    backgroundColor: '#4299E1',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#4299E1',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  confirmBtnDisabled: {
    backgroundColor: '#A0AEC0',
    shadowOpacity: 0.1,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  recordsContainer: {
    gap: 12,
  },
  recordRow: {
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recordInfo: {
    flex: 1,
  },
  recordDate: {
    color: '#718096',
    fontSize: 12,
    marginBottom: 4,
  },
  recordName: {
    color: '#2D3748',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  recordCalories: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  recordCaloriesText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  recordNutrition: {
    color: '#4A5568',
    fontSize: 14,
    lineHeight: 20,
  },
  deleteButton: {
    padding: 8,
  },
  deleteButtonText: {
    fontSize: 20,
    color: '#E53E3E',
  },
  chartContainer: {
    alignItems: 'center',
  },
  chart: {
    borderRadius: 16,
  },
  analysisContainer: {
    gap: 12,
  },
  analysisText: {
    color: '#4A5568',
    fontSize: 14,
    lineHeight: 20,
  },
  targetLinesContainer: {
    marginTop: 10,
    alignItems: 'center',
  },
  targetLineText: {
    color: '#718096',
    fontSize: 12,
    fontWeight: '600',
  },
  aiGoalList: {
    width: '100%',
  },
  aiGoalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  aiGoalLabel: {
    color: '#4A5568',
    fontSize: 14,
    fontWeight: '600',
  },
  aiGoalValue: {
    color: '#2D3748',
    fontSize: 16,
    fontWeight: '700',
  },
  aiGoalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  aiGoalBtn: {
    backgroundColor: '#4299E1',
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    shadowColor: '#4299E1',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  aiGoalBtnDisabled: {
    backgroundColor: '#A0AEC0',
    shadowOpacity: 0.1,
  },
  aiGoalBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  aiGoalBtnSmall: {
    backgroundColor: '#4299E1',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#4299E1',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  aiGoalBtnTextSmall: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  aiGoalInput: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#FFFFFF',
    fontSize: 16,
    color: '#2D3748',
    width: 80,
    textAlign: 'center',
  },
  aiGoalInputUnit: {
    color: '#718096',
    fontSize: 14,
    marginLeft: 4,
  },
  aiGoalSaveBtn: {
    backgroundColor: '#4299E1',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#4299E1',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  aiGoalSaveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  aiGoalHeaderRowAligned: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
});