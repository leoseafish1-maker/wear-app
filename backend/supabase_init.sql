-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    height FLOAT,
    weight FLOAT,
    gender VARCHAR(10),
    bust FLOAT,
    waist FLOAT,
    hip FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 用户照片表
CREATE TABLE IF NOT EXISTS user_photos (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    photo_path VARCHAR(255) NOT NULL,
    photo_type VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 衣服表
CREATE TABLE IF NOT EXISTS clothing (
    id SERIAL PRIMARY KEY,
    image_url VARCHAR(500) UNIQUE NOT NULL,
    source_url VARCHAR(500),
    source_platform VARCHAR(50),
    comments_summary TEXT,
    tags TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    crawled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 试穿结果表
CREATE TABLE IF NOT EXISTS tryon_results (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    clothing_id INTEGER NOT NULL REFERENCES clothing(id) ON DELETE CASCADE,
    result_image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_clothing_image_url ON clothing(image_url);
CREATE INDEX IF NOT EXISTS idx_clothing_created_at ON clothing(created_at);
CREATE INDEX IF NOT EXISTS idx_user_photos_user_id ON user_photos(user_id);
CREATE INDEX IF NOT EXISTS idx_tryon_results_user_id ON tryon_results(user_id);

-- 启用行级安全
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE clothing ENABLE ROW LEVEL SECURITY;
ALTER TABLE tryon_results ENABLE ROW LEVEL SECURITY;

-- 衣服表：所有人可查看
CREATE POLICY "Allow all users to view clothing" ON clothing
    FOR SELECT USING (true);

-- 衣服表：认证用户可添加
CREATE POLICY "Allow authenticated users to create clothing" ON clothing
    FOR INSERT TO authenticated WITH CHECK (true);

-- 用户表：只能看自己的数据
CREATE POLICY "Allow users to view their own data" ON users
    FOR SELECT USING (auth.uid()::TEXT = id::TEXT);

-- 用户照片表：只能插入自己的
CREATE POLICY "Allow users to insert their own photos" ON user_photos
    FOR INSERT WITH CHECK (auth.uid()::TEXT = user_id::TEXT);

-- 用户照片表：只能看自己的
CREATE POLICY "Allow users to view their own photos" ON user_photos
    FOR SELECT USING (auth.uid()::TEXT = user_id::TEXT);

-- 试穿结果表：只能插入自己的
CREATE POLICY "Allow users to create tryon results" ON tryon_results
    FOR INSERT WITH CHECK (auth.uid()::TEXT = user_id::TEXT);

-- 试穿结果表：只能看自己的
CREATE POLICY "Allow users to view their own tryon results" ON tryon_results
    FOR SELECT USING (auth.uid()::TEXT = user_id::TEXT);