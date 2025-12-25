## 性偏好探索系统（Mirror Desire）

这是一个**纯前端静态网站**项目（HTML/CSS/JS），无需后端即可在本地运行；也可以一键导入到 GitHub/Vercel/Netlify 生成线上网址。

### 本地打开

- 直接双击 `index.html` 或 `landing.html`
- 或在目录里启动静态服务器（推荐，避免某些浏览器限制）：

```bash
cd "/Users/xiaoxiaobai/性偏好探索系统"
python3 -m http.server 8000
```

然后访问：`http://localhost:8000/`（默认入口是 `index.html`，会跳转到 `landing.html`）

### 作为 Git 仓库导入（生成网址前的准备）

本仓库已补齐：
- `index.html`：托管平台默认入口（自动跳转到 `landing.html`）
- `.gitignore`：忽略系统/编辑器文件

### 发布到 GitHub Pages（最简单的“生成网址”方式）

1. 在本地初始化并提交（只需要做一次）：

```bash
cd "/Users/xiaoxiaobai/性偏好探索系统"
git init
git add .
git commit -m "Initial commit"
```

2. 在 GitHub 新建一个仓库（例如：`mirror-desire`），然后把本地推上去：

```bash
# 把下面地址替换成你 GitHub 仓库的地址
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

3. 打开 GitHub 仓库：
- Settings → Pages
- Source 选 “Deploy from a branch”
- Branch 选 `main` / `(root)`，保存

等待几分钟后，GitHub Pages 会给你一个网址（形如：`https://<username>.github.io/<repo>/`）。

### 发布到 Vercel / Netlify（可选）

- **Vercel**：New Project → Import Git Repository → Framework 选 “Other” → Build Command 留空 → Output 目录留空（默认根目录静态）→ Deploy
- **Netlify**：Add new site → Import an existing project → Build command 留空 → Publish directory 选仓库根目录 → Deploy

### 入口说明

- 线上默认入口：`/index.html`（会自动跳转到 `/landing.html`）
- 你也可以直接访问：`/landing.html`


