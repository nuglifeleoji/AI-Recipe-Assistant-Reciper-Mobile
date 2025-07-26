const express = require("express");
const cors = require("cors");
const axios = require('axios');
const bodyParser = require("body-parser");
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// 新增：引入 dotenv 和 openai，用于kimi
require('dotenv').config();
const OpenAI = require('openai');
const client = new OpenAI({
    apiKey: process.env.MOONSHOT_API_KEY,
    baseURL: 'https://api.moonshot.cn/v1',
    //apiURL: 'https://api.moonshot.cn/v1/chat/completions'
});

// 本地菜品字典
const localDishDict = [
  {
    name: "番茄炒蛋",
    ingredients: ["番茄", "鸡蛋", "葱"],
    calories: 350,
    nutrition: { protein: 18, fat: 20, carbs: 15 },
    tasteTags: ["家常", "清淡"]
  },
  {
    name: "宫保鸡丁",
    ingredients: ["鸡胸肉", "花生", "辣椒", "葱"],
    calories: 420,
    nutrition: { protein: 25, fat: 28, carbs: 18 },
    tasteTags: ["川菜", "微辣"]
  },
  {
    name: "西红柿牛腩",
    ingredients: ["牛腩", "番茄", "土豆", "胡萝卜"],
    calories: 480,
    nutrition: { protein: 32, fat: 30, carbs: 22 },
    tasteTags: ["家常", "咸鲜"]
  },
  {
    name: "鲮鱼炒油麦菜",
    ingredients: ["鲮鱼", "油麦菜", "蒜", "姜"],
    calories: 280,
    nutrition: { protein: 25, fat: 8, carbs: 15 },
    tasteTags: ["清淡", "家常"]
  },
  {
    name: "水煮鱼",
    ingredients: ["草鱼", "豆芽", "辣椒", "花椒"],
    calories: 380,
    nutrition: { protein: 30, fat: 22, carbs: 12 },
    tasteTags: ["川菜", "麻辣"]
  },
  {
    name: "牛肉面",
    ingredients: ["牛肉", "面条", "青菜", "葱花"],
    calories: 450,
    nutrition: { protein: 28, fat: 18, carbs: 35 },
    tasteTags: ["面食", "咸鲜"]
  },
  {
    name: "麻婆豆腐",
    ingredients: ["豆腐", "猪肉末", "辣椒", "花椒"],
    calories: 320,
    nutrition: { protein: 20, fat: 18, carbs: 12 },
    tasteTags: ["川菜", "麻辣"]
  },
  {
    name: "糖醋里脊",
    ingredients: ["里脊肉", "淀粉", "糖", "醋"],
    calories: 380,
    nutrition: { protein: 22, fat: 16, carbs: 25 },
    tasteTags: ["酸甜", "家常"]
  }
  // ... 可继续扩展更多常见菜品
];

// 用于保存用户信息的内存对象
const users = {};

const app = express();
const PORT = 3001;

// Enable CORS for all routes
app.use(cors());
app.use(bodyParser.json());

// MongoDB 连接
mongoose.connect('mongodb://127.0.0.1:27017/reciper', { useNewUrlParser: true, useUnifiedTopology: true });

// 用户模型
const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  nickname: { type: String },
  allergies: { type: [String], default: [] }, // 过敏源
  favoriteDishes: { type: [String], default: [] }, // 超爱食物
  profile: { type: Object, default: {} }, // 饮食画像（可存储AI生成的画像）
  savedProfile: { type: Object, default: {} }, // 用户手动保存的画像
  goalTags: { type: [String], default: [] }, // 健康目标标签
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema);

// 饮食记录模型
const foodRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dishName: { type: String, required: true },
  calories: { type: Number, required: true },
  nutrition: {
    protein: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 }
  },
  ingredients: { type: [String], default: [] },
  date: { type: String, required: true }, // YYYY-MM-DD 格式
  createdAt: { type: Date, default: Date.now }
});
const FoodRecord = mongoose.model('FoodRecord', foodRecordSchema);

const JWT_SECRET = 'reciper_secret_key'; // 可放到 .env

