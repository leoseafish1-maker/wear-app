# AI服装推荐与虚拟试穿

一个基于Python FastAPI后端 + React前端的AI服装推荐与虚拟试穿Web应用。

## 核心功能

1. **用户注册与画像**
   - 注册时填写身高、体重、性别、三围数据
   - 支持上传3-5张用户照片作为数字模特素材

2. **潮流款式采集**
   - 爬取Vogue、ELLE时尚杂志官网
   - 爬取小红书穿搭话题高赞笔记
   - 爬取微博每日穿搭超话热门帖子
   - 自动去重机制

3. **推荐Feed流**
   - 双列瀑布流展示
   - 按发布时间排序
   - 来源平台标识

4. **AI虚拟试穿**
   - 调用AI图像生成API
   - 生成用户试穿效果图
   - 支持重新生成

5. **购买跳转**
   - 新标签页打开原链接
   - 导购中间页模式

## 技术栈

### 后端
- Python 3.8+
- FastAPI 0.104+
- SQLAlchemy 2.0+
- SQLite (开发环境)
- APScheduler (定时任务)
- BeautifulSoup4 (爬虫)

### 前端
- React 18+
- React Router 6+
- TailwindCSS 3+
- Lucide React (图标)
- Axios (HTTP请求)

## 项目结构

```
wear/
├── backend/
│   ├── main.py              # 主应用入口
│   ├── models.py            # 数据库模型
│   ├── requirements.txt      # Python依赖
│   ├── schema.sql           # 数据库schema
│   ├── crawler/             # 爬虫模块
│   │   ├── __init__.py
│   │   ├── vogue.py         # Vogue爬虫
│   │   ├── xiaohongshu.py   # 小红书爬虫
│   │   ├── weibo.py         # 微博爬虫
│   │   └── scheduler.py     # 定时任务调度
│   └── ai_tryon/            # AI试穿模块
│       ├── __init__.py
│       ├── api_client.py    # 真实API客户端(预留)
│       └── mock.py          # Mock图片生成
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Register.jsx     # 注册页面
│   │   │   ├── PhotoUpload.jsx  # 照片上传
│   │   │   ├── Feed.jsx         # Feed流
│   │   │   ├── ClothingDetail.jsx # 商品详情
│   │   │   └── TryOnResult.jsx   # 试穿结果
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## 快速开始

### 1. 安装后端依赖

```bash
cd backend
pip install -r requirements.txt
```

### 2. 安装前端依赖

```bash
cd frontend
npm install
```

### 3. 启动后端服务

```bash
cd backend
python main.py
```

服务将在 http://localhost:8000 启动

### 4. 启动前端开发服务器

```bash
cd frontend
npm start
```

前端将在 http://localhost:3000 启动

### 5. 手动触发爬虫

访问 http://localhost:8000/api/crawl 或运行：

```bash
cd backend
python -m crawler.scheduler
```

## API接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/register | 用户注册 |
| POST | /api/upload-photos | 上传用户照片 |
| GET | /api/feed | 获取Feed列表(分页) |
| GET | /api/clothing/{id} | 获取商品详情 |
| POST | /api/try-on | AI虚拟试穿 |
| GET | /api/crawl | 手动触发爬虫 |

## 爬虫配置说明

### 小红书Cookie配置

小红书爬虫需要登录Cookie才能正常工作：

1. 在浏览器登录小红书
2. 获取以下Cookie值：
   - `a1`
   - `a1-s`
   - `webId`
3. 修改 `backend/crawler/xiaohongshu.py` 中的Cookie

### 定时任务

爬虫默认每天凌晨3点自动运行，可在 `backend/crawler/scheduler.py` 中修改时间配置。

## AI试穿接口预留

当前使用Mock图片，接入真实AI模型时：

1. 设置环境变量：
   ```bash
   export TRYON_API_KEY=your_api_key
   export TRYON_API_URL=https://api.example.com/tryon
   ```

2. 完善 `backend/ai_tryon/api_client.py` 中的API调用逻辑

## 注意事项

1. 开发阶段使用SQLite数据库，生产环境建议使用PostgreSQL
2. 图片存储在本地，生产环境建议使用云存储(如阿里云OSS、AWS S3)
3. 爬虫可能受目标网站反爬机制影响，建议设置合理的请求间隔
4. 用户密码目前明文存储，生产环境请使用bcrypt加密

## License

MIT License