import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_BASE = 'http://30.201.212.95:3001';

const foodQuotes = [
  "民以食为天。",
  "唯有美食与爱不可辜负。",
  "人生苦短，必须美味。",
  "吃货的最高境界：眼见为食。",
  "美食当前，理智靠边。",
  "There is no sincerer love than the love of food. — George Bernard Shaw",
  "One cannot think well, love well, sleep well, if one has not dined well. — Virginia Woolf",
  "Food is symbolic of love when words are inadequate.",
  "美食是治愈一切的良药。",
  "生活需要烟火气，也需要美食的慰藉。"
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
      onSubmit(
        ingredients.split(/[，,\s]+/).filter(Boolean),
        specialRequirement,
        () => setSpecialRequirement('')
      );
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>🍳 食材输入</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <Text style={styles.label}>食材（逗号/空格分隔）</Text>
        <TouchableOpacity style={[styles.toggleBtn, autoRecommend ? styles.toggleActive : styles.toggleInactive]} onPress={handleToggle}>
          <Text style={{ color: autoRecommend ? '#fff' : '#38bdf8', fontSize: 12 }}>
            {autoRecommend ? '切换到自定义食材' : '还没想好买啥吃啥？'}
          </Text>
        </TouchableOpacity>
      </View>
      <TextInput
        style={[styles.input, autoRecommend && { backgroundColor: '#f3f4f6' }]}
        placeholder="如：鸡胸肉, 西兰花, 胡萝卜"
        value={ingredients}
        onChangeText={text => { setIngredients(text); setAutoRecommend(false); }}
        editable={!autoRecommend}
      />
      {autoRecommend && <Text style={styles.tip}>当前为AI自动推荐模式</Text>}
      <Text style={[styles.label, { marginTop: 12 }]}>本次推荐有特别要求吗？</Text>
      <TextInput
        style={styles.input}
        placeholder="如：低脂、无辣、适合孕妇、要快手、不要花生..."
        value={specialRequirement}
        onChangeText={setSpecialRequirement}
        editable={!loading}
      />
      <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.submitBtnText}>{loading ? '生成中...' : (autoRecommend ? 'AI推荐菜品' : '生成食谱')}</Text>
      </TouchableOpacity>
    </View>
  );
}