// 注册
app.post('/api/auth/register', async (req, res) => {
  const { email, password, nickname, allergies = [], favoriteDishes = [], goalTags = [] } = req.body;
  if (!email || !password) return res.status(400).json({ error: '邮箱和密码必填' });
  try {
    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ error: '邮箱已注册' });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hash, nickname, allergies, favoriteDishes, goalTags });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: '注册失败' });
  }
});

// 登录
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: '邮箱和密码必填' });
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: '用户不存在' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: '密码错误' });
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { email: user.email, nickname: user.nickname } });
  } catch (e) {
    res.status(500).json({ error: '登录失败' });
  }
});

// 用户认证中间件
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: '未登录' });
  try {
    const token = auth.slice(7);
    console.log('解析token:', token.substring(0, 20) + '...');
    const payload = jwt.verify(token, JWT_SECRET);
    console.log('token解析结果，用户ID:', payload.userId);
    req.userId = payload.userId;
    next();
  } catch (error) {
    console.error('token验证失败:', error.message);
    res.status(401).json({ error: '登录已过期' });
  }
}

// 获取当前用户信息
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  res.json({
    email: user.email,
    nickname: user.nickname,
    allergies: user.allergies,
    favoriteDishes: user.favoriteDishes,
    profile: user.profile,
    savedProfile: user.savedProfile,
    goalTags: user.goalTags
  });
});

// 用户信息更新接口
app.post('/api/auth/update', authMiddleware, async (req, res) => {
  const { nickname, allergies, favoriteDishes, goalTags, profile, savedProfile } = req.body;
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: '用户不存在' });
    if (nickname !== undefined) user.nickname = nickname;
    if (allergies !== undefined) user.allergies = allergies;
    if (favoriteDishes !== undefined) user.favoriteDishes = favoriteDishes;
    if (goalTags !== undefined) user.goalTags = goalTags;
    if (profile !== undefined) user.profile = profile;
    if (savedProfile !== undefined) user.savedProfile = savedProfile;
    await user.save();
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: '用户信息更新失败' });
  }
});

// 替换 Kimi API fetch
async function fetchKimiCompletions(messages, callback) {
    try {
        const completion = await client.chat.completions.create({
            model: 'moonshot-v1-8k',
            messages: messages,
            temperature: 0.6
        });
        if (completion && completion.choices && completion.choices[0] && completion.choices[0].message) {
            callback({
                action: 'chunk',
                chunk: completion.choices[0].message.content
            });
            callback({ action: 'close' });
        } else {
            callback({ action: 'close' });
        }
    } catch (error) {
        console.error('Error fetching data from Kimi API:', error);
        callback({ action: 'close' });
    }
}

