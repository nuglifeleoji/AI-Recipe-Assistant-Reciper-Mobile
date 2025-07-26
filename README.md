# Reciper-Mobile

Reciper-Mobile 是一个基于 React Native + Expo 的移动端应用，旨在为用户提供健康饮食推荐、食材查询、个人目标管理等功能。项目支持 iOS 和 Android 平台，并集成了后端服务。

## 目录结构

```text
Reciper-Mobile-master/
├── app/                # 前端页面和路由
│   ├── (tabs)/         # Tab 页相关页面
│   ├── canieat.js      # 食材能否食用查询页
│   ├── goal.js         # 目标管理页
│   ├── login.js        # 登录页
│   ├── profile.js      # 个人信息页
│   └── recommend.js    # 推荐页
├── assets/             # 静态资源（图片、字体等）
├── components/         # 通用组件
├── constants/          # 常量配置
├── hooks/              # 自定义 hooks
├── server/             # 后端 Node.js 服务
├── scripts/            # 辅助脚本
├── app.json            # Expo 配置
├── eas.json            # EAS 构建配置
├── package.json        # 项目依赖
├── tsconfig.json       # TypeScript 配置
└── README.md           # 项目说明
```

## 功能介绍

- **健康推荐**：根据用户信息和目标，智能推荐饮食方案
- **食材查询**：输入食材名，查询是否适合食用
- **目标管理**：设置和追踪健康目标
- **个人信息**：管理用户资料
- **多端支持**：iOS、Android、Web

## 技术栈

- **前端**：React Native, Expo, Expo Router, TypeScript
- **后端**：Node.js, Express, MongoDB (Mongoose)
- **状态管理**：React Hooks
- **UI**：自定义组件 + Expo UI 库
- **第三方库**：axios, @react-navigation, @expo/vector-icons, bcrypt, openai 等

## 快速开始

### 1. 环境准备

- Node.js (建议 v18 及以上)
- npm (建议 v9 及以上)
- Expo CLI:  
  ```bash
  npm install -g expo-cli
  ```
- EAS CLI（用于原生构建）：  
  ```bash
  npm install -g eas-cli
  ```

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm start
```
或
```bash
expo start
```

### 4. 运行到模拟器/真机

- iOS:  
  ```bash
  npx expo run:ios
  ```
- Android:  
  ```bash
  npx expo run:android
  ```

### 5. 构建原生 App

- 配置 EAS（首次需要）：  
  ```bash
  eas build:configure
  ```
- 构建 iOS 包：  
  ```bash
  eas build --platform ios
  ```
- 构建 Android 包：  
  ```bash
  eas build --platform android
  ```

### 6. 后端服务

进入 `server/` 目录，安装依赖并启动服务：

```bash
cd server
npm install
node server.js
```

## 配置说明

- `app.json`：Expo 项目配置，包括应用名、图标、启动页等
- `eas.json`：EAS 构建配置，支持多环境（development/preview/production）
- `server/server.js`：后端 API 服务入口

## 常见问题

- **iOS 构建失败**：请确保 Apple Developer 账号已激活并加入开发者团队
- **依赖安装慢**：建议使用国内镜像源或科学上网
- **后端连接失败**：请检查 MongoDB 服务是否启动

## 贡献

欢迎提交 Issue 和 PR！

## License

MIT
