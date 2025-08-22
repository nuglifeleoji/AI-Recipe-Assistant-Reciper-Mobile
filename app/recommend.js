import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { useRef, useState } from 'react';
import { Animated, Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const API_BASE = __DEV__ ? 'http://localhost:3001' : 'https://your-production-api.com';
const { width: screenWidth } = Dimensions.get('window');

// AI Recipe Generation Loading Animation Component
function MagicLoadingAnimation() {
  const spinValue = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    // Create continuous rotation and scaling animation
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

  // Inspirational quotes about food and cooking
  const quotes = [
    "美食是生活的艺术，每一道菜都是爱的表达", // Food is the art of life, every dish is an expression of love
    "烹饪是一门科学，更是一门艺术", // Cooking is a science, and even more an art
    "好的食材是美味的基础，用心烹饪是美味的灵魂", // Good ingredients are the foundation of deliciousness, cooking with heart is its soul
    "食物不仅是营养，更是文化的传承", // Food is not only nutrition, but also cultural heritage
    "每一餐都是对生活的热爱" // Every meal is a love for life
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

// Takeout Recommendation Modal Component
function TakeoutModal({ visible, onClose }) {
  if (!visible) return null;

  // Mock restaurant data for demonstration
  const mockRestaurants = [
    {
      name: "川味小馆", // Sichuan Restaurant
      address: "美食街88号", // Food Street No.88
      distance: "0.8km",
      dishes: [
        { name: "水煮鱼", tags: ["川菜", "辣", "高蛋白"], desc: "麻辣鲜香，鱼肉嫩滑" }, // Boiled fish - spicy and tender
        { name: "宫保鸡丁", tags: ["川菜", "高蛋白"], desc: "经典川味，酸甜微辣" }, // Kung Pao Chicken - classic Sichuan flavor
      ]
    },
    {
      name: "健康轻食店", // Healthy Light Meals
      address: "健康路66号", // Health Road No.66
      distance: "1.2km",
      dishes: [
        { name: "鸡胸肉沙拉", tags: ["低脂", "高蛋白", "沙拉"], desc: "低脂高蛋白，适合减脂" }, // Chicken breast salad - low fat, high protein
        { name: "藜麦牛油果碗", tags: ["均衡", "高纤维"], desc: "营养均衡，口感丰富" }, // Quinoa avocado bowl - balanced nutrition
      ]
    },
  ];

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>🍔 外卖推荐</Text>
          <TouchableOpacity 
            style={styles.modalCloseBtn} 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onClose();
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.modalCloseText}>×</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
          {mockRestaurants.map((restaurant, index) => (
            <View key={index} style={styles.restaurantCard}>
              <View style={styles.restaurantHeader}>
                <Text style={styles.restaurantName}>🏠 {restaurant.name}</Text>
                <Text style={styles.restaurantDistance}>{restaurant.distance}</Text>
              </View>
              <Text style={styles.restaurantAddress}>{restaurant.address}</Text>
              
              {restaurant.dishes.map((dish, dishIndex) => (
                <View key={dishIndex} style={styles.dishCard}>
                  <Text style={styles.dishName}>🍽️ {dish.name}</Text>
                  <Text style={styles.dishDesc}>{dish.desc}</Text>
                  <View style={styles.dishTags}>
                    {dish.tags.map((tag, tagIndex) => (
                      <View key={tagIndex} style={styles.tag}>
                        <Text style={styles.tagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

// Main Recipe Recommendation Screen Component
export default function RecommendScreen() {
  // State management for recipe recommendation functionality
  const [ingredients, setIngredients] = useState(''); // User input ingredients
  const [autoRecommend, setAutoRecommend] = useState(false); // Toggle for auto-recommendation mode
  const [lastIngredients, setLastIngredients] = useState(''); // Store previous ingredients when toggling
  const [specialRequirement, setSpecialRequirement] = useState(''); // User's special dietary requirements
  const [loading, setLoading] = useState(false); // Loading state for API calls
  const [recipes, setRecipes] = useState([]); // Generated recipe recommendations
  const [showTakeoutModal, setShowTakeoutModal] = useState(false); // Takeout modal visibility
  const [selectedRecipe, setSelectedRecipe] = useState(null); // Currently selected recipe for detail view
  const [detailTab, setDetailTab] = useState('cook'); // Active tab in recipe detail view
  const [error, setError] = useState(''); // Error message display
  const [recommendationReason, setRecommendationReason] = useState(''); // AI explanation for recommendations

  // Toggle between manual ingredient input and auto-recommendation mode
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

  // Submit recipe generation request to backend API
  const handleSubmit = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setError('');
    setLoading(true);
    setSelectedRecipe(null);
    
    try {
      // Get authentication token from local storage
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setError('Please login first');
        setLoading(false);
        return;
      }

      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      // Prepare request body based on mode (manual ingredients vs auto-recommendation)
      const requestBody = {
        ingredients: autoRecommend ? [] : ingredients.split(/[，,\s]+/).filter(Boolean),
        specialRequirement: specialRequirement || (autoRecommend ? 'Recommend some nutritionally balanced home-style dishes' : '')
      };

      const response = await fetch(`${API_BASE}/generateRecipe`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(requestBody),
      });
      
      if (response.status === 401) {
        setError('Login expired, please login again');
        setLoading(false);
        return;
      }
      
      if (response.ok) {
        const data = await response.json();
        setRecipes(data.recipes || []);
        setRecommendationReason(data.recommendation_reason || data.raw || 'Nutritionally balanced with great taste!');
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Recipe generation failed');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Network request failed, please check your connection');
    } finally {
      setLoading(false);
      setSpecialRequirement('');
    }
  };

  // Render detailed recipe view with cooking instructions and ingredients
  const renderRecipeDetail = (recipe) => {
    const hasIngredients = recipe.needed_ingredients && recipe.needed_ingredients.length > 0;
    
    return (
      <View style={styles.recipeDetail}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setSelectedRecipe(null);
            setDetailTab('cook');
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.backButtonText}>← Back to Recommendations</Text>
        </TouchableOpacity>
        
        <Text style={styles.recipeDetailTitle}>🍲 {recipe.title || recipe.name}</Text>
        <Text style={styles.recipeDetailComment}>{recipe.comment || recipe.evaluation || '暂无评价'}</Text>
        
        <View style={styles.tabContainer}>
          {hasIngredients && (
            <TouchableOpacity 
              style={[styles.tab, detailTab === 'buy' && styles.activeTab]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setDetailTab('buy');
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, detailTab === 'buy' && styles.activeTabText]}>🛒 菜品购买</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={[styles.tab, detailTab === 'cook' && styles.activeTab]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setDetailTab('cook');
            }}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, detailTab === 'cook' && styles.activeTabText]}>👩‍🍳 做菜流程</Text>
          </TouchableOpacity>
        </View>
        
        {hasIngredients && detailTab === 'buy' ? (
          <View style={styles.tabContent}>
            <Text style={styles.tabContentTitle}>需要购买的食材：</Text>
            {recipe.needed_ingredients.map((item, index) => (
              <Text key={index} style={styles.ingredientItem}>• {item}</Text>
            ))}
          </View>
        ) : (
          <View style={styles.tabContent}>
            <Text style={styles.tabContentTitle}>热量：{recipe.calories || '未知'} kcal</Text>
            <Text style={styles.tabContentTitle}>步骤：</Text>
            {Array.isArray(recipe.steps) ? 
              recipe.steps.map((step, index) => (
                <Text key={index} style={styles.stepItem}>{index + 1}. {step}</Text>
              )) : (
                <Text style={styles.stepItem}>• {recipe.steps}</Text>
              )
            }
          </View>
        )}
      </View>
    );
  };

  const renderRecipeList = () => (
    <View style={styles.recipeList}>
      <View style={styles.recommendationReason}>
        <Text style={styles.recommendationReasonText}>{recommendationReason}</Text>
      </View>
      
      <Text style={styles.recipeListTitle}>推荐菜品：</Text>
      
      {recipes.map((recipe, index) => (
        <TouchableOpacity
          key={index}
          style={styles.recipeCard}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setSelectedRecipe(recipe);
          }}
          activeOpacity={0.8}
        >
          <View style={styles.recipeCardContent}>
            <Text style={styles.recipeCardTitle}>🥗 {recipe.title || recipe.name}</Text>
            <Text style={styles.recipeCardComment}>{recipe.comment || recipe.evaluation || '暂无评价'}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.containerContent}>
      {/* Reciper标题 */}
      <View style={styles.headerSection}>
        <Text style={styles.artisticTitle}>ℜ𝔢𝔠𝔦𝔭𝔢𝔯</Text>
        <Text style={styles.subtitle}>您的个性化食谱助手</Text>
      </View>
      
      {/* 食材输入区域 */}
      <View style={styles.inputSection}>
                <View style={styles.inputHeader}>
          <View style={styles.titleRow}>
            <Text style={styles.inputTitle}>🍳食材输入</Text>
            <TouchableOpacity 
              style={[styles.toggleBtn, autoRecommend ? styles.toggleBtnActive : null]} 
              onPress={handleToggle}
              activeOpacity={0.8}
            >
              <Text style={autoRecommend ? styles.toggleBtnTextActive : styles.toggleBtnText}>
                {autoRecommend ? '自定义食材' : '还没想好？'}
              </Text>
            </TouchableOpacity>
          </View>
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
        
        
        
        <View style={styles.specialContainer}>
          <Text style={styles.inputLabel}>特别要求？</Text>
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
              {loading ? '生成中...' : '👨‍🍳 大厨出手'}
            </Text>
        </TouchableOpacity>
      </View>

                    <View style={styles.takeoutContainer}>
        <TouchableOpacity 
          style={styles.takeoutBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setShowTakeoutModal(true);
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.takeoutBtnText}>😤</Text>
        </TouchableOpacity>
      </View>

      {/* 美食推荐区域 */}
      <View style={styles.recommendSection}>
        <View style={styles.recommendHeader}>
          <Text style={styles.recommendTitle}>🍽️ 美食推荐</Text>
        </View>
        
        <View style={styles.recommendContent}>
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          
          {loading && (
            <View style={styles.loadingSection}>
              <MagicLoadingAnimation />
            </View>
          )}
          
          {!loading && recipes.length > 0 ? (
            selectedRecipe ? renderRecipeDetail(selectedRecipe) : renderRecipeList()
          ) : !loading && (ingredients || autoRecommend) && !error ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>暂无相关食谱</Text>
            </View>
          ) : !loading ? (
            <View style={styles.initialState}>
              <Text style={styles.initialStateText}>请在上方输入食材，或点击"AI推荐菜品"</Text>
              <Text style={styles.initialStateSubtext}>这里会为你展示个性化美食推荐</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* 外卖模态框 */}
      <TakeoutModal 
        visible={showTakeoutModal} 
        onClose={() => setShowTakeoutModal(false)} 
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  containerContent: {
    padding: 20,
    gap: 20,
  },
  recommendSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
    paddingTop: 8,
    paddingBottom: 20,
  },
  recommendHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#F7FAFC',
  },
  artisticTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1C1C1E',
    textAlign: 'center',
    fontFamily: 'Poppins-SemiBold',
    letterSpacing: 0.5,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#718096',
    textAlign: 'center',
    marginTop: 8,
  },
  recommendTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
    textAlign: 'left',
  },
  recommendContent: {
    padding: 20,
  },
  inputSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  inputHeader: {
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  inputIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  inputTitle: {
    fontSize: 18,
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
    marginTop: 8,
  },
  submitBtn: {
    backgroundColor: '#4A5568',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#4A5568',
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
  takeoutContainer: {
    alignItems: 'flex-start',
    marginTop: -40,
  },
  takeoutBtn: {
    backgroundColor: '#E53E3E',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 20,
    shadowColor: '#E53E3E',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  takeoutBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 24,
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
  recommendationReason: {
    marginBottom: 20,
  },
  recommendationReasonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    lineHeight: 22,
  },
  recipeListTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 16,
  },
  recipeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  recipeCardContent: {
    gap: 8,
  },
  recipeCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
  },
  recipeCardComment: {
    fontSize: 14,
    color: '#718096',
    lineHeight: 20,
  },
  recipeDetail: {
    gap: 16,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  backButtonText: {
    color: '#4299E1',
    fontSize: 14,
    fontWeight: '600',
  },
  recipeDetailTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 8,
  },
  recipeDetailComment: {
    fontSize: 16,
    color: '#4A5568',
    lineHeight: 22,
    marginBottom: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F7FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeTab: {
    backgroundColor: '#4299E1',
    borderColor: '#4299E1',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  tabContent: {
    gap: 12,
  },
  tabContentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
  },
  ingredientItem: {
    fontSize: 14,
    color: '#4A5568',
    lineHeight: 20,
  },
  stepItem: {
    fontSize: 14,
    color: '#4A5568',
    lineHeight: 20,
    marginBottom: 4,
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
  initialState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  initialStateText: {
    color: '#A0AEC0',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  initialStateSubtext: {
    color: '#CBD5E0',
    fontSize: 14,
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
    width: screenWidth * 0.9,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3748',
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F7FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 20,
    color: '#4A5568',
    fontWeight: '600',
  },
  modalScroll: {
    padding: 20,
  },
  restaurantCard: {
    backgroundColor: '#FEF5E7',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F6AD55',
  },
  restaurantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#C05621',
  },
  restaurantDistance: {
    fontSize: 12,
    color: '#718096',
  },
  restaurantAddress: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 12,
  },
  dishCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  dishName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 4,
  },
  dishDesc: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 8,
  },
  dishTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  tag: {
    backgroundColor: '#FED7D7',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: 10,
    color: '#C53030',
    fontWeight: '600',
  },
});