function TakeoutModal({ visible, onClose }) {
  // 这里只做 mock，定位功能可用 expo-location 实现
  const mockRestaurants = [
    {
      name: "川味小馆",
      address: "美食街88号",
      dishes: [
        { name: "水煮鱼", tags: ["川菜", "辣", "高蛋白"], desc: "麻辣鲜香，鱼肉嫩滑" },
        { name: "宫保鸡丁", tags: ["川菜", "高蛋白"], desc: "经典川味，酸甜微辣" },
      ]
    },
    {
      name: "健康轻食店",
      address: "健康路66号",
      dishes: [
        { name: "鸡胸肉沙拉", tags: ["低脂", "高蛋白", "沙拉"], desc: "低脂高蛋白，适合减脂" },
        { name: "藜麦牛油果碗", tags: ["均衡", "高纤维"], desc: "营养均衡，口感丰富" },
      ]
    },
    {
      name: "粤味餐厅",
      address: "美食城1楼",
      dishes: [
        { name: "豉汁蒸排骨", tags: ["粤菜", "高蛋白"], desc: "鲜嫩多汁，经典粤味" },
        { name: "白灼虾", tags: ["粤菜", "低脂"], desc: "原汁原味，低脂健康" },
      ]
    },
  ];
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <Text style={{ fontSize: 24, color: '#888' }}>×</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>🍔 外卖推荐</Text>
          <ScrollView>
            {mockRestaurants.map(r => (
              <View key={r.name} style={styles.restaurantCard}>
                <Text style={styles.restaurantName}>🏠 {r.name}</Text>
                <Text style={styles.restaurantAddr}>{r.address}</Text>
                {r.dishes.map(d => (
                  <View key={d.name} style={styles.dishCard}>
                    <Text style={styles.dishName}>🍽️ {d.name}</Text>
                    <Text style={styles.dishDesc}>{d.desc}</Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>
                      {d.tags.map(t => (
                        <Text key={t} style={styles.dishTag}>{t}</Text>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export default function RecommendScreen() {
  const router = useRouter();
  const [ingredients, setIngredients] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedRecipeIdx, setSelectedRecipeIdx] = useState(null);
  const [loadingQuote, setLoadingQuote] = useState('');
  const quoteIntervalRef = useRef(null);
  const [detailTab, setDetailTab] = useState('buy');
  const [showTakeout, setShowTakeout] = useState(false);
  const [showInfoTip, setShowInfoTip] = useState(true); // 可用 AsyncStorage 持久化

  useEffect(() => {
    getToken().then(token => {
      if (!token) router.replace('/login');
    });
  }, []);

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

  const handleRecipeSubmit = async (ings, specialRequirement, clearSpecialRequirement) => {
    setIngredients(ings);
    setLoading(true);
    setError('');
    setResult(null);
    setSelectedRecipeIdx(null);
    try {
      const token = await getToken();
      // 这里建议补充用户画像信息
      const res = await fetch(`${API_BASE}/generateRecipe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : undefined },
        body: JSON.stringify({ ingredients: ings, specialRequirement })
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

  // 推荐详情
  const renderRecipeDetail = (recipe) => {
    const hasBuyTab = Array.isArray(recipe.needed_ingredients) && recipe.needed_ingredients.length > 0;
    return (
      <View style={styles.detailCard}>
        <TouchableOpacity onPress={() => { setSelectedRecipeIdx(null); setDetailTab('buy'); }}>
          <Text style={styles.backBtn}>&larr; 返回推荐列表</Text>
        </TouchableOpacity>
        <Text style={styles.detailTitle}>🍲 {recipe.title}</Text>
        <Text style={styles.detailComment}>{recipe.comment || recipe.evaluation || '暂无评价'}</Text>
        <View style={{ flexDirection: 'row', marginBottom: 12 }}>
          {hasBuyTab && (
            <TouchableOpacity style={[styles.tabBtn, detailTab === 'buy' ? styles.tabActive : styles.tabInactive]} onPress={() => setDetailTab('buy')}>
              <Text style={{ color: detailTab === 'buy' ? '#fff' : '#333' }}>🛒 菜品购买</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.tabBtn, detailTab === 'cook' || !hasBuyTab ? styles.tabActive : styles.tabInactive]} onPress={() => setDetailTab('cook')}>
            <Text style={{ color: detailTab === 'cook' || !hasBuyTab ? '#fff' : '#333' }}>👩‍🍳 做菜流程</Text>
          </TouchableOpacity>
        </View>
        {hasBuyTab && detailTab === 'buy' ? (
          <View>
            <Text style={styles.buyTitle}>需要购买的食材：</Text>
            {recipe.needed_ingredients.length > 0 ? recipe.needed_ingredients.map((item, i) => (
              <Text key={i} style={styles.buyItem}>• {item}</Text>
            )) : <Text>无</Text>}
          </View>
        ) : (
          <View>
            <Text style={styles.calories}>热量：{recipe.calories || '未知'} kcal</Text>
            <Text style={styles.stepTitle}>步骤：</Text>
            {Array.isArray(recipe.steps) ? recipe.steps.map((s, i) => (
              <Text key={i} style={styles.stepItem}>{i + 1}. {s}</Text>
            )) : <Text style={styles.stepItem}>{recipe.steps}</Text>}
          </View>
        )}
      </View>
    );
  };

  // 推荐列表
  const renderRecipeList = () => (
    <View style={styles.listCard}>
      <Text style={styles.recommendReason}>🍽️ 推荐理由：{result.recommendation_reason || result.raw || '无'}</Text>
      <Text style={styles.recommendTitle}>推荐菜品：</Text>
      {result.recipes && result.recipes.length > 0 ? result.recipes.map((r, idx) => (
        <TouchableOpacity key={idx} style={styles.recipeItem} onPress={() => setSelectedRecipeIdx(idx)}>
          <Text style={styles.recipeName}>🥗 {r.title}</Text>
          <Text style={styles.recipeComment}>{r.comment || r.evaluation || '暂无评价'}</Text>
        </TouchableOpacity>
      )) : <Text>无推荐食谱</Text>}
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.page}>
      {/* 顶部完善信息提醒 */}
      {showInfoTip && (
        <View style={styles.infoTip}>
          <Text style={{ color: '#b45309', fontSize: 14 }}>请完善个人信息以获得更精准推荐！</Text>
          <TouchableOpacity style={styles.infoBtn} onPress={() => { setShowInfoTip(false); router.push('/profile'); }}>
            <Text style={{ color: '#fff' }}>去完善</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.infoSkip} onPress={() => setShowInfoTip(false)}>
            <Text style={{ color: '#888' }}>跳过</Text>
          </TouchableOpacity>
        </View>
      )}
      <RecipeCard onSubmit={handleRecipeSubmit} loading={loading} />
      <TouchableOpacity style={styles.takeoutBtn} onPress={() => setShowTakeout(true)}>
        <Text style={styles.takeoutBtnText}>不想自己做了！</Text>
      </TouchableOpacity>
      <View style={styles.resultCard}>
        <Text style={styles.resultTitle}>🍽️ 美食推荐</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {loading && (
          <View>
            <Text style={styles.loadingText}>🎰 生成中...</Text>
            <Text style={styles.loadingQuote}>{loadingQuote}</Text>
          </View>
        )}
        {result && result.quote && (
          <View style={{ marginVertical: 16 }}>
            <Text style={styles.quote}>“{result.quote}”</Text>
          </View>
        )}
        {result && result.recipes && result.recipes.length > 0 ? (
          selectedRecipeIdx === null
            ? renderRecipeList()
            : renderRecipeDetail(result.recipes[selectedRecipeIdx])
        ) : !loading ? (
          <View style={{ alignItems: 'center', marginTop: 32 }}>
            <Text style={{ color: '#bbb', fontSize: 16 }}>请先输入食材，或点击“AI推荐菜品”</Text>
            <Text style={{ color: '#eee', fontSize: 12, marginTop: 8 }}>这里会为你展示个性化美食推荐</Text>
          </View>
        ) : null}
      </View>
      <TakeoutModal visible={showTakeout} onClose={() => setShowTakeout(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, backgroundColor: '#fff' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 16, elevation: 2 },
  cardTitle: { fontSize: 22, fontWeight: 'bold', color: '#ec4899', marginBottom: 12 },
  label: { fontSize: 14, color: '#333', marginRight: 8 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 20, padding: 10, marginBottom: 8, fontSize: 15, backgroundColor: '#fff' },
  tip: { fontSize: 12, color: '#f59e42', marginBottom: 4 },
  toggleBtn: { marginLeft: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  toggleActive: { backgroundColor: '#f59e42', borderColor: '#f59e42' },
  toggleInactive: { backgroundColor: '#e0f2fe', borderColor: '#bae6fd' },
  submitBtn: { backgroundColor: '#ec4899', borderRadius: 20, padding: 12, alignItems: 'center', marginTop: 12 },
  submitBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  takeoutBtn: { backgroundColor: '#f59e42', borderRadius: 20, padding: 14, alignItems: 'center', marginBottom: 16 },
  takeoutBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  resultCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, elevation: 2, marginBottom: 24 },
  resultTitle: { fontSize: 22, fontWeight: 'bold', color: '#ec4899', textAlign: 'center', marginBottom: 12 },
  error: { color: 'red', marginBottom: 8 },
  loadingText: { color: '#ec4899', fontWeight: 'bold', fontSize: 18, marginBottom: 8 },
  loadingQuote: { color: '#16a34a', fontStyle: 'italic', fontSize: 16 },
  quote: { fontSize: 22, color: '#16a34a', fontWeight: 'bold', textAlign: 'center', marginVertical: 8 },
  listCard: { backgroundColor: '#fef9c3', borderRadius: 12, padding: 16, marginBottom: 12 },
  recommendReason: { fontSize: 16, color: '#b45309', marginBottom: 8 },
  recommendTitle: { fontSize: 18, color: '#ec4899', fontWeight: 'bold', marginBottom: 8 },
  recipeItem: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8, elevation: 1 },
  recipeName: { fontSize: 16, fontWeight: 'bold', color: '#ec4899' },
  recipeComment: { color: '#666', fontSize: 14 },
  detailCard: { backgroundColor: '#f1f5f9', borderRadius: 16, padding: 20, marginBottom: 16 },
  backBtn: { color: '#38bdf8', marginBottom: 8, fontSize: 15 },
  detailTitle: { fontSize: 22, fontWeight: 'bold', color: '#ec4899', marginBottom: 8 },
  detailComment: { color: '#333', fontSize: 16, marginBottom: 8 },
  tabBtn: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginRight: 8 },
  tabActive: { backgroundColor: '#38bdf8' },
  tabInactive: { backgroundColor: '#e5e7eb' },
  buyTitle: { color: '#38bdf8', fontWeight: 'bold', marginTop: 8, marginBottom: 4 },
  buyItem: { color: '#333', fontSize: 15, marginLeft: 8 },
  calories: { color: '#16a34a', fontWeight: 'bold', marginTop: 8 },
  stepTitle: { color: '#16a34a', fontWeight: 'bold', marginTop: 8 },
  stepItem: { color: '#333', fontSize: 15, marginLeft: 8, marginBottom: 2 },
  infoTip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fef9c3', borderLeftWidth: 4, borderLeftColor: '#f59e42', padding: 10, borderRadius: 10, marginBottom: 12 },
  infoBtn: { backgroundColor: '#38bdf8', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, marginLeft: 8 },
  infoSkip: { marginLeft: 8, paddingHorizontal: 8, paddingVertical: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20, width: 340, maxHeight: '80%' },
  modalClose: { position: 'absolute', right: 12, top: 8, zIndex: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#f59e42', marginBottom: 12, textAlign: 'center' },
  restaurantCard: { backgroundColor: '#fef9c3', borderRadius: 12, padding: 12, marginBottom: 12 },
  restaurantName: { fontWeight: 'bold', color: '#b45309', fontSize: 16 },
  restaurantAddr: { color: '#666', fontSize: 13, marginBottom: 4 },
  dishCard: { backgroundColor: '#fff', borderRadius: 8, padding: 8, marginTop: 4 },
  dishName: { color: '#ec4899', fontWeight: 'bold' },
  dishDesc: { color: '#666', fontSize: 13 },
  dishTag: { backgroundColor: '#f9a8d4', color: '#fff', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, fontSize: 12, marginRight: 4, marginTop: 2 }
});