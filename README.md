# Reciper-Mobile

Reciper-Mobile 是一个基于 React Native + Expo 的智能健康饮食管理应用，旨在为用户提供个性化的饮食推荐、食材安全评估、营养目标管理和健康画像构建等功能。项目采用现代化的移动端技术栈，集成了AI智能分析能力，为用户打造全方位的健康饮食解决方案。

## 🎯 产品愿景

在快节奏的现代生活中，健康饮食变得越来越重要。Reciper-Mobile 致力于通过AI技术和个性化推荐，帮助用户建立科学的饮食习惯，实现健康生活目标。

## ✨ 核心功能

### 🍽️ 智能饮食推荐
- **个性化推荐算法**：基于用户画像、健康目标和饮食偏好，智能推荐适合的菜品
- **AI生成菜谱**：集成 Moonshot AI，根据用户需求生成详细菜谱和烹饪步骤
- **外卖推荐**：结合地理位置，推荐附近符合健康标准的外卖选择
- **营养搭配建议**：确保每餐营养均衡，满足用户健康需求

### 🔍 食材安全评估
- **智能分析系统**：输入任意食材或菜品，AI分析是否适合当前用户食用
- **过敏源检测**：结合用户过敏信息，提前预警潜在风险
- **替代建议**：当食材不适合时，提供营养相似的替代选择
- **健康评分**：为每个食材和菜品提供健康评分和详细分析

### 📊 营养目标管理
- **智能目标设定**：基于用户基本信息（年龄、性别、身高、体重）自动生成营养目标
- **实时数据追踪**：记录每日饮食摄入，实时更新营养数据
- **可视化图表**：通过柱状图和折线图直观展示营养摄入情况
- **周度统计**：提供详细的周度营养摄入分析报告
- **目标提醒**：智能提醒用户营养目标完成情况

### 👤 个性化健康画像
- **多维度信息收集**：年龄、性别、身高、体重、运动习惯等基础信息
- **健康目标标签**：支持减脂、增肌、控糖、低盐、养胃等34种健康目标
- **饮食偏好设置**：涵盖粤菜、川菜、日料、韩餐等37种菜系风格
- **过敏源管理**：记录和管理食物过敏信息
- **喜好菜品收藏**：保存用户喜爱的菜品，优化推荐算法

### 📱 用户体验设计
- **流畅动画效果**：使用 React Native Animated 实现丝滑的界面过渡
- **触觉反馈**：集成 Expo Haptics，提供丰富的触觉反馈体验
- **响应式设计**：适配不同屏幕尺寸，支持横竖屏切换
- **离线数据存储**：使用 AsyncStorage 确保数据持久化
- **实时数据同步**：与后端服务实时同步用户数据

## 🏗️ 技术架构

### 前端技术栈
- **React Native 0.79.5**：跨平台移动应用开发框架
- **Expo SDK 53**：简化开发流程，提供丰富的原生功能
- **Expo Router 5.1.4**：基于文件系统的路由管理
- **TypeScript 5.8.3**：类型安全的JavaScript超集
- **React Navigation 7.x**：专业的导航解决方案

### 后端技术栈
- **Node.js + Express**：高性能的服务器端框架
- **MongoDB + Mongoose**：灵活的文档数据库和ODM
- **JWT认证**：安全的用户身份验证机制
- **bcrypt加密**：密码安全哈希处理
- **CORS支持**：跨域资源共享配置

### AI集成
- **Moonshot AI**：集成国内领先的AI模型，提供智能对话和内容生成
- **本地菜品数据库**：内置常见菜品的营养成分和标签信息
- **智能推荐算法**：基于用户画像的多维度推荐系统

### 第三方服务
- **@expo/vector-icons**：丰富的图标库
- **react-native-chart-kit**：数据可视化图表组件
- **expo-haptics**：触觉反馈功能
- **axios**：HTTP客户端库
- **@react-native-async-storage**：本地数据存储

## 📁 项目结构

```text
Reciper-Mobile-master/
├── app/                    # 应用主目录
│   ├── (tabs)/            # 底部导航标签页
│   │   ├── _layout.js     # 标签页布局配置
│   │   ├── index.js       # 首页（推荐页）
│   │   ├── canieat.js     # 食材评估页
│   │   ├── goal.js        # 目标管理页
│   │   └── profile.js     # 个人画像页
│   ├── login.js           # 用户登录页
│   └── recommend.js       # 智能推荐页
├── assets/                 # 静态资源
│   ├── fonts/             # 字体文件
│   │   ├── Poppins-SemiBold.ttf
│   │   └── SpaceMono-Regular.ttf
│   └── images/            # 图片资源
│       ├── logo.png       # 应用图标
│       ├── dessert-bg.png # 背景图片
│       └── favicon.png    # 网站图标
├── components/            # 可复用组件
│   ├── ui/               # UI基础组件
│   │   ├── IconSymbol.tsx
│   │   └── TabBarBackground.tsx
│   ├── Collapsible.tsx   # 可折叠组件
│   ├── ParallaxScrollView.tsx # 视差滚动组件
│   └── ThemedText.tsx    # 主题文本组件
├── constants/            # 常量定义
│   └── Colors.ts         # 颜色主题配置
├── hooks/               # 自定义Hooks
│   ├── useColorScheme.ts # 主题切换Hook
│   └── useThemeColor.ts  # 主题颜色Hook
├── server/              # 后端服务
│   ├── server.js        # 主服务器文件
│   ├── package.json     # 后端依赖配置
│   └── package-lock.json
├── scripts/             # 构建脚本
│   └── reset-project.js # 项目重置脚本
├── app.json            # Expo应用配置
├── eas.json            # EAS构建配置
├── package.json        # 前端依赖配置
├── tsconfig.json       # TypeScript配置
└── README.md           # 项目说明文档
```

