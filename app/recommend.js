import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_BASE = 'http://30.201.212.95:3001';

// AI生成动画组件
function MagicLoadingAnimation() {
  const spinValue = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(scaleValue, {
          toValue: 1.1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(scaleValue, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const quotes = [
    "美食是生活的艺术，每一道菜都是爱的表达",
    "烹饪是一门科学，更是一门艺术",
    "好的食材是美味的基础，用心烹饪是美味的灵魂",
    "食物不仅是营养，更是文化的传承",
    "每一餐都是对生活的热爱"
  ];

  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

  return (
    <View style={styles.magicContainer}>
      <Animated.View
        style={[
          styles.magicIcon,
          {
            transform: [{ rotate: spin }, { scale: scaleValue }],
          },
        ]}
      >
        <Text style={styles.magicEmoji}>✨</Text>
      </Animated.View>
      <Text style={styles.magicText}>这项魔法还需要一些时间...</Text>
      <Text style={styles.quoteText}>{randomQuote}</Text>
    </View>
  );
}

export default function RecommendScreen() {
  const [ingredients, setIngredients] = useState('');
  const [autoRecommend, setAutoRecommend] = useState(false);
  const [lastIngredients, setLastIngredients] = useState('');
  const [specialRequirement, setSpecialRequirement] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState([]);
  const [showTakeoutModal, setShowTakeoutModal] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [error, setError] = useState('');

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!autoRecommend) {
      setLastIngredients(ingredients);
      setIngredients('');
      setAutoRecommend(true);
    } else {
      setIngredients(lastIngredients);
      setAutoRecommend(false);
    }
  };

  const handleSubmit = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setError('');
    setLoading(true);
    
    try {
      // 获取用户token
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setError('请先登录');
        setLoading(false);
        return;
      }

      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      if (autoRecommend) {
        // AI自动推荐模式
        const response = await fetch(`${API_BASE}/generateRecipe`, {
          method: 'POST',
          headers: headers,
          body: JSON.stringify({ 
            ingredients: [], 
            specialRequirement: specialRequirement || '推荐一些营养均衡的家常菜'
          }),
        });
        
        if (response.status === 401) {
          setError('登录已过期，请重新登录');
          setLoading(false);
          return;
        }
        
        if (response.ok) {
          const data = await response.json();
          setRecipes(data.recipes || []);
        } else {
          const errorData = await response.json();
          setError(errorData.error || '生成食谱失败');
        }
      } else {
        // 自定义食材模式
        if (!ingredients.trim()) {
          setError('请输入食材');
          setLoading(false);
          return;
        }
        
        const response = await fetch(`${API_BASE}/generateRecipe`, {
          method: 'POST',
          headers: headers,
          body: JSON.stringify({ 
            ingredients: ingredients.split(/[，,\s]+/).filter(Boolean),
            specialRequirement: specialRequirement
          }),
        });
        
        if (response.status === 401) {
          setError('登录已过期，请重新登录');
          setLoading(false);
          return;
        }
        
        if (response.ok) {
          const data = await response.json();
          setRecipes(data.recipes || []);
        } else {
          const errorData = await response.json();
          setError(errorData.error || '生成食谱失败');
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setError('网络请求失败，请检查网络连接');
    } finally {
      setLoading(false);
      setSpecialRequirement('');
    }
  };

  const renderRecipeDetail = (recipe) => {
    return (
      <View style={styles.recipeDetail}>
        <View style={styles.recipeHeader}>
          <Text style={styles.recipeTitle}>{recipe.title || recipe.name}</Text>
          <Text style={styles.recipeCalories}>{recipe.calories || '未知'} kcal</Text>
        </View>
        
        <View style={styles.recipeContent}>
          <View style={styles.recipeSection}>
            <Text style={styles.sectionTitle}>食材</Text>
            <Text style={styles.ingredientsText}>
              {Array.isArray(recipe.ingredients) ? recipe.ingredients.join('、') : recipe.ingredients}
            </Text>
          </View>
          
          <View style={styles.recipeSection}>
            <Text style={styles.sectionTitle}>步骤</Text>
            {Array.isArray(recipe.steps) ? recipe.steps.map((step, index) => (
              <Text key={index} style={styles.stepText}>{index + 1}. {step}</Text>
            )) : (
              <Text style={styles.stepText}>• {recipe.steps}</Text>
            )}
          </View>
          
          <View style={styles.recipeSection}>
            <Text style={styles.sectionTitle}>推荐理由</Text>
            <Text style={styles.reasonText}>
              {recipe.comment || recipe.evaluation || recipe.reason || '营养均衡，口感丰富！'}
            </Text>
          </View>
        </View>
        
        <View style={styles.recipeActions}>
          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              // 收藏功能
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.actionBtnText}>收藏</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionBtn, styles.primaryBtn]} 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              // 开始烹饪功能
            }}
            activeOpacity={0.8}
          >
            <Text style={[styles.actionBtnText, styles.primaryBtnText]}>开始烹饪</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={styles.contentContainer}>
        {/* 艺术字标题 */}
        <View style={styles.headerSection}>
          <Text style={styles.artisticTitle}>Reciper</Text>
        </View>

        {/* 食材输入 */}
        <View style={styles.inputSection}>
          <View style={styles.inputHeader}>
            <Text style={styles.inputIcon}>🍳</Text>
            <Text style={styles.inputTitle}>食材输入</Text>
          </View>
          
          <View style={styles.toggleContainer}>
            <Text style={styles.inputLabel}>食材（用逗号或空格分隔）</Text>
            <TouchableOpacity 
              style={[styles.toggleBtn, autoRecommend ? styles.toggleBtnActive : null]} 
              onPress={handleToggle}
              activeOpacity={0.8}
            >
              <Text style={autoRecommend ? styles.toggleBtnTextActive : styles.toggleBtnText}>
                {autoRecommend ? '切换到自定义食材' : '还没想好买啥吃啥？'}
              </Text>
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={styles.input}
            value={ingredients}
            onChangeText={text => { setIngredients(text); setAutoRecommend(false); }}
            placeholder="如：鸡胸肉, 西兰花, 胡萝卜"
            placeholderTextColor="#A0AEC0"
            multiline
            numberOfLines={3}
            editable={!autoRecommend}
          />
          
          {autoRecommend && <Text style={styles.autoTip}>当前为AI自动推荐模式</Text>}
          
          <View style={styles.specialContainer}>
            <Text style={styles.inputLabel}>本次推荐有特别要求吗？</Text>
            <TextInput
              style={styles.input}
              placeholder="如：低脂、无辣、适合孕妇、要快手、不要花生..."
              placeholderTextColor="#A0AEC0"
              value={specialRequirement}
              onChangeText={setSpecialRequirement}
              editable={!loading}
            />
          </View>
          
          <TouchableOpacity 
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.submitBtnText}>
              {loading ? '生成中...' : (autoRecommend ? 'AI推荐菜品' : '生成食谱')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 错误提示 */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* 加载动画 */}
        {loading && (
          <View style={styles.loadingSection}>
            <MagicLoadingAnimation />
          </View>
        )}

        {/* 食谱列表 */}
        {!loading && recipes.length > 0 && (
          <View style={styles.recipesSection}>
            <Text style={styles.sectionTitle}>推荐食谱</Text>
            {recipes.map((recipe, index) => (
              <TouchableOpacity
                key={index}
                style={styles.recipeItem}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedRecipe(selectedRecipe === recipe ? null : recipe);
                }}
                activeOpacity={0.8}
              >
                <View style={styles.recipeCard}>
                  <View style={styles.recipeCardHeader}>
                    <Text style={styles.recipeCardIcon}>🍽️</Text>
                    <Text style={styles.recipeCardTitle}>{recipe.title || recipe.name}</Text>
                  </View>
                  <Text style={styles.recipeCardCalories}>{recipe.calories || '未知'} kcal</Text>
                  <Text style={styles.recipeCardIngredients}>
                    {Array.isArray(recipe.ingredients) ? 
                      recipe.ingredients.slice(0, 3).join('、') + (recipe.ingredients.length > 3 ? '...' : '') :
                      recipe.ingredients
                    }
                  </Text>
                </View>
                {selectedRecipe === recipe && renderRecipeDetail(recipe)}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* 空状态 */}
        {!loading && recipes.length === 0 && (ingredients || autoRecommend) && !error && (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>暂无相关食谱</Text>
          </View>
        )}

        {/* 外卖模态框 */}
        {showTakeoutModal && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>外卖推荐</Text>
              <Text style={styles.modalText}>根据您的食材，推荐以下外卖：</Text>
              <TouchableOpacity 
                style={styles.modalCloseBtn} 
                onPress={() => setShowTakeoutModal(false)}
                onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCloseText}>关闭</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  artisticTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    textAlign: 'center',
    fontFamily: 'Poppins-SemiBold',
    letterSpacing: 0.5,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  inputSection: {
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
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  inputIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  inputTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3748',
  },
  toggleContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    color: '#4A5568',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  toggleBtn: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  toggleBtnActive: {
    backgroundColor: '#4299E1',
    borderColor: '#4299E1',
  },
  toggleBtnText: {
    color: '#4A5568',
    fontWeight: '600',
    fontSize: 13,
  },
  toggleBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  autoTip: {
    color: '#4299E1',
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: '#2D3748',
    backgroundColor: '#FFFFFF',
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  specialContainer: {
    marginTop: 16,
  },
  submitBtn: {
    backgroundColor: '#4299E1',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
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
    fontSize: 16,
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
    textAlign: 'center',
  },
  loadingSection: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  magicContainer: {
    alignItems: 'center',
    padding: 32,
  },
  magicIcon: {
    marginBottom: 16,
  },
  magicEmoji: {
    fontSize: 48,
  },
  magicText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 12,
    textAlign: 'center',
  },
  quoteText: {
    fontSize: 14,
    color: '#718096',
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  recipesSection: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 16,
  },
  recipeItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  recipeCard: {
    padding: 20,
  },
  recipeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  recipeCardIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  recipeCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
    flex: 1,
  },
  recipeCardCalories: {
    fontSize: 14,
    color: '#F6AD55',
    fontWeight: '600',
    marginBottom: 8,
  },
  recipeCardIngredients: {
    fontSize: 14,
    color: '#718096',
    lineHeight: 20,
  },
  recipeDetail: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    padding: 20,
  },
  recipeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recipeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3748',
    flex: 1,
  },
  recipeCalories: {
    fontSize: 16,
    color: '#F6AD55',
    fontWeight: '600',
  },
  recipeContent: {
    gap: 16,
  },
  recipeSection: {
    gap: 8,
  },
  ingredientsText: {
    fontSize: 14,
    color: '#4A5568',
    lineHeight: 20,
  },
  stepText: {
    fontSize: 14,
    color: '#4A5568',
    lineHeight: 20,
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 14,
    color: '#4A5568',
    lineHeight: 20,
  },
  recipeActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  actionBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  primaryBtn: {
    backgroundColor: '#48BB78',
    borderColor: '#48BB78',
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
  },
  primaryBtnText: {
    color: '#FFFFFF',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#A0AEC0',
    fontSize: 16,
    textAlign: 'center',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    margin: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 16,
  },
  modalText: {
    fontSize: 16,
    color: '#4A5568',
    marginBottom: 20,
  },
  modalCloseBtn: {
    backgroundColor: '#E53E3E',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});