// 结构化 JSON fetch (Kimi)
async function fetchKimiCompletionsForJson(messages) {
    try {
        const completion = await client.chat.completions.create({
            model: 'moonshot-v1-8k',
            messages: messages,
            temperature: 0.6
        });
        if (completion && completion.choices && completion.choices[0] && completion.choices[0].message) {
            let content = completion.choices[0].message.content.trim();
            content = content.replace(/^```json[\r\n]+|^```[\r\n]+|```$/gim, '').trim();
            content = content.replace(/^```|```$/g, '').trim();
            try {
                const json = JSON.parse(content);
                return json;
            } catch (e) {
                return { recommendation_reason: 'AI输出非标准JSON', raw: content };
            }
        } else {
            throw new Error('AI无返回');
        }
    } catch (error) {
        console.error('Error fetching data from Kimi API:', error);
        throw new Error('Error fetching data from Kimi API.');
    }
}

// 生成健康目标 fetch (Kimi)
async function fetchKimiCompletionsForGoal(messages) {
    try {
        const completion = await client.chat.completions.create({
            model: 'moonshot-v1-8k',
            messages: messages,
            temperature: 0.6
        });
        if (completion && completion.choices && completion.choices[0] && completion.choices[0].message) {
            return completion.choices[0].message.content.trim();
        } else {
            throw new Error('AI无返回');
        }
    } catch (error) {
        console.error('Error fetching data from Kimi API:', error);
        throw new Error('Error fetching data from Kimi API.');
    }
}

// SSE Endpoint
app.get("/recipeStream", (req, res) => {
  const ingredients = req.query.ingredients;
  const mealType = req.query.mealType;
  const cuisine = req.query.cuisine;
  const cookingTime = req.query.cookingTime;
  const complexity = req.query.complexity;

  console.log(req.query)

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // Function to send messages
  const sendEvent = (data) => {
    if (data.action === "close") {
      res.write(`data: ${JSON.stringify({ action: "close" })}\n\n`);
    } else if (data.action === "chunk") {
      res.write(`data: ${JSON.stringify({ action: "chunk", chunk: data.chunk })}\n\n`);
    }
  };

  const prompt = [];
  prompt.push("Generate a recipe that incorporates the following details:");
  prompt.push(`[Ingredients: ${ingredients}]`);
  prompt.push(`[Meal Type: ${mealType}]`);
  prompt.push(`[Cuisine Preference: ${cuisine}]`);
  prompt.push(`[Cooking Time: ${cookingTime}]`);
  prompt.push(`[Complexity: ${complexity}]`);
  prompt.push(
    "Please provide a detailed recipe, including steps for preparation and cooking. Only use the ingredients provided."
  );
  prompt.push(
    "The recipe should highlight the fresh and vibrant flavors of the ingredients."
  );
  prompt.push(
    "Also give the recipe a suiable name in its local languagebased on cuisine preference."
  );

  const messages = [
    {
      role: "system",
      content: prompt.join(" "),
    },
  ];
  fetchKimiCompletions(messages, sendEvent);

  // Clear interval and close connection on client disconnect
  req.on("close", () => {
    res.end();
  });
});

// 新增结构化推荐接口
app.post("/generateRecipe", authMiddleware, async (req, res) => {
  const { ingredients, extraInfo, specialRequirement } = req.body; // extraInfo/specialRequirement 可选
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ error: "用户不存在" });

  // 构建 prompt
  const prompt = [];
  prompt.push(`用户信息：\n昵称：${user.nickname || ''}\n邮箱：${user.email || ''}`);
  if (user.allergies && user.allergies.length > 0) prompt.push(`过敏源：${user.allergies.join('、')}（推荐时请避开这些食材）`);
  if (user.favoriteDishes && user.favoriteDishes.length > 0) prompt.push(`超爱食物：${user.favoriteDishes.join('、')}`);
  if (user.goalTags && user.goalTags.length > 0) prompt.push(`健康目标：${user.goalTags.join('、')}`);
  if (extraInfo) {
    if (extraInfo.goal) prompt.push(`目标：${extraInfo.goal}`);
    if (extraInfo.preference) prompt.push(`偏好：${extraInfo.preference}`);
    if (extraInfo.age) prompt.push(`年龄：${extraInfo.age}`);
    if (extraInfo.gender) prompt.push(`性别：${extraInfo.gender}`);
    if (extraInfo.cookingPreference) prompt.push(`做饭偏好：${extraInfo.cookingPreference}`);
  }
  if (specialRequirement) {
    prompt.push(`本次特别要求：${specialRequirement}`);
  }
  if (ingredients && ingredients.length > 0) {
    prompt.push(`食材：${ingredients.join('，')}`);
    prompt.push("请根据用户的健康目标和饮食偏好，推荐一份适合的食谱。严格只输出如下格式的标准JSON，不要输出任何多余内容，不要加注释，不要加markdown代码块：\\n{\"recommendation_reason\": \"...\", \"recipes\":[{\"title\":\"菜名\", \"comment\":\"一句简短评价\", \"ingredients\":[...], \"steps\":[...], \"calories\":...}], \"quote\":\"一句与健康饮食相关的名言\"}");
  } else {
    prompt.push("用户暂未指定食材。");
    prompt.push("请根据用户的健康目标和饮食偏好，自动推荐一份适合的食谱，并给出需要购买的食材清单。严格只输出如下格式的标准JSON，不要输出任何多余内容，不要加注释，不要加markdown代码块：\\n{\"recommendation_reason\": \"...\", \"recipes\":[{\"title\":\"菜名\", \"comment\":\"一句简短评价\", \"needed_ingredients\":[...], \"steps\":[...], \"calories\":...}], \"quote\":\"一句与健康饮食相关的名言\"}");
  }
  const messages = [
    {
      role: "system",
      content: prompt.join("\n"),
    },
  ];
  try {
    const result = await fetchKimiCompletionsForJson(messages);
    res.json({
      user: { email: user.email, nickname: user.nickname },
      ...result
    });
  } catch (error) {
    res.status(500).json({ error: "生成食谱失败" });
  }
});

// 辅助用户生成健康目标
app.post("/generateGoal", async (req, res) => {
  const { tags } = req.body;
  if (!tags || !Array.isArray(tags) || tags.length === 0) {
    return res.status(400).json({ error: "tags 必须为非空数组" });
  }
  const prompt = [
    `已知用户的饮食/健康偏好标签：${tags.join('，')}`,
    "请用一句简洁明了的中文描述，作为用户的健康/饮食目标。不要加多余解释。"
  ];
  const messages = [
    { role: "system", content: prompt.join('\n') }
  ];
  try {
    const result = await fetchKimiCompletionsForGoal(messages);
    res.json({ goal: result });
  } catch (error) {
    res.status(500).json({ error: "生成目标失败" });
  }
});

// 自动补全菜品信息接口
app.post("/api/dish/auto-complete", async (req, res) => {
  const { dishName } = req.body;
  if (!dishName) return res.status(400).json({ error: "dishName 必填" });
  // 1. 查本地字典
  const found = localDishDict.find(d => d.name === dishName);
  if (found) return res.json(found);
  // 2. 查不到用 AI 补全
  try {
    const prompt = `请给出${dishName}的常见食材、热量、营养素（蛋白、脂肪、碳水）、口味标签，输出标准JSON：{\"name\":\"菜名\",\"ingredients\":[...],\"calories\":...,\"nutrition\":{\"protein\":..,\"fat\":..,\"carbs\":..},\"tasteTags\":[...]}`;
    const messages = [
      { role: "system", content: prompt }
    ];
    const aiResult = await fetchKimiCompletionsForJson(messages);
    // aiResult 需为对象
    if (aiResult && aiResult.name) {
      return res.json(aiResult);
    } else {
      return res.status(404).json({ error: "未找到菜品信息" });
    }
  } catch (e) {
    return res.status(500).json({ error: "AI补全失败" });
  }
});

app.post("/canieat", authMiddleware, async (req, res) => {
  const { dish, userProfile } = req.body;
  if (!dish) return res.status(400).json({ error: "菜品名必填" });
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ error: "用户不存在" });
  // 拼接 prompt
  const prompt = [];
  prompt.push(`用户画像信息：`);
  if (user.allergies && user.allergies.length > 0) prompt.push(`过敏源：${user.allergies.join('、')}（分析时请避开这些食材）`);
  if (user.favoriteDishes && user.favoriteDishes.length > 0) prompt.push(`超爱食物：${user.favoriteDishes.join('、')}`);
  if (user.goalTags && user.goalTags.length > 0) prompt.push(`健康目标：${user.goalTags.join('、')}`);
  if (userProfile) {
    if (userProfile.goalTags) prompt.push(`健康目标：${userProfile.goalTags.join('、')}`);
    if (userProfile.height) prompt.push(`身高：${userProfile.height}cm`);
    if (userProfile.age) prompt.push(`年龄：${userProfile.age}`);
    if (userProfile.gender) prompt.push(`性别：${userProfile.gender}`);
    if (userProfile.preference) prompt.push(`喜欢的风格：${userProfile.preference}`);
    if (userProfile.cookingPreference) prompt.push(`做饭偏好：${userProfile.cookingPreference}`);
  }
  prompt.push(`用户想吃的菜品：${dish}`);
  // 新增：如果用户输入的正好是过敏源，AI需重点分析过敏风险
  if (user.allergies && user.allergies.includes(dish)) {
    prompt.push(`注意：用户对${dish}过敏，请重点分析过敏风险，并建议不要食用。`);
  }
  prompt.push("请结合用户的健康目标、饮食画像和过敏源，分析该菜品是否适合用户当前饮食目标，给出理由（如脂肪、热量、蛋白等数据），并推荐2-3个更适合的替代菜品。输出标准JSON：{\"analysis\":\"分析结论和理由\",\"suggest\":\"可替代食物建议\",\"quote\":\"一句与健康饮食相关的名言\"}");
  const messages = [
    { role: "system", content: prompt.join('\n') }
  ];
  try {
    const aiResult = await fetchKimiCompletionsForJson(messages);
    if (aiResult && aiResult.analysis) {
      return res.json(aiResult);
    } else {
      return res.status(404).json({ error: "AI未返回分析" });
    }
  } catch (e) {
    return res.status(500).json({ error: "AI分析失败" });
  }
});