## 🚀 快速开始

### 环境要求
- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **Expo CLI** >= 6.0.0
- **EAS CLI** >= 5.0.0（用于原生构建）

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd Reciper-Mobile-master
   ```

2. **安装前端依赖**
   ```bash
   npm install
   ```

3. **安装后端依赖**
   ```bash
   cd server
   npm install
   cd ..
   ```

4. **配置环境变量**
   在 `server/` 目录下创建 `.env` 文件：
   ```env
   MOONSHOT_API_KEY=your_moonshot_api_key
   JWT_SECRET=your_jwt_secret
   MONGODB_URI=mongodb://127.0.0.1:27017/reciper
   ```

5. **启动后端服务**
   ```bash
   cd server
   node server.js
   ```

6. **启动前端开发服务器**
   ```bash
   npm start
   ```

### 开发调试

- **iOS模拟器**：`npx expo run:ios`
- **Android模拟器**：`npx expo run:android`
- **Web浏览器**：`npx expo start --web`

### 生产构建

1. **配置EAS构建**
   ```bash
   eas build:configure
   ```

2. **构建iOS应用**
   ```bash
   eas build --platform ios --profile production
   ```

3. **构建Android应用**
   ```bash
   eas build --platform android --profile production
   ```

## 🔧 配置说明

### app.json 配置
- **应用标识**：iOS bundleIdentifier 和 Android package
- **图标配置**：应用图标和启动页设置
- **权限配置**：网络访问、本地存储等权限
- **插件配置**：Expo Router、Splash Screen等插件

### eas.json 配置
- **构建环境**：development、preview、production
- **平台配置**：iOS和Android的构建参数
- **自动版本管理**：支持自动递增版本号

### 后端API配置
- **端口设置**：默认3001端口
- **数据库连接**：MongoDB连接配置
- **AI服务配置**：Moonshot API密钥配置

## 📊 数据模型

### 用户模型 (User)
```javascript
{
  email: String,           // 用户邮箱
  password: String,        // 加密密码
  nickname: String,        // 用户昵称
  allergies: [String],     // 过敏源列表
  favoriteDishes: [String], // 喜爱菜品
  profile: Object,         // AI生成的饮食画像
  savedProfile: Object,    // 用户保存的画像
  dailyStats: [Object],    // 每日营养统计
  weekStats: Object,       // 周度营养统计
  foodRecords: [Object]    // 饮食记录
}
```

### 菜品模型 (Dish)
```javascript
{
  name: String,            // 菜品名称
  ingredients: [String],   // 食材列表
  calories: Number,        // 卡路里
  nutrition: {             // 营养成分
    protein: Number,       // 蛋白质
    fat: Number,          // 脂肪
    carbs: Number         // 碳水化合物
  },
  tasteTags: [String]      // 口味标签
}
```

## 🎨 设计特色

### 视觉设计
- **现代简约风格**：采用简洁的设计语言，突出内容本身
- **渐变色彩搭配**：使用温暖的渐变色，营造舒适的视觉体验
- **卡片式布局**：信息分层清晰，便于用户快速获取关键信息
- **响应式图标**：根据用户操作提供即时的视觉反馈

### 交互设计
- **手势操作**：支持滑动、长按等手势操作
- **触觉反馈**：关键操作提供触觉反馈，增强用户体验
- **加载动画**：优雅的加载动画，减少用户等待焦虑
- **错误处理**：友好的错误提示和恢复机制

## 🔒 安全特性

- **JWT身份验证**：安全的用户身份验证机制
- **密码加密存储**：使用bcrypt进行密码哈希
- **API访问控制**：基于token的API访问权限控制
- **数据验证**：前后端双重数据验证机制
- **HTTPS支持**：生产环境强制HTTPS连接

## 📈 性能优化

- **图片懒加载**：优化图片加载性能
- **组件懒加载**：按需加载组件，减少初始包大小
- **数据缓存**：本地缓存减少网络请求
- **内存管理**：及时清理不需要的数据和组件
- **网络优化**：请求合并和错误重试机制

## 🐛 常见问题

### 开发环境问题
- **iOS构建失败**：确保Apple Developer账号已激活并加入开发者团队
- **Android构建失败**：检查Android SDK和Java环境配置
- **依赖安装慢**：建议使用国内镜像源或科学上网
- **模拟器启动失败**：检查Xcode或Android Studio配置

### 运行时问题
- **后端连接失败**：检查MongoDB服务是否启动，端口是否被占用
- **AI服务异常**：检查Moonshot API密钥配置和网络连接
- **数据同步失败**：检查网络连接和服务器状态
- **应用崩溃**：查看控制台日志，检查数据格式是否正确

## 🤝 贡献指南

我们欢迎所有形式的贡献！请遵循以下步骤：

1. **Fork项目**：在GitHub上fork项目到你的账户
2. **创建分支**：为你的功能创建一个新的分支
3. **提交更改**：提交你的更改并添加清晰的提交信息
4. **发起PR**：创建一个Pull Request并描述你的更改

### 代码规范
- 使用TypeScript进行类型检查
- 遵循ESLint代码规范
- 添加适当的注释和文档
- 确保所有测试通过

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 联系我们

- **项目主页**：[GitHub Repository](https://github.com/your-username/Reciper-Mobile)
- **问题反馈**：[Issues](https://github.com/your-username/Reciper-Mobile/issues)
- **功能建议**：[Discussions](https://github.com/your-username/Reciper-Mobile/discussions)

---

**Reciper-Mobile** - 让健康饮食变得简单而智能 🍎✨
