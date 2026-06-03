# AI穿搭助手 - 免费部署指南

本文档将指导你将 AI服装推荐与虚拟试穿应用部署到免费云服务上，生成可安装的 Android APK。

## 📋 准备工作

在开始之前，请确保你已安装以下工具：
- Node.js (v18+)
- Python (v3.11+)
- Git
- Android Studio (用于构建APK)
- npm / yarn

---

## 第1步：注册 Replicate 并获取 API Token

Replicate 是一个 AI 模型托管平台，新用户注册赠送 $10 试用额度。

1. 访问 [Replicate.com](https://replicate.com)
2. 使用邮箱注册账号
3. 登录后，点击右上角头像 -> **API tokens**
4. 点击 **Create token** 创建新的 API Token
5. 复制 Token 值（保存好，后面会用到）

---

## 第2步：注册 Supabase 并初始化数据库

Supabase 提供免费的 PostgreSQL 数据库（500MB 存储空间）。

### 2.1 创建项目

1. 访问 [Supabase.com](https://supabase.com)
2. 注册并登录
3. 点击 **New Project**
4. 填写项目信息：
   - Project Name: `wear-backend`
   - Password: 设置一个安全密码
   - Region: 选择离你最近的区域（如 Singapore）
5. 等待项目创建完成（约 2-3 分钟）

### 2.2 初始化数据库

1. 进入项目后，点击左侧菜单 **SQL Editor**
2. 点击 **New query**
3. 复制 `backend/supabase_init.sql` 的内容粘贴到编辑器
4. 点击 **Run** 执行 SQL

### 2.3 获取连接信息

1. 点击左侧菜单 **Settings** -> **API**
2. 复制以下信息（保存好）：
   - **Project URL** (SUPABASE_URL)
   - **anon public** (SUPABASE_ANON_KEY)
   - **service_role** (SUPABASE_SERVICE_KEY)

---

## 第3步：部署后端到 Render

Render 提供免费的 Python Web 服务（750 小时/月）。

### 3.1 准备代码仓库

1. 在 GitHub 创建一个新仓库
2. 将项目代码推送到仓库：

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/wear-app.git
git push -u origin main
```

### 3.2 部署到 Render

1. 访问 [Render.com](https://render.com) 并登录
2. 点击 **New +** -> **Web Service**
3. 选择你的 GitHub 仓库
4. 配置部署选项：
   - **Name**: `wear-backend`
   - **Region**: 选择离你最近的区域
   - **Branch**: `main`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Plan**: 选择 **Free**

5. 点击 **Advanced** -> **Add Environment Variable**，添加以下变量：
   | 变量名 | 值 |
   |--------|-----|
   | REPLICATE_API_TOKEN | 你的 Replicate Token |
   | SUPABASE_URL | Supabase Project URL |
   | SUPABASE_ANON_KEY | Supabase anon key |
   | SUPABASE_SERVICE_KEY | Supabase service key |

6. 点击 **Create Web Service**

### 3.3 验证部署

部署完成后，访问你的后端 URL（如 `https://wear-backend-abc123.onrender.com`），你应该看到 FastAPI 的欢迎页面。

---

## 第4步：修改前端 API 地址并重新打包

### 4.1 设置环境变量

在 `frontend` 目录下创建 `.env` 文件：

```env
REACT_APP_API_URL=https://wear-backend-abc123.onrender.com
```

### 4.2 构建前端

```bash
cd frontend
npm install
npm run build
```

---

## 第5步：生成 APK 并安装到手机

### 5.1 配置 Capacitor

```bash
cd mobile
npm install
npx cap sync
```

### 5.2 构建 APK

方式一：使用脚本（推荐）

```bash
cd scripts
chmod +x build-apk.sh
./build-apk.sh
```

方式二：手动构建

```bash
# 进入移动目录
cd mobile

# 同步项目
npx cap sync

# 构建 APK
npx cap build android --debug
```

### 5.3 获取 APK 文件

APK 文件生成在以下位置：
```
mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

### 5.4 安装到手机

1. 将 APK 文件传输到你的 Android 手机
2. 在手机上打开文件管理器，找到 APK 文件
3. 点击安装（需要允许"未知来源"安装）

---

## 🌐 测试应用

应用部署完成后，可以测试以下功能：

1. **用户注册**: 创建新账号，填写身高、体重、三围
2. **上传照片**: 上传 3-5 张全身照片
3. **浏览 Feed**: 查看爬虫采集的穿搭推荐
4. **AI 试穿**: 点击任意衣服，使用 AI 试穿功能
5. **购买跳转**: 点击"去购买"按钮跳转到原链接

---

## ⚙️ 爬虫配置（可选）

如果需要启用小红书爬虫，需要配置 Cookie：

1. 在浏览器登录小红书
2. 获取 Cookie 中的 `a1`、`a1-s`、`webId` 值
3. 在 Render 的环境变量中添加：
   ```
   XIAOHONGSHU_COOKIE=a1=xxx; a1-s=xxx; webId=xxx
   ```

---

## 📊 免费额度说明

| 服务 | 免费额度 | 说明 |
|------|----------|------|
| Replicate | $10 试用额度 | 约可生成 500-1000 张图片 |
| Render | 750 小时/月 | 一个后端实例足够使用 |
| Supabase | 500MB 存储空间 | 足够存储用户数据和配置 |

---

## 🛠️ 故障排除

### 问题1：后端部署失败

**原因**: 依赖安装失败

**解决方案**:
- 检查 Python 版本是否为 3.11+
- 检查 `requirements.txt` 中的包版本

### 问题2：AI 试穿返回错误

**原因**: Replicate API Token 无效或额度用尽

**解决方案**:
- 检查 Token 是否正确
- 登录 Replicate 查看余额

### 问题3：APK 安装失败

**原因**: 签名问题或 Android 版本不兼容

**解决方案**:
- 确保使用 debug 版本进行测试
- 检查 Android 手机版本（需 Android 7.0+）

### 问题4：图片无法加载

**原因**: 网络权限问题

**解决方案**:
- 确保 `AndroidManifest.xml` 中添加了网络权限
- 检查服务器 URL 是否正确

---

## 📝 更新日志

- v1.0.0: 初始版本，支持用户注册、照片上传、Feed 流、AI 试穿

---

## 📄 License

MIT License