app.post("/api/ai-user-goal", authMiddleware, async (req, res) => {
  const profile = req.body;
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ error: "用户不存在" });
  // 拼接 prompt
  const prompt = [];
  prompt.push("请根据以下用户信息，生成一段完整的用户健康画像（包括性别、年龄、身高、体重、健康目标、运动频率等），用鼓励/有趣的方式描述用户的健康目标和生活方式，并给出每日推荐摄入量（热量、蛋白、脂肪、碳水等详细指标）。输出标准JSON：{\"nickname\":\"...\",\"profileDesc\":\"...\",\"calories\":...,\"protein\":...,\"fat\":...,\"carbs\":...}");
  if (user.allergies && user.allergies.length > 0) prompt.push(`过敏源：${user.allergies.join('、')}（饮食建议请避开这些食材）`);
  if (user.favoriteDishes && user.favoriteDishes.length > 0) prompt.push(`超爱食物：${user.favoriteDishes.join('、')}`);
  if (user.goalTags && user.goalTags.length > 0) prompt.push(`健康目标：${user.goalTags.join('、')}`);
  if (profile) {
    if (profile.goalTags) prompt.push(`健康目标：${profile.goalTags.join('、')}`);
    if (profile.height) prompt.push(`身高：${profile.height}cm`);
    if (profile.weight) prompt.push(`体重：${profile.weight}kg`);
    if (profile.age) prompt.push(`年龄：${profile.age}`);
    if (profile.gender) prompt.push(`性别：${profile.gender}`);
    if (profile.exercise) prompt.push(`每周运动次数：${profile.exercise}`);
    if (profile.preference) prompt.push(`喜欢的风格：${profile.preference}`);
    if (profile.cookingPreference) prompt.push(`做饭偏好：${profile.cookingPreference}`);
    if (profile.extraFavoriteDishes && profile.extraFavoriteDishes.length > 0) prompt.push(`本次特别超爱食物：${profile.extraFavoriteDishes.join('、')}`);
    if (profile.extraGoalTags && profile.extraGoalTags.length > 0) prompt.push(`本次特别健康目标：${profile.extraGoalTags.join('、')}`);
  }
  const messages = [
    { role: "system", content: prompt.join('\n') }
  ];
  try {
    const aiResult = await fetchKimiCompletionsForJson(messages);
    if (aiResult && aiResult.nickname) {
      return res.json(aiResult);
    } else {
      return res.status(404).json({ error: "AI未返回目标" });
    }
  } catch (e) {
    return res.status(500).json({ error: "AI生成目标失败" });
  }
});

