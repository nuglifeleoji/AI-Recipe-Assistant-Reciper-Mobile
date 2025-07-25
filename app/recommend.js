import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_BASE = 'http://30.201.212.95:3001';
const foodQuotes = [
  '民以食为天。',
  '唯有美食与爱不可辜负。',
  '人生苦短，必须美味。',
  '吃货的最高境界：眼见为食。',
  '美食当前，理智靠边。',
  'There is no sincerer love than the love of food. — George Bernard Shaw',
  'One cannot think well, love well, sleep well, if one has not dined well. — Virginia Woolf',
  'Food is symbolic of love when words are inadequate.',
  '美食是治愈一切的良药。',
  '生活需要烟火气，也需要美食的慰藉。'
];

function RecipeCard({ onSubmit, loading }) {
  const [ingredients, setIngredients] = useState('');
  const [autoRecommend, setAutoRecommend] = useState(false);
  const [lastIngredients, setLastIngredients] = useState('');
  const [specialRequirement, setSpecialRequirement] = useState('');

  const handleToggle = () => {
    if (!autoRecommend) {
      setLastIngredients(ingredients);
      setIngredients('');
      setAutoRecommend(true);
    } else {
      setIngredients(lastIngredients);
      setAutoRecommend(false);
    }
  };

  const handleSubmit = () => {
    if (autoRecommend) {
      onSubmit([], specialRequirement, () => setSpecialRequirement(''));
    } else {
      onSubmit(ingredients.split(/[，,\s]+/).filter(Boolean), specialRequirement, () => setSpecialRequirement(''));
    }
  };

  return (
    <View style={styles.cardBox}>
      <Text style={styles.cardTitle}><Text style={{ fontSize: 24 }}>🍳</Text> 食材输入</Text>
      <View style={styles.rowCenter}>
        <Text style={styles.label}>食材（用逗号或空格分隔）</Text>
        <TouchableOpacity style={[styles.toggleBtn, autoRecommend ? styles.toggleBtnActive : null]} onPress={handleToggle}>
          <Text style={autoRecommend ? styles.toggleBtnTextActive : styles.toggleBtnText}>{autoRecommend ? '切换到自定义食材' : '还没想好买啥吃啥？'}</Text>
        </TouchableOpacity>
      </View>
      <TextInput
        style={[styles.input, { borderRadius: 24 }]}
        placeholder="如：鸡胸肉, 西兰花, 胡萝卜"
        value={ingredients}
        onChangeText={text => { setIngredients(text); setAutoRecommend(false); }}
        editable={!autoRecommend}
      />
      {autoRecommend && <Text style={styles.autoTip}>当前为AI自动推荐模式</Text>}
      <View style={{ marginTop: 12 }}>
        <Text style={styles.label}>本次推荐有特别要求吗？</Text>
        <TextInput
          style={[styles.input, { borderRadius: 24 }]}
          placeholder="如：低脂、无辣、适合孕妇、要快手、不要花生..."
          value={specialRequirement}
          onChangeText={setSpecialRequirement}
          editable={!loading}
        />
      </View>
      <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.submitBtnText}>{loading ? '生成中...' : (autoRecommend ? 'AI推荐菜品' : '生成食谱')}</Text>
      </TouchableOpacity>
    </View>
  );
}

