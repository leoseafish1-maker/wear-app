#!/bin/bash
set -e

echo "=== 开始构建 APK ==="

echo "1. 检查 Node.js 环境..."
node --version
npm --version

echo ""
echo "2. 进入前端目录，安装依赖..."
cd ../frontend
if [ ! -d "node_modules" ]; then
    npm install
fi

echo ""
echo "3. 构建前端项目..."
REACT_APP_API_URL=https://wear-backend.onrender.com npm run build

echo ""
echo "4. 进入移动目录..."
cd ../mobile

echo ""
echo "5. 安装 Capacitor 依赖..."
if [ ! -d "node_modules" ]; then
    npm install
fi

echo ""
echo "6. 同步项目到 Capacitor..."
npx cap sync

echo ""
echo "7. 构建 Android APK..."
npx cap build android --debug

echo ""
echo "=== APK 构建完成 ==="
echo "APK 文件位置: mobile/android/app/build/outputs/apk/debug/app-debug.apk"