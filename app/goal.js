import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width - 40;
const API_BASE = 'http://30.201.212.95:3001';

export default function GoalScreen(props) {
  const [aiGoalLoading, setAIGoalLoading] = useState(false);
  const [aiGoal, setAIGoal] = useState({ calories: 2200, protein: 120, fat: 60, carbs: 300 });
  const [calorieGoal, setCalorieGoal] = useState('2200');
  const [overGoal, setOverGoal] = useState(false);
  const [todayCalories, setTodayCalories] = useState(1800);
  const [todayStats, setTodayStats] = useState({ protein: 80, fat: 40, carbs: 200 });
  const [weekStats, setWeekStats] = useState({ protein: 500, fat: 250, carbs: 1400, calories: 14000 });
  const [targetIntake, setTargetIntake] = useState({ protein: 120, fat: 60, carbs: 300, targetCalories: 2200 });
  const [favorites, setFavorites] = useState(['番茄炒蛋', '水煮鱼', '牛肉面']);
  const [dishName, setDishName] = useState('');
  const [autoInfo, setAutoInfo] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([
    { date: '2024-07-25', name: '番茄炒蛋', calories: 300, nutrition: { protein: 12, fat: 10, carbs: 20 } },
    { date: '2024-07-25', name: '水煮鱼', calories: 400, nutrition: { protein: 30, fat: 15, carbs: 5 } },
  ]);
  const [statData, setStatData] = useState([
    { date: '7-19', calories: 1800 },
    { date: '7-20', calories: 2000 },
    { date: '7-21', calories: 2100 },
    { date: '7-22', calories: 1900 },
    { date: '7-23', calories: 2200 },
    { date: '7-24', calories: 1700 },
    { date: '7-25', calories: 1800 },
  ]);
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

  function handleGoalSave() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function handleAutoComplete() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAutoInfo({
      name: dishName,
      ingredients: ['鸡蛋', '番茄'],
      calories: 300,
      nutrition: { protein: 12, fat: 10, carbs: 20 },
      tasteTags: ['家常', '清淡']
    });
  }

  function handleSave() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setRecords([...records, {
      date: '2024-07-25',
      name: dishName,
      calories: 300,
      nutrition: { protein: 12, fat: 10, carbs: 20 }
    }]);
    setDishName('');
    setAutoInfo(null);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={styles.contentContainer}>
        <View style={styles.headerSection}>
          <Text style={styles.headerIcon}>🎯</Text>
          <Text style={styles.title}>营养目标</Text>
          <Text style={styles.subtitle}>科学设定，智能追踪</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.aiGoalHeader}>
            <TouchableOpacity 
              style={[styles.aiBtn, aiGoalLoading && styles.aiBtnDisabled]} 
              onPress={handleGenerateClick} 
              disabled={aiGoalLoading}
              activeOpacity={0.8}
            >
              <Text style={styles.aiBtnText}>
                {aiGoalLoading ? '生成中...' : '生成AI目标'}
              </Text>
            </TouchableOpacity>
            <Text style={styles.grayText}>根据最新画像信息生成</Text>
          </View>
          
          {infoAlert ? (
            <View style={styles.alertContainer}>
              <Text style={styles.infoAlert}>{infoAlert}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI推荐每日摄入量</Text>
          {aiGoalLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="#4299E1" size="large" />
              <Text style={styles.loadingText}>AI正在为您计算最佳摄入量...</Text>
            </View>
          ) : aiGoal ? (
            <View style={styles.nutritionGrid}>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionLabel}>热量</Text>
                <Text style={styles.nutritionValue}>{aiGoal.calories || '--'}</Text>
                <Text style={styles.nutritionUnit}>kcal</Text>
              </View>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionLabel}>蛋白质</Text>
                <Text style={styles.nutritionValue}>{aiGoal.protein || '--'}</Text>
                <Text style={styles.nutritionUnit}>g</Text>
              </View>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionLabel}>脂肪</Text>
                <Text style={styles.nutritionValue}>{aiGoal.fat || '--'}</Text>
                <Text style={styles.nutritionUnit}>g</Text>
              </View>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionLabel}>碳水</Text>
                <Text style={styles.nutritionValue}>{aiGoal.carbs || '--'}</Text>
                <Text style={styles.nutritionUnit}>g</Text>
              </View>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>请完善个人信息后保存，AI会自动生成每日摄入量</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>热量目标设置</Text>
          <View style={styles.goalInputContainer}>
            <Text style={styles.goalLabel}>每日热量目标：</Text>
            <TextInput
              style={styles.goalInput}
              keyboardType="numeric"
              value={calorieGoal}
              onChangeText={setCalorieGoal}
              placeholder="kcal"
              placeholderTextColor="#A0AEC0"
            />
            <TouchableOpacity 
              style={styles.saveBtn} 
              onPress={handleGoalSave}
              activeOpacity={0.8}
            >
              <Text style={styles.saveBtnText}>保存</Text>
            </TouchableOpacity>
          </View>
          {calorieGoal && (
            <Text style={styles.grayText}>用于超标提醒和智能推荐</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>今日热量摄入</Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBarBg}>
              <View 
                style={[
                  styles.progressBar, 
                  { 
                    width: calorieGoal ? Math.min(100, todayCalories / calorieGoal * 100) + '%' : todayCalories + 'px', 
                    backgroundColor: overGoal ? '#F687B3' : '#48BB78' 
                  }
                ]} 
              />
              <Text style={styles.progressText}>{todayCalories} kcal</Text>
              {calorieGoal && (
                <Text style={styles.progressTextRight}>目标 {calorieGoal} kcal</Text>
              )}
            </View>
            {overGoal && (
              <View style={styles.overGoalAlert}>
                <Text style={styles.overGoalText}>⚠️ 超标！</Text>
              </View>
            )}
          </View>
          <View style={styles.todayStats}>
            <Text style={styles.statsText}>
              蛋白质：<Text style={styles.proteinText}>{todayStats.protein}g</Text>，
              脂肪：<Text style={styles.fatText}>{todayStats.fat}g</Text>，
              碳水：<Text style={styles.carbsText}>{todayStats.carbs}g</Text>
            </Text>
          </View>
        </View>

        {favorites.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>猜你喜欢</Text>
            <View style={styles.favoritesContainer}>
              {favorites.map((name, idx) => (
                <View 
                  key={name} 
                  style={[
                    styles.favoriteItem, 
                    { backgroundColor: getColor(idx) }
                  ]}
                >
                  <Text style={styles.favoriteText}>{name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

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
                style={styles.confirmBtn} 
                onPress={handleSave}
                activeOpacity={0.8}
              >
                <Text style={styles.confirmBtnText}>确认添加</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>饮食记录</Text>
          {records.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>暂无记录</Text>
            </View>
          ) : (
            <View style={styles.recordsContainer}>
              {records.map((r, i) => (
                <View key={i} style={styles.recordRow}>
                  <Text style={styles.recordDate}>{r.date}</Text>
                  <Text style={styles.recordName}>{r.name}</Text>
                  <View style={[styles.recordCalories, { backgroundColor: getColor(i) }]}>
                    <Text style={styles.recordCaloriesText}>{r.calories} kcal</Text>
                  </View>
                  <Text style={styles.recordNutrition}>
                    蛋白{r.nutrition?.protein}g 脂肪{r.nutrition?.fat}g 碳水{r.nutrition?.carbs}g
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>每日热量摄入趋势</Text>
          {statData.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>暂无数据</Text>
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
          <Text style={styles.sectionTitle}>本周三大营养素摄入 vs 目标</Text>
          <View style={styles.chartContainer}>
            <BarChart
              data={{
                labels: ['蛋白质', '脂肪', '碳水', '热量'],
                datasets: [
                  { data: [weekStats.protein, weekStats.fat, weekStats.carbs, weekStats.calories] },
                  { data: [targetIntake.protein * 7, targetIntake.fat * 7, targetIntake.carbs * 7, targetIntake.targetCalories * 7] }
                ],
                legend: ['实际', '目标']
              }}
              width={screenWidth}
              height={220}
              yAxisSuffix="g"
              chartConfig={chartConfig}
              style={styles.chart}
            />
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
              {weekStats.calories > targetIntake.targetCalories * 7 
                ? '本周热量摄入高于目标，建议减少主食和高脂肪食物摄入。' 
                : '本周热量摄入达标，继续保持！'
              }
            </Text>
            <Text style={styles.analysisText}>
              蛋白质摄入{weekStats.protein < targetIntake.protein * 7 
                ? '偏低，建议多吃高蛋白食物如鸡蛋、鱼肉、豆制品。' 
                : '充足，继续保持！'
              }
            </Text>
            <Text style={styles.analysisText}>
              {Array.isArray(profile.goalTags) && profile.goalTags.includes('减重') && weekStats.fat > targetIntake.fat * 7 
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
    paddingVertical: 20,
  },
  headerIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2D3748',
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
  favoritesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  favoriteItem: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  favoriteText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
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
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#4299E1',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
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
});