function TakeoutModal({ visible, onClose }) {
  const [loc, setLoc] = useState(null);
  const [locError, setLocError] = useState('');
  const [recommend, setRecommend] = useState([]);
  // mock data
  const mockRestaurants = [
    {
      name: '川味小馆',
      address: '美食街88号',
      lat: 31.2304,
      lng: 121.4737,
      dishes: [
        { name: '水煮鱼', tags: ['川菜', '辣', '高蛋白'], desc: '麻辣鲜香，鱼肉嫩滑' },
        { name: '宫保鸡丁', tags: ['川菜', '高蛋白'], desc: '经典川味，酸甜微辣' },
      ]
    },
    {
      name: '健康轻食店',
      address: '健康路66号',
      lat: 31.2310,
      lng: 121.4700,
      dishes: [
        { name: '鸡胸肉沙拉', tags: ['低脂', '高蛋白', '沙拉'], desc: '低脂高蛋白，适合减脂' },
        { name: '藜麦牛油果碗', tags: ['均衡', '高纤维'], desc: '营养均衡，口感丰富' },
      ]
    },
    {
      name: '粤味餐厅',
      address: '美食城1楼',
      lat: 31.2290,
      lng: 121.4750,
      dishes: [
        { name: '豉汁蒸排骨', tags: ['粤菜', '高蛋白'], desc: '鲜嫩多汁，经典粤味' },
        { name: '白灼虾', tags: ['粤菜', '低脂'], desc: '原汁原味，低脂健康' },
      ]
    },
  ];
  function getDistance(lat1, lng1, lat2, lng2) {
    const toRad = d => d * Math.PI / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  }
  useEffect(() => {
    if (visible) {
      setLoc(null); setLocError(''); setRecommend([]);
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          pos => setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          err => setLocError('定位失败，请检查定位权限')
        );
      } else {
        setLocError('设备不支持定位');
      }
    }
  }, [visible]);
  useEffect(() => {
    if (loc) {
      const rec = mockRestaurants.map(r => {
        const dist = getDistance(loc.lat, loc.lng, r.lat, r.lng);
        const dishes = r.dishes.map(d => ({ ...d, score: 0 }))
          .sort((a,b) => b.score - a.score);
        return { ...r, dist: dist.toFixed(2), dishes };
      }).sort((a,b) => a.dist - b.dist);
      setRecommend(rec);
    }
  }, [loc]);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.takeoutModalBox}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}><Text style={styles.closeBtnText}>×</Text></TouchableOpacity>
          <Text style={styles.takeoutTitle}>🍔 外卖推荐</Text>
          {!loc && !locError && <Text style={styles.grayText}>正在定位...</Text>}
          {locError ? <Text style={styles.error}>{locError}</Text> : null}
          {loc && recommend.length > 0 && recommend.map(r => (
            <View key={r.name} style={styles.restaurantBox}>
              <Text style={styles.restaurantTitle}>🏠 {r.name} <Text style={styles.dist}>{r.dist}km</Text></Text>
              <Text style={styles.restaurantAddr}>{r.address}</Text>
              {r.dishes.slice(0,2).map(d => (
                <View key={d.name} style={styles.dishBox}>
                  <Text style={styles.dishTitle}>🍽️ {d.name}</Text>
                  <Text style={styles.dishDesc}>{d.desc}</Text>
                  <View style={styles.tagRow}>
                    {d.tags.map(t => <Text key={t} style={styles.dishTag}>{t}</Text>)}
                  </View>
                </View>
              ))}
            </View>
          ))}
          {loc && recommend.length === 0 && <Text style={styles.grayText}>附近暂无餐厅数据</Text>}
        </View>
      </View>
    </Modal>
  );
}