// 食材识别API（前端调用的路径）
app.post("/analyzeDish", async (req, res) => {
  const { dishName } = req.body;
  if (!dishName) return res.status(400).json({ error: "dishName 必填" });
  
  try {
    // 1. 先查本地字典
    const found = localDishDict.find(d => d.name === dishName);
    if (found) {
      return res.json({
        success: true,
        name: found.name,
        ingredients: found.ingredients,
        calories: found.calories,
        nutrition: found.nutrition,
        tasteTags: found.tasteTags
      });
    }
    
    // 2. 查不到用 AI 补全
    const prompt = `请给出${dishName}的常见食材、热量、营养素（蛋白、脂肪、碳水）、口味标签，输出标准JSON：{\"name\":\"菜名\",\"ingredients\":[...],\"calories\":...,\"nutrition\":{\"protein\":..,\"fat\":..,\"carbs\":..},\"tasteTags\":[...]}`;
    const messages = [
      { role: "system", content: prompt }
    ];
    const aiResult = await fetchKimiCompletionsForJson(messages);
    
    if (aiResult && aiResult.name) {
      return res.json({
        success: true,
        name: aiResult.name,
        ingredients: aiResult.ingredients || [],
        calories: aiResult.calories || 300,
        nutrition: aiResult.nutrition || { protein: 12, fat: 10, carbs: 20 },
        tasteTags: aiResult.tasteTags || ['家常']
      });
    } else {
      return res.json({
        success: false,
        error: "未找到菜品信息"
      });
    }
  } catch (e) {
    console.error('食材识别错误:', e);
    return res.json({
      success: false,
      error: "AI识别失败"
    });
  }
});

