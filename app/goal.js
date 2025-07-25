import React, { useState } from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width - 32;
const API_BASE = 'http://30.201.212.95:3001';

export default function GoalScreen(props) {
  // 这里用假数据和本地状态模拟 props，实际项目可用 context 或 props 传递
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
    const colors = ['#38bdf8', '#f59e42', '#f87171', '#34d399', '#a78bfa', '#fbbf24'];
    return colors[idx % colors.length];
  }

  function handleGoalSave() {
    // 这里可以调用 API 保存目标
  }

  function handleAutoComplete() {
    // 这里可以调用 API 自动补全
    setAutoInfo({
      name: dishName,
      ingredients: ['鸡蛋', '番茄'],
      calories: 300,
      nutrition: { protein: 12, fat: 10, carbs: 20 },
      tasteTags: ['家常', '清淡']
    });
  }

  function handleSave() {
    // 这里可以保存饮食记录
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
      {/* 生成AI目标按钮 */}
      <View style={styles.rowCenter}>
        <TouchableOpacity style={styles.aiBtn} onPress={handleGenerateClick} disabled={aiGoalLoading}>
          <Text style={styles.aiBtnText}>{aiGoalLoading ? '生成中...' : '生成AI目标'}</Text>
        </TouchableOpacity>
        <Text style={styles.grayText}>（根据最新画像信息生成）</Text>
      </View>
      {infoAlert ? <Text style={styles.infoAlert}>{infoAlert}</Text> : null}
      {/* AI推荐每日摄入量 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>AI推荐每日摄入量</Text>
        {aiGoalLoading ? (
          <ActivityIndicator color="#f472b6" />
        ) : aiGoal ? (
          <View style={styles.flexWrap}>
            <Text style={styles.aiGoalText}>热量：<Text style={styles.pink}>{aiGoal.calories || '--'}</Text> kcal</Text>
            <Text style={styles.aiGoalText}>蛋白质：<Text style={styles.blue}>{aiGoal.protein || '--'}</Text> g</Text>
            <Text style={styles.aiGoalText}>脂肪：<Text style={styles.yellow}>{aiGoal.fat || '--'}</Text> g</Text>
            <Text style={styles.aiGoalText}>碳水：<Text style={styles.green}>{aiGoal.carbs || '--'}</Text> g</Text>
          </View>
        ) : <Text style={styles.grayText}>请完善个人信息后保存，AI会自动生成每日摄入量</Text>}
      </View>
      {/* 热量目标设置 */}
      <View style={[styles.card, styles.rowCenter]}>
        <Text style={styles.bold}>每日热量目标：</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={calorieGoal}
          onChangeText={setCalorieGoal}
          placeholder="kcal"
        />
        <TouchableOpacity style={styles.saveBtn} onPress={handleGoalSave}>
          <Text style={styles.saveBtnText}>保存</Text>
        </TouchableOpacity>
        {calorieGoal ? <Text style={styles.grayText}>（用于超标提醒和推荐）</Text> : null}
      </View>
      {/* 今日热量进度条 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>今日热量摄入</Text>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBar, { width: calorieGoal ? Math.min(100, todayCalories / calorieGoal * 100) + '%' : todayCalories + 'px', backgroundColor: overGoal ? '#f87171' : '#34d399' }]} />
          <Text style={styles.progressText}>{todayCalories} kcal</Text>
          {calorieGoal ? <Text style={styles.progressTextRight}>目标 {calorieGoal} kcal</Text> : null}
        </View>
        {overGoal ? <Text style={styles.red}>超标！</Text> : null}
        <Text style={styles.grayText}>蛋白质：<Text style={styles.blue}>{todayStats.protein}</Text>g，脂肪：<Text style={styles.yellow}>{todayStats.fat}</Text>g，碳水：<Text style={styles.green}>{todayStats.carbs}</Text>g</Text>
      </View>
      {/* 猜你喜欢 */}
      {favorites.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>猜你喜欢</Text>
          <View style={styles.flexRow}>
            {favorites.map((name, idx) => (
              <Text key={name} style={[styles.favorite, { backgroundColor: getColor(idx) }]}>{name}</Text>
            ))}
          </View>
        </View>
      )}
      {/* 极简饮食记录表单 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>添加饮食记录</Text>
        <View style={styles.flexRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={dishName}
            onChangeText={setDishName}
            placeholder="请输入菜品名，如：番茄炒蛋"
            editable={!loading}
          />
          <TouchableOpacity style={styles.autoBtn} onPress={handleAutoComplete} disabled={!dishName || loading}>
            <Text style={styles.autoBtnText}>自动补全</Text>
          </TouchableOpacity>
        </View>
        {error ? <Text style={styles.red}>{error}</Text> : null}
        {autoInfo && (
          <View style={styles.autoInfoBox}>
            <Text><Text style={styles.bold}>菜名：</Text>{autoInfo.name}</Text>
            <Text><Text style={styles.bold}>食材：</Text>{autoInfo.ingredients?.join(', ')}</Text>
            <Text><Text style={styles.bold}>热量：</Text>{autoInfo.calories} kcal</Text>
            <Text><Text style={styles.bold}>营养素：</Text>蛋白{autoInfo.nutrition?.protein}g 脂肪{autoInfo.nutrition?.fat}g 碳水{autoInfo.nutrition?.carbs}g</Text>
            <Text><Text style={styles.bold}>口味：</Text>{autoInfo.tasteTags?.join(', ')}</Text>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>确认添加</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      {/* 饮食记录表格（每道菜热量彩色标签） */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>饮食记录</Text>
        {records.length === 0 ? <Text style={styles.grayText}>暂无记录</Text> : (
          <View>
            {records.map((r, i) => (
              <View key={i} style={styles.recordRow}>
                <Text style={styles.recordCell}>{r.date}</Text>
                <Text style={styles.recordCell}>{r.name}</Text>
                <Text style={[styles.recordCell, { backgroundColor: getColor(i), color: '#fff', borderRadius: 12, paddingHorizontal: 8 }]}>{r.calories} kcal</Text>
                <Text style={styles.recordCell}>蛋白{r.nutrition?.protein}g 脂肪{r.nutrition?.fat}g 碳水{r.nutrition?.carbs}g</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      {/* 基础统计图表 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>每日热量摄入趋势</Text>
        {statData.length === 0 ? <Text style={styles.grayText}>暂无数据</Text> : (
          <LineChart
            data={{
              labels: statData.map(d => d.date),
              datasets: [{ data: statData.map(d => d.calories) }]
            }}
            width={screenWidth}
            height={200}
            chartConfig={chartConfig}
            bezier
            style={{ borderRadius: 12 }}
          />
        )}
      </View>
      {/* 三大营养素对比图表 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>本周三大营养素摄入 vs 目标</Text>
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
          style={{ borderRadius: 12 }}
        />
      </View>
      {/* AI 分析区 */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>AI饮食分析与建议</Text>
        <Text style={styles.grayText}>{Array.isArray(profile.goalTags) && profile.goalTags.length > 0 ? `你的目标：${profile.goalTags.join('、')}` : '请设置健康目标以获得更精准建议。'}</Text>
        <Text style={styles.grayText}>{profile.height ? `身高：${profile.height}cm` : ''} {goal.currentWeight ? `当前体重：${goal.currentWeight}kg` : ''} {goal.targetWeight ? `目标体重：${goal.targetWeight}kg` : ''}</Text>
        <Text style={styles.grayText}>{weekStats.calories > targetIntake.targetCalories * 7 ? '本周热量摄入高于目标，建议减少主食和高脂肪食物摄入。' : '本周热量摄入达标，继续保持！'}</Text>
        <Text style={styles.grayText}>蛋白质摄入{weekStats.protein < targetIntake.protein * 7 ? '偏低，建议多吃高蛋白食物如鸡蛋、鱼肉、豆制品。' : '充足，继续保持！'}</Text>
        <Text style={styles.grayText}>{Array.isArray(profile.goalTags) && profile.goalTags.includes('减重') && weekStats.fat > targetIntake.fat * 7 ? '你在减重，建议减少高脂肪食物摄入。' : ''}</Text>
      </View>
    </ScrollView>
  );
}

const chartConfig = {
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  color: (opacity = 1) => `rgba(56, 189, 248, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
  propsForDots: { r: '4', strokeWidth: '2', stroke: '#38bdf8' },
  barPercentage: 0.6,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6', padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  cardTitle: { fontWeight: 'bold', fontSize: 18, marginBottom: 8 },
  rowCenter: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  aiBtn: { backgroundColor: '#38bdf8', borderRadius: 24, paddingHorizontal: 20, paddingVertical: 10, marginRight: 8 },
  aiBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  grayText: { color: '#6b7280', fontSize: 14 },
  infoAlert: { color: '#ef4444', fontWeight: 'bold', marginBottom: 8 },
  flexWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  aiGoalText: { fontSize: 16, marginRight: 16, marginBottom: 4 },
  pink: { color: '#f472b6', fontWeight: 'bold' },
  blue: { color: '#38bdf8', fontWeight: 'bold' },
  yellow: { color: '#f59e42', fontWeight: 'bold' },
  green: { color: '#34d399', fontWeight: 'bold' },
  bold: { fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, minWidth: 60, marginHorizontal: 8, backgroundColor: '#f9fafb' },
  saveBtn: { backgroundColor: '#38bdf8', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, marginLeft: 8 },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
  progressBarBg: { backgroundColor: '#e5e7eb', borderRadius: 8, height: 24, marginBottom: 8, position: 'relative', justifyContent: 'center' },
  progressBar: { height: 24, borderRadius: 8, position: 'absolute', left: 0, top: 0 },
  progressText: { position: 'absolute', left: 8, top: 0, height: 24, textAlignVertical: 'center', color: '#374151', fontSize: 14 },
  progressTextRight: { position: 'absolute', right: 8, top: 0, height: 24, textAlignVertical: 'center', color: '#374151', fontSize: 14 },
  red: { color: '#f87171', fontWeight: 'bold' },
  flexRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  favorite: { color: '#fff', fontWeight: 'bold', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4, marginRight: 8, marginBottom: 8 },
  autoBtn: { backgroundColor: '#34d399', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, marginLeft: 8 },
  autoBtnText: { color: '#fff', fontWeight: 'bold' },
  autoInfoBox: { backgroundColor: '#f1f5f9', borderRadius: 8, padding: 12, marginTop: 8 },
  recordRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  recordCell: { flex: 1, fontSize: 13, paddingVertical: 2, paddingHorizontal: 4 },
});