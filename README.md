# 🎬 漫影厅 MangaCinema

如果你受够了 Windows 原生播放器播放卡顿、支持的免费格式又少，那么不妨试试这个——一款漫画风格的本地视频播放器，支持浏览器和桌面两种模式，MKV、AVI、RMVB 等冷门格式也能流畅播放。

## ✨ 特性

- 🎨 漫画风格 UI，二次元氛围
- 📁 文件夹递归扫描，自动发现视频
- 📋 播放列表管理（收藏、最近播放、搜索）
- 🎬 支持 MP4/MKV/AVI/MOV/WEBM/FLV/RMVB 等格式
- ⚡ FFmpeg 格式转换（需系统安装 ffmpeg）
- ⌨️ 键盘快捷键（Space/F/方向键/M）
- 🖥️ Windows 桌面应用（exe 独立运行）
- 🔗 文件关联（右键 → 打开方式 → 漫影厅）

## 🚀 快速开始

### 开发模式

```bash
# 安装依赖
npm install

# 浏览器模式
npm run dev

# 桌面模式
npm run dev:electron
```

### 打包 exe

```bash
npm run build:electron
```

输出目录: `release/manga-cinema-win32-x64/`

### 注册文件关联

双击运行 `注册文件关联.bat`，之后右键视频文件即可选择用漫影厅打开。

## 🎮 操作说明

| 操作 | 说明 |
|------|------|
| 点击视频 | 播放/暂停 |
| 双击视频 | 进入/退出全屏 |
| `Space` | 播放/暂停 |
| `F` | 全屏 |
| `← →` | 快退/快进 5 秒 |
| `↑ ↓` | 音量 +/- 5% |
| `M` | 静音 |

## 📂 项目结构

```
manga-cinema/
├── electron/          # Electron 主进程
├── src/               # React 前端代码
│   ├── components/    # UI 组件
│   ├── hooks/         # 业务逻辑
│   ├── styles/        # 样式文件
│   └── types/         # 类型定义
├── vite.config.ts     # 浏览器模式配置
└── vite.electron.config.ts  # 桌面模式配置
```

## 🛠️ 技术栈

- Electron 28
- React 18
- TypeScript 5
- Vite 5
- FFmpeg（系统依赖）

## 📖 文档

详细技术文档请查看 [技术文档.md](./技术文档.md)

## ⚠️ 已知限制

- 启动较慢（Electron 引擎加载）
- 内存占用较大（~200 MB）
- 4K 视频无硬件加速可能卡顿
- 暂不支持字幕和音轨切换

## 📄 许可证

MIT License
