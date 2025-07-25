import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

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
    setProfile(p => {
      const arr = Array.isArray(p.goalTags) ? [...p.goalTags] : [];
      if (arr.includes(tag)) return { ...p, goalTags: arr.filter(t => t !== tag) };
      return { ...p, goalTags: [...arr, tag] };
    });
  };

  const handleStyleTag = tag => {
    setProfile(p => {
      const arr = Array.isArray(p.preference) ? [...p.preference] : (p.preference ? [p.preference] : []);
      if (arr.includes(tag)) return { ...p, preference: arr.filter(t => t !== tag) };
      return { ...p, preference: [...arr, tag] };
    });
  };
  const handleStyleInputAdd = () => {
    if (styleInput.trim()) {
      setProfile(p => {
        const arr = Array.isArray(p.preference) ? [...p.preference] : (p.preference ? [p.preference] : []);
        if (!arr.includes(styleInput.trim())) return { ...p, preference: [...arr, styleInput.trim()] };
        return p;
      });
      setStyleInput('');
    }
  };

  const handleProfileSave = async () => {
    await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
    setGoalSaved(true);
    setTimeout(() => setGoalSaved(false), 1500);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>我的饮食画像</Text>
      {/* 个人信息字段 */}
      <View style={styles.fieldBox}>
        <Text style={styles.label}>昵称</Text>
        <TextInput style={styles.input} value={profile.nickname} onChangeText={v => setProfile(p => ({ ...p, nickname: v }))} placeholder="昵称" />
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>年龄（可选）</Text>
        <TextInput style={styles.input} value={profile.age} onChangeText={v => setProfile(p => ({ ...p, age: v }))} placeholder="年龄" keyboardType="numeric" />
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>性别</Text>
        <TextInput style={styles.input} value={profile.gender} onChangeText={v => setProfile(p => ({ ...p, gender: v }))} placeholder="男/女/其他" />
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>身高(cm)</Text>
        <TextInput style={styles.input} value={profile.height} onChangeText={v => setProfile(p => ({ ...p, height: v }))} placeholder="身高" keyboardType="numeric" />
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>体重(kg)</Text>
        <TextInput style={styles.input} value={profile.weight} onChangeText={v => setProfile(p => ({ ...p, weight: v }))} placeholder="体重" keyboardType="numeric" />
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>每周运动次数</Text>
        <TextInput style={styles.input} value={profile.exercise} onChangeText={v => setProfile(p => ({ ...p, exercise: v }))} placeholder="如：3" keyboardType="numeric" />
      </View>
      {/* 健康目标标签多选（下拉弹窗） */}
      <View style={styles.fieldBox}>
        <Text style={styles.label}>健康目标</Text>
        <TouchableOpacity style={styles.dropdownBtn} onPress={() => setGoalTagOpen(true)}>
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
              <Text style={styles.modalTitle}>选择健康目标</Text>
              <ScrollView style={{ maxHeight: 320 }}>
                <View style={styles.tagWrap}>
                  {GOAL_TAGS.map(tag => (
                    <TouchableOpacity
                      key={tag}
                      style={[styles.tagBtn, Array.isArray(profile.goalTags) && profile.goalTags.includes(tag) ? styles.tagBtnActive : null]}
                      onPress={() => handleGoalTag(tag)}
                    >
                      <Text style={Array.isArray(profile.goalTags) && profile.goalTags.includes(tag) ? styles.tagTextActive : styles.tagText}>{tag}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <TouchableOpacity style={styles.modalDoneBtn} onPress={() => setGoalTagOpen(false)}>
                <Text style={styles.modalDoneText}>完成</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
      {/* 喜欢的风格多选+手动输入 */}
      <View style={styles.fieldBox}>
        <Text style={styles.label}>喜欢的风格</Text>
        <TouchableOpacity style={styles.dropdownBtn} onPress={() => setStyleTagOpen(true)}>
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
              <Text style={styles.modalTitle}>选择喜欢的风格</Text>
              <ScrollView style={{ maxHeight: 320 }}>
                <View style={styles.tagWrap}>
                  {STYLE_TAGS.map(tag => (
                    <TouchableOpacity
                      key={tag}
                      style={[styles.tagBtn, Array.isArray(profile.preference) && profile.preference.includes(tag) ? styles.tagBtnActive : null]}
                      onPress={() => handleStyleTag(tag)}
                    >
                      <Text style={Array.isArray(profile.preference) && profile.preference.includes(tag) ? styles.tagTextActive : styles.tagText}>{tag}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                <TextInput
                  style={[styles.input, { flex: 1, marginRight: 8 }]}
                  value={styleInput}
                  onChangeText={setStyleInput}
                  placeholder="自定义风格，如：泰式、川湘融合..."
                />
                <TouchableOpacity style={styles.modalDoneBtn} onPress={handleStyleInputAdd}>
                  <Text style={styles.modalDoneText}>添加</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.modalDoneBtn} onPress={() => setStyleTagOpen(false)}>
                <Text style={styles.modalDoneText}>完成</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
      {/* 其它 profile 字段... */}
      <View style={styles.fieldBox}>
        <Text style={styles.label}>过敏源</Text>
        <TextInput style={styles.input} value={Array.isArray(profile.allergies) ? profile.allergies.join(', ') : ''} onChangeText={v => setProfile(p => ({ ...p, allergies: v.split(/[，,\s]+/).filter(Boolean) }))} placeholder="花生、海鲜、牛奶..." />
      </View>
      <View style={styles.fieldBox}>
        <Text style={styles.label}>超爱食物</Text>
        <TextInput style={styles.input} value={Array.isArray(profile.favoriteDishes) ? profile.favoriteDishes.join(', ') : ''} onChangeText={v => setProfile(p => ({ ...p, favoriteDishes: v.split(/[，,\s]+/).filter(Boolean) }))} placeholder="番茄炒蛋、宫保鸡丁..." />
      </View>
      <TouchableOpacity style={styles.saveBtn} onPress={handleProfileSave}>
        <Text style={styles.saveBtnText}>保存个人信息</Text>
      </TouchableOpacity>
      {goalSaved && <Text style={styles.savedTip}>已保存！</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#f3f4f6', padding: 24, alignItems: 'center' },
  title: { fontSize: 26, fontWeight: 'bold', color: '#f472b6', marginBottom: 18 },
  fieldBox: { width: '100%', maxWidth: 400, marginBottom: 16 },
  label: { color: '#374151', fontSize: 15, fontWeight: 'bold', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 10, backgroundColor: '#fff', fontSize: 16 },
  dropdownBtn: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 10, backgroundColor: '#fff', marginBottom: 0 },
  dropdownText: { flex: 1, fontSize: 16, color: '#374151' },
  arrow: { fontSize: 16, color: '#aaa', marginLeft: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { backgroundColor: '#fff', borderRadius: 16, padding: 20, width: 340, maxHeight: 420, alignItems: 'center' },
  modalTitle: { fontWeight: 'bold', fontSize: 18, color: '#38bdf8', marginBottom: 12 },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  tagBtn: { borderWidth: 1, borderColor: '#bae6fd', backgroundColor: '#e0f2fe', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, marginBottom: 8 },
  tagBtnActive: { backgroundColor: '#38bdf8', borderColor: '#38bdf8' },
  tagText: { color: '#38bdf8', fontWeight: 'bold', fontSize: 14 },
  tagTextActive: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  modalDoneBtn: { backgroundColor: '#38bdf8', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 32, marginTop: 8 },
  modalDoneText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  saveBtn: { backgroundColor: '#f472b6', borderRadius: 8, paddingVertical: 14, width: 340, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  savedTip: { color: '#22c55e', fontWeight: 'bold', marginTop: 8, textAlign: 'center' },
});