// 添加饮食记录API
app.post("/addFoodRecord", authMiddleware, async (req, res) => {
  const { dishName, calories, nutrition, ingredients, date } = req.body;
  
  if (!dishName || !calories || !date) {
    return res.status(400).json({ 
      success: false, 
      error: "菜品名、热量和日期为必填项" 
    });
  }
  
  try {
    const foodRecord = new FoodRecord({
      userId: req.userId,
      dishName,
      calories,
      nutrition: nutrition || { protein: 0, fat: 0, carbs: 0 },
      ingredients: ingredients || [],
      date
    });
    
    await foodRecord.save();
    
    res.json({ 
      success: true, 
      message: "饮食记录添加成功",
      record: foodRecord
    });
  } catch (error) {
    console.error('保存饮食记录错误:', error);
    res.status(500).json({ 
      success: false, 
      error: "保存记录失败" 
    });
  }
});

// 获取用户统计数据API
app.get("/getUserStats", authMiddleware, async (req, res) => {
  try {
    // 查找最近7天的饮食记录
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 6);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().slice(0, 10);

    // 只查最近7天的记录
    const records = await FoodRecord.find({
      userId: req.userId,
      date: { $gte: sevenDaysAgoStr }
    });

    // 统计每日热量
    const dailyMap = {};
    records.forEach(r => {
      if (!dailyMap[r.date]) {
        dailyMap[r.date] = { calories: 0, protein: 0, fat: 0, carbs: 0 };
      }
      dailyMap[r.date].calories += r.calories;
      dailyMap[r.date].protein += r.nutrition?.protein || 0;
      dailyMap[r.date].fat += r.nutrition?.fat || 0;
      dailyMap[r.date].carbs += r.nutrition?.carbs || 0;
    });
    const dailyStats = Object.keys(dailyMap).sort().map(date => ({
      date,
      calories: dailyMap[date].calories,
      protein: dailyMap[date].protein,
      fat: dailyMap[date].fat,
      carbs: dailyMap[date].carbs
    }));

    // 统计本周营养素
    const weekStats = records.reduce((acc, r) => {
      acc.calories += r.calories;
      acc.protein += r.nutrition?.protein || 0;
      acc.fat += r.nutrition?.fat || 0;
      acc.carbs += r.nutrition?.carbs || 0;
      return acc;
    }, { calories: 0, protein: 0, fat: 0, carbs: 0 });

    res.json({
      success: true,
      dailyStats,
      weekStats
    });
  } catch (error) {
    console.error('获取统计数据错误:', error);
    res.status(500).json({
      success: false,
      error: "获取统计数据失败"
    });
  }
});

// 获取用户饮食记录列表API
app.get("/getFoodRecords", authMiddleware, async (req, res) => {
  try {
    // 回退：直接用字符串 userId
    console.log('获取用户饮食记录，用户ID:', req.userId);
    
    const records = await FoodRecord.find({ userId: req.userId })
      .sort({ date: -1, createdAt: -1 })
      .limit(20); // 限制返回最近20条记录
    
    console.log('查询到的饮食记录:', records);
    
    res.json({
      success: true,
      records: records
    });
  } catch (error) {
    console.error('获取饮食记录错误:', error);
    res.status(500).json({ 
      success: false, 
      error: "获取饮食记录失败" 
    });
  }
});

// 删除饮食记录API
app.delete("/deleteFoodRecord/:recordId", authMiddleware, async (req, res) => {
  try {
    const { recordId } = req.params;
    console.log('删除饮食记录，记录ID:', recordId, '用户ID:', req.userId);
    
    // 确保只能删除自己的记录
    const record = await FoodRecord.findOne({ _id: recordId, userId: req.userId });
    
    if (!record) {
      return res.status(404).json({ 
        success: false, 
        error: "记录不存在或无权限删除" 
      });
    }
    
    await FoodRecord.findByIdAndDelete(recordId);
    
    console.log('饮食记录删除成功');
    
    res.json({
      success: true,
      message: "饮食记录删除成功"
    });
  } catch (error) {
    console.error('删除饮食记录错误:', error);
    res.status(500).json({ 
      success: false, 
      error: "删除饮食记录失败" 
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