export default function RecipeRecommend({ user }) {
  const [ingredients, setIngredients] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedRecipeIdx, setSelectedRecipeIdx] = useState(null);
  const [loadingQuote, setLoadingQuote] = useState('');
  const quoteIntervalRef = useRef(null);
  const [detailTab, setDetailTab] = useState('buy');
  const [showTakeout, setShowTakeout] = useState(false);
  const [showInfoTip, setShowInfoTip] = useState(false);
  const [userProfile, setUserProfile] = useState({});

  useEffect(() => {
    if (loading) {
      setLoadingQuote(foodQuotes[Math.floor(Math.random() * foodQuotes.length)]);
      quoteIntervalRef.current = setInterval(() => {
        setLoadingQuote(foodQuotes[Math.floor(Math.random() * foodQuotes.length)]);
      }, 10000);
    } else {
      if (quoteIntervalRef.current) {
        clearInterval(quoteIntervalRef.current);
        quoteIntervalRef.current = null;
      }
    }
    return () => {
      if (quoteIntervalRef.current) {
        clearInterval(quoteIntervalRef.current);
        quoteIntervalRef.current = null;
      }
    };
  }, [loading]);

  useEffect(() => {
    AsyncStorage.getItem('userProfile').then(profile => {
      try {
        setUserProfile(profile ? JSON.parse(profile) : {});
      } catch {
        setUserProfile({});
      }
    });
  }, []);

  const handleRecipeSubmit = async (ings, specialRequirement, clearSpecialRequirement) => {
    setIngredients(ings);
    setLoading(true);
    setError('');
    setResult(null);
    setSelectedRecipeIdx(null);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_BASE}/generateRecipe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ ingredients: ings, extraInfo: userProfile, specialRequirement })
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setResult(data);
      if (clearSpecialRequirement) clearSpecialRequirement();
    } catch (e) {
      setError('请求失败，请检查后端服务');
    }
    setLoading(false);
  };

  // 详情页内容
  const renderRecipeDetail = (recipe, idx) => {
    const hasBuyTab = Array.isArray(recipe.needed_ingredients) && recipe.needed_ingredients.length > 0;
    return (
      <View style={styles.detailBox}>
        <TouchableOpacity onPress={() => { setSelectedRecipeIdx(null); setDetailTab('buy'); }}><Text style={styles.backBtn}>&larr; 返回推荐列表</Text></TouchableOpacity>
        <Text style={styles.detailTitle}>🍲 {recipe.title}</Text>
        <Text style={styles.detailComment}>{recipe.comment || recipe.evaluation || '暂无评价'}</Text>
        <View style={styles.tabRow}>
          {hasBuyTab && (
            <TouchableOpacity style={[styles.tabBtn, detailTab === 'buy' ? styles.tabBtnActive : null]} onPress={() => setDetailTab('buy')}><Text style={detailTab === 'buy' ? styles.tabBtnTextActive : styles.tabBtnText}>🛒 菜品购买</Text></TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.tabBtn, (detailTab === 'cook' || !hasBuyTab) ? styles.tabBtnActive : null]} onPress={() => setDetailTab('cook')}><Text style={detailTab === 'cook' || !hasBuyTab ? styles.tabBtnTextActive : styles.tabBtnText}>👩‍🍳 做菜流程</Text></TouchableOpacity>
        </View>
        {hasBuyTab && detailTab === 'buy' ? (
          <View>
            <Text style={styles.buyTitle}>需要购买的食材：</Text>
            {recipe.needed_ingredients.length > 0 ? recipe.needed_ingredients.map((item, i) => <Text key={i} style={styles.buyItem}>• {item}</Text>) : <Text>无</Text>}
          </View>
        ) : (
          <View>
            <Text style={styles.cookCal}>热量：{recipe.calories || '未知'} kcal</Text>
            <Text style={styles.cookStepTitle}>步骤：</Text>
            {Array.isArray(recipe.steps) ? recipe.steps.map((s, i) => <Text key={i} style={styles.cookStep}>• {s}</Text>) : <Text style={styles.cookStep}>• {recipe.steps}</Text>}
          </View>
        )}
      </View>
    );
  };

  // 推荐列表内容
  const renderRecipeList = () => (
    <View style={styles.listBox}>
      <Text style={styles.recommendReason}>🍽️ 推荐理由：{result.recommendation_reason || result.raw || '无'}</Text>
      <Text style={styles.recommendTitle}>推荐菜品：</Text>
      {result.recipes && result.recipes.length > 0 ? result.recipes.map((r, idx) => (
        <TouchableOpacity key={idx} style={styles.recipeItem} onPress={() => setSelectedRecipeIdx(idx)}>
          <View>
            <Text style={styles.recipeItemTitle}>🥗 {r.title}</Text>
            <Text style={styles.recipeItemComment}>{r.comment || r.evaluation || '暂无评价'}</Text>
          </View>
        </TouchableOpacity>
      )) : <Text>无推荐食谱</Text>}
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.recommendContainer} keyboardShouldPersistTaps="handled">
      {/* 顶部完善信息提醒 */}
      {showInfoTip && (
        <View style={styles.infoTipBox}>
          <Text>请完善个人信息以获得更精准推荐！</Text>
          <TouchableOpacity style={styles.infoTipBtn} onPress={() => setShowInfoTip(false)}><Text style={styles.infoTipBtnText}>跳过</Text></TouchableOpacity>
        </View>
      )}
      <View style={{ width: '100%', maxWidth: 400, alignSelf: 'center' }}>
        <RecipeCard onSubmit={handleRecipeSubmit} loading={loading} />
        <TouchableOpacity style={styles.takeoutBtn} onPress={() => setShowTakeout(true)}>
          <Text style={styles.takeoutBtnText}>不想自己做了！</Text>
        </TouchableOpacity>
        {/* 美食推荐结果面板移动到下方 */}
        <View style={styles.resultPanel}>
          <Text style={styles.resultPanelTitle}>🍽️ 美食推荐</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {loading && (
            <View>
              <Text style={styles.loadingText}>🎰 生成中...</Text>
              <Text style={styles.loadingQuote}>{loadingQuote}</Text>
            </View>
          )}
          {result && result.quote && (
            <View style={styles.quoteBox}><Text style={styles.quote}>“{result.quote}”</Text></View>
          )}
          {result && result.recipes && result.recipes.length > 0 ? (
            selectedRecipeIdx === null
              ? renderRecipeList()
              : renderRecipeDetail(result.recipes[selectedRecipeIdx], selectedRecipeIdx)
          ) : !loading ? (
            <View style={styles.emptyBox}>
              <Text>请在上方输入食材，或点击“AI推荐菜品”</Text>
              <Text style={styles.emptyTip}>这里会为你展示个性化美食推荐</Text>
            </View>
          ) : null}
        </View>
      </View>
      <TakeoutModal visible={showTakeout} onClose={() => setShowTakeout(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  recommendContainer: { flexGrow: 1, backgroundColor: '#f3f4f6', padding: 16, alignItems: 'center' },
  flexRowGap: { flexDirection: 'row', gap: 16, width: '100%', maxWidth: 900 },
  cardBox: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2, width: '100%', maxWidth: 400, alignSelf: 'center' },
  cardTitle: { fontWeight: 'bold', fontSize: 22, color: '#f472b6', marginBottom: 12, flexDirection: 'row', alignItems: 'center' },
  rowCenter: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  label: { color: '#374151', fontSize: 14, fontWeight: 'bold', marginRight: 8, marginBottom: 8 },
  toggleBtn: { borderWidth: 1, borderColor: '#bae6fd', backgroundColor: '#e0f2fe', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4, marginLeft: 8 },
  toggleBtnActive: { backgroundColor: '#fbbf24', borderColor: '#fbbf24' },
  toggleBtnText: { color: '#38bdf8', fontWeight: 'bold', fontSize: 12 },
  toggleBtnTextActive: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  autoTip: { color: '#fbbf24', fontSize: 12, marginTop: 2 },
  input: { borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, marginBottom: 4 },
  submitBtn: { backgroundColor: '#f472b6', borderRadius: 24, paddingVertical: 12, marginTop: 16, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  takeoutBtn: { backgroundColor: '#fbbf24', borderRadius: 24, paddingVertical: 8, marginTop: 8, alignItems: 'center' },
  takeoutBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  resultPanel: { backgroundColor: '#fff', borderRadius: 24, padding: 20, minHeight: 400, flex: 1, marginLeft: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  resultPanelTitle: { fontWeight: 'bold', fontSize: 22, color: '#f472b6', marginBottom: 12, textAlign: 'center' },
  error: { color: '#ef4444', marginBottom: 8, fontWeight: 'bold', textAlign: 'center' },
  loadingText: { color: '#f472b6', fontWeight: 'bold', fontSize: 18, marginTop: 8 },
  loadingQuote: { color: '#22c55e', fontStyle: 'italic', marginTop: 4 },
  quoteBox: { marginVertical: 12, alignItems: 'center' },
  quote: { fontSize: 22, fontWeight: 'bold', color: '#22c55e', textAlign: 'center', lineHeight: 30 },
  listBox: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 8 },
  recommendReason: { backgroundColor: '#fef9c3', borderLeftWidth: 4, borderLeftColor: '#fde047', color: '#a16207', fontWeight: 'bold', fontSize: 16, marginBottom: 8, padding: 8, borderRadius: 8 },
  recommendTitle: { color: '#f472b6', fontWeight: 'bold', fontSize: 18, marginBottom: 8 },
  recipeItem: { backgroundColor: '#fff', borderRadius: 16, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#fbcfe8', shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  recipeItemTitle: { fontWeight: 'bold', fontSize: 16, color: '#f472b6' },
  recipeItemComment: { color: '#374151', fontSize: 14 },
  detailBox: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 8, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  backBtn: { color: '#38bdf8', fontWeight: 'bold', fontSize: 16, marginBottom: 8 },
  detailTitle: { fontWeight: 'bold', fontSize: 22, color: '#f472b6', marginBottom: 8 },
  detailComment: { color: '#374151', fontSize: 16, marginBottom: 8 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  tabBtn: { borderWidth: 1, borderColor: '#bae6fd', backgroundColor: '#e0f2fe', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4, marginRight: 8 },
  tabBtnActive: { backgroundColor: '#38bdf8', borderColor: '#38bdf8' },
  tabBtnText: { color: '#38bdf8', fontWeight: 'bold', fontSize: 14 },
  tabBtnTextActive: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  buyTitle: { color: '#38bdf8', fontWeight: 'bold', fontSize: 16, marginTop: 8 },
  buyItem: { color: '#374151', fontSize: 15, marginLeft: 8, marginTop: 2 },
  cookCal: { color: '#22c55e', fontWeight: 'bold', fontSize: 16, marginTop: 8 },
  cookStepTitle: { color: '#22c55e', fontWeight: 'bold', fontSize: 16, marginTop: 8 },
  cookStep: { color: '#374151', fontSize: 15, marginLeft: 8, marginTop: 2 },
  emptyBox: { alignItems: 'center', justifyContent: 'center', marginTop: 32 },
  emptyTip: { color: '#d1d5db', fontSize: 13, marginTop: 4 },
  infoTipBox: { backgroundColor: '#fef9c3', borderLeftWidth: 4, borderLeftColor: '#fde047', color: '#a16207', fontWeight: 'bold', fontSize: 16, marginBottom: 8, padding: 8, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoTipBtn: { backgroundColor: '#38bdf8', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4, marginLeft: 8 },
  infoTipBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  takeoutModalBox: { backgroundColor: '#fff', borderRadius: 24, padding: 20, width: 340, maxHeight: '90%', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  closeBtn: { position: 'absolute', right: 12, top: 8, zIndex: 10 },
  closeBtnText: { fontSize: 28, color: '#9ca3af' },
  takeoutTitle: { fontWeight: 'bold', fontSize: 22, color: '#f472b6', marginBottom: 12, textAlign: 'center' },
  restaurantBox: { backgroundColor: '#fef9c3', borderRadius: 16, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#fde047' },
  restaurantTitle: { fontWeight: 'bold', fontSize: 16, color: '#eab308', marginBottom: 2 },
  dist: { color: '#9ca3af', fontSize: 12 },
  restaurantAddr: { color: '#6b7280', fontSize: 13, marginBottom: 2 },
  dishBox: { backgroundColor: '#fff', borderRadius: 8, padding: 8, marginTop: 4, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 2, elevation: 1 },
  dishTitle: { fontWeight: 'bold', color: '#f472b6', fontSize: 15 },
  dishDesc: { color: '#374151', fontSize: 13 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 2 },
  dishTag: { backgroundColor: '#fbcfe8', color: '#f472b6', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, fontSize: 12, marginRight: 4, marginBottom: 2 },
});