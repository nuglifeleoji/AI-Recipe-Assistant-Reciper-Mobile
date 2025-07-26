import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { ImageBackground, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const GOAL_TAGS = [
  '减脂', '增肌', '控糖', '低盐', '养胃', '健脑', '护肝', '抗炎', '控血压', '降胆固醇', '素食', '低碳', '地中海饮食', '孕期营养', '儿童成长', '老年健康', '运动补给', '抗氧化', '护眼', '助眠', '健骨', '控体重', '控油', '控热量', '控胆固醇', '控嘌呤', '控乳糖', '控麸质', '均衡饮食', '快手便捷', '高蛋白', '高纤维', '高能量', '清淡口味', '养生保健'
];

const STYLE_TAGS = [
  '粤菜', '川菜', '湘菜', '鲁菜', '闽菜', '浙菜', '苏菜', '徽菜', '东北菜', '西北菜', '云南菜', '新疆菜', '港式', '台式', '日料', '韩餐', '东南亚', '意大利', '法餐', '美式', '烧烤', '火锅', '快餐', '素食', '清真', '家常', '甜品', '汤羹', '小吃', '面食', '海鲜', '烧腊', '卤味', '烘焙', '饮品', '咖啡', '茶饮'
];

export default function ProfileScreen() {
  const [profile, setProfile] = useState({
    nickname: '',
    allergies: [],
    favoriteDishes: [],
    goalTags: [],
    age: '',
    gender: '',
    height: '',
    weight: '',
    exercise: '',
    preference: '',
    cookingPreference: ''
  });
  const [goalTagOpen, setGoalTagOpen] = useState(false);
  const [goalSaved, setGoalSaved] = useState(false);
  const [styleTagOpen, setStyleTagOpen] = useState(false);
  const [styleInput, setStyleInput] = useState('');

  const handleGoalTag = tag => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setProfile(p => {
      const arr = Array.isArray(p.goalTags) ? [...p.goalTags] : [];
      if (arr.includes(tag)) return { ...p, goalTags: arr.filter(t => t !== tag) };
      return { ...p, goalTags: [...arr, tag] };
    });
  };

  const handleStyleTag = tag => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setProfile(p => {
      const arr = Array.isArray(p.preference) ? [...p.preference] : (p.preference ? [p.preference] : []);
      if (arr.includes(tag)) return { ...p, preference: arr.filter(t => t !== tag) };
      return { ...p, preference: [...arr, tag] };
    });
  };
  
  const handleStyleInputAdd = () => {
    if (styleInput.trim()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setProfile(p => {
        const arr = Array.isArray(p.preference) ? [...p.preference] : (p.preference ? [p.preference] : []);
        if (!arr.includes(styleInput.trim())) return { ...p, preference: [...arr, styleInput.trim()] };
        return p;
      });
      setStyleInput('');
    }
  };

  const handleProfileSave = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
    setGoalSaved(true);
    setTimeout(() => setGoalSaved(false), 1500);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.contentContainer}>
        <View style={styles.headerSection}>
          <ImageBackground 
            source={require('../assets/images/dessert-bg.png')} 
            style={styles.headerBackground}
            imageStyle={styles.backgroundImageStyle}
          >
            <View style={styles.backgroundOverlay} />
          </ImageBackground>
          <Text style={styles.title}>我的饮食画像</Text>
          <Text style={styles.subtitle}>完善信息获得更精准推荐</Text>
        </View>

      {/* 个人信息字段 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>基本信息</Text>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>昵称</Text>
        <View style={styles.inputArea}>
          <TextInput 
            style={styles.cleanInput} 
            value={profile.nickname} 
            onChangeText={v => setProfile(p => ({ ...p, nickname: v }))} 
            placeholder="请输入昵称" 
            placeholderTextColor="#A0AEC0"
          />
        </View>
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>年龄</Text>
        <View style={styles.inputArea}>
          <TextInput 
            style={styles.cleanInput} 
            value={profile.age} 
            onChangeText={v => setProfile(p => ({ ...p, age: v }))} 
            placeholder="年龄" 
            keyboardType="numeric"
            placeholderTextColor="#A0AEC0"
          />
        </View>
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>性别</Text>
        <View style={styles.inputArea}>
          <TextInput 
            style={styles.cleanInput} 
            value={profile.gender} 
            onChangeText={v => setProfile(p => ({ ...p, gender: v }))} 
            placeholder="男/女/其他" 
            placeholderTextColor="#A0AEC0"
          />
        </View>
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>身高(cm)</Text>
        <View style={styles.inputArea}>
          <TextInput 
            style={styles.cleanInput} 
            value={profile.height} 
            onChangeText={v => setProfile(p => ({ ...p, height: v }))} 
            placeholder="身高" 
            keyboardType="numeric"
            placeholderTextColor="#A0AEC0"
          />
        </View>
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>体重(kg)</Text>
        <View style={styles.inputArea}>
          <TextInput 
            style={styles.cleanInput} 
            value={profile.weight} 
            onChangeText={v => setProfile(p => ({ ...p, weight: v }))} 
            placeholder="体重" 
            keyboardType="numeric"
            placeholderTextColor="#A0AEC0"
          />
        </View>
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>每周运动次数</Text>
        <View style={styles.inputArea}>
          <TextInput 
            style={styles.cleanInput} 
            value={profile.exercise} 
            onChangeText={v => setProfile(p => ({ ...p, exercise: v }))} 
            placeholder="如：3" 
            keyboardType="numeric"
            placeholderTextColor="#A0AEC0"
          />
        </View>
      </View>
    </View>

      {/* 健康目标标签多选（下拉弹窗） */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>健康目标</Text>
          <TouchableOpacity 
            style={styles.dropdownBtn} 
            onPress={() => {
              setGoalTagOpen(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            activeOpacity={0.8}
          >
          <Text style={styles.dropdownText} numberOfLines={1}>
            {Array.isArray(profile.goalTags) && profile.goalTags.length > 0
              ? profile.goalTags.join('、')
              : '请选择健康目标'}
          </Text>
          <Text style={styles.arrow}>{goalTagOpen ? '▲' : '▼'}</Text>
        </TouchableOpacity>
        <Modal visible={goalTagOpen} transparent animationType="fade" onRequestClose={() => setGoalTagOpen(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
                <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>选择健康目标</Text>
                  <TouchableOpacity 
                    style={styles.closeBtn}
                    onPress={() => setGoalTagOpen(false)}
                    onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                  >
                    <Text style={styles.closeBtnText}>×</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
                <View style={styles.tagWrap}>
                  {GOAL_TAGS.map(tag => (
                    <TouchableOpacity
                      key={tag}
                      style={[styles.tagBtn, Array.isArray(profile.goalTags) && profile.goalTags.includes(tag) ? styles.tagBtnActive : null]}
                      onPress={() => handleGoalTag(tag)}
                        activeOpacity={0.8}
                    >
                      <Text style={Array.isArray(profile.goalTags) && profile.goalTags.includes(tag) ? styles.tagTextActive : styles.tagText}>{tag}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
                <TouchableOpacity 
                  style={styles.modalDoneBtn} 
                  onPress={() => {
                    setGoalTagOpen(false);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }}
                  activeOpacity={0.8}
                >
                <Text style={styles.modalDoneText}>完成</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>

      {/* 喜欢的风格多选+手动输入 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>喜欢的风格</Text>
          <TouchableOpacity 
            style={styles.dropdownBtn} 
            onPress={() => {
              setStyleTagOpen(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            activeOpacity={0.8}
          >
          <Text style={styles.dropdownText} numberOfLines={1}>
            {Array.isArray(profile.preference) && profile.preference.length > 0
              ? profile.preference.join('、')
              : '请选择或输入喜欢的风格'}
          </Text>
          <Text style={styles.arrow}>{styleTagOpen ? '▲' : '▼'}</Text>
        </TouchableOpacity>
        <Modal visible={styleTagOpen} transparent animationType="fade" onRequestClose={() => setStyleTagOpen(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
                <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>选择喜欢的风格</Text>
                  <TouchableOpacity 
                    style={styles.closeBtn}
                    onPress={() => setStyleTagOpen(false)}
                    onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                  >
                    <Text style={styles.closeBtnText}>×</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
                <View style={styles.tagWrap}>
                  {STYLE_TAGS.map(tag => (
                    <TouchableOpacity
                      key={tag}
                      style={[styles.tagBtn, Array.isArray(profile.preference) && profile.preference.includes(tag) ? styles.tagBtnActive : null]}
                      onPress={() => handleStyleTag(tag)}
                        activeOpacity={0.8}
                    >
                      <Text style={Array.isArray(profile.preference) && profile.preference.includes(tag) ? styles.tagTextActive : styles.tagText}>{tag}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
                <View style={styles.customInputContainer}>
                <TextInput
                    style={styles.customInput}
                  value={styleInput}
                  onChangeText={setStyleInput}
                  placeholder="自定义风格，如：泰式、川湘融合..."
                    placeholderTextColor="#A0AEC0"
                  />
                  <TouchableOpacity 
                    style={styles.addBtn} 
                    onPress={handleStyleInputAdd}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.addBtnText}>添加</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity 
                  style={styles.modalDoneBtn} 
                  onPress={() => {
                    setStyleTagOpen(false);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalDoneText}>完成</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>

      {/* 其它 profile 字段... */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>饮食偏好</Text>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>过敏源</Text>
            <TextInput 
              style={styles.input} 
              value={Array.isArray(profile.allergies) ? profile.allergies.join(', ') : ''} 
              onChangeText={v => setProfile(p => ({ ...p, allergies: v.split(/[，,\s]+/).filter(Boolean) }))} 
              placeholder="花生、海鲜、牛奶..." 
              placeholderTextColor="#A0AEC0"
            />
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>超爱食物</Text>
            <TextInput 
              style={styles.input} 
              value={Array.isArray(profile.favoriteDishes) ? profile.favoriteDishes.join(', ') : ''} 
              onChangeText={v => setProfile(p => ({ ...p, favoriteDishes: v.split(/[，,\s]+/).filter(Boolean) }))} 
              placeholder="番茄炒蛋、宫保鸡丁..." 
              placeholderTextColor="#A0AEC0"
            />
          </View>
      </View>

        <TouchableOpacity 
          style={styles.saveBtn} 
          onPress={handleProfileSave}
          activeOpacity={0.8}
        >
        <Text style={styles.saveBtnText}>保存</Text>
      </TouchableOpacity>
        
        {goalSaved && (
          <View style={styles.savedTipContainer}>
            <Text style={styles.savedTip}>✓ 已保存！</Text>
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
    padding: 20 
  },
  contentContainer: {
    width: '100%', 
    maxWidth: 400, 
    alignSelf: 'center'
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
    paddingVertical: 20,
  },
  headerBackground: {
    width: '100%',
    height: 230,
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  backgroundImageStyle: {
    borderRadius: 20,
    resizeMode: 'cover',
    width: '110%',
    height: '110%',
    marginLeft: '-5%',
    marginTop: '-5%',
  },
  backgroundOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  title: { 
    fontSize: 28, 
    fontWeight: '700', 
    color: '#2D3748', 
    marginBottom: 8 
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
  fieldBox: {
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  label: {
    color: '#4A5568',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  inputArea: {
    flex: 2,
    alignItems: 'flex-end',
  },
  cleanInput: {
    fontSize: 16,
    color: '#2D3748',
    textAlign: 'right',
    minWidth: 120,
  },
  dropdownBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#E2E8F0', 
    borderRadius: 12, 
    padding: 16, 
    backgroundColor: '#FFFFFF',
    minHeight: 56,
  },
  dropdownText: { 
    flex: 1, 
    fontSize: 16, 
    color: '#2D3748' 
  },
  arrow: { 
    fontSize: 16, 
    color: '#A0AEC0', 
    marginLeft: 8 
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.4)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  modalBox: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 20, 
    padding: 24, 
    width: 340, 
    maxHeight: 480,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: { 
    fontWeight: '700', 
    fontSize: 18, 
    color: '#2D3748' 
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F7FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 20,
    color: '#A0AEC0',
    fontWeight: '600',
  },
  tagWrap: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 8, 
    marginBottom: 16 
  },
  tagBtn: { 
    borderWidth: 1, 
    borderColor: '#E2E8F0', 
    backgroundColor: '#F7FAFC', 
    borderRadius: 12, 
    paddingHorizontal: 16, 
    paddingVertical: 8,
  },
  tagBtnActive: { 
    backgroundColor: '#4299E1', 
    borderColor: '#4299E1' 
  },
  tagText: { 
    color: '#4A5568', 
    fontWeight: '600', 
    fontSize: 14 
  },
  tagTextActive: { 
    color: '#FFFFFF', 
    fontWeight: '600', 
    fontSize: 14 
  },
  customInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  customInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#FFFFFF',
    fontSize: 14,
    color: '#2D3748',
  },
  addBtn: {
    backgroundColor: '#4299E1',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  modalDoneBtn: { 
    backgroundColor: '#4299E1', 
    borderRadius: 12, 
    paddingVertical: 16, 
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
  modalDoneText: { 
    color: '#FFFFFF', 
    fontWeight: '700', 
    fontSize: 16 
  },
  saveBtn: { 
    backgroundColor: '#4A5568', 
    borderRadius: 16, 
    paddingVertical: 14, 
    alignItems: 'center',
    marginTop: 8,
    alignSelf: 'center',
    paddingHorizontal: 32,
    shadowColor: '#4A5568',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  saveBtnText: { 
    color: '#FFFFFF', 
    fontWeight: '600', 
    fontSize: 16 
  },
  savedTipContainer: {
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 12,
  },
  savedTip: { 
    color: '#48BB78', 
    fontWeight: '700', 
    fontSize: 16,
    backgroundColor: '#F0FFF4',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C6F6D5',
  },
});