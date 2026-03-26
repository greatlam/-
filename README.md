# LRC Lyrics Editor

一个专业的歌词同步编辑器，支持 MP3 播放与 LRC 文件导出。

## 本地运行指南

### 环境要求
- [Node.js](https://nodejs.org/) (v18.0.0 或更高版本)
- 现代浏览器 (Chrome, Edge, Safari, Firefox)

### 安装与启动
1. 下载并解压项目代码。
2. 在项目根目录打开终端。
3. 安装依赖：
   ```bash
   npm install
   ```
4. 启动开发服务器：
   ```bash
   npm run dev
   ```
5. 在浏览器访问 `http://localhost:3000`。

## 功能特性
- **MP3 播放器**：支持进度条拖动、播放/暂停。
- **歌词同步**：通过 Enter 键实时标记时间戳。
- **LRC 导出**：支持导出标准的歌词文件。
- **响应式设计**：适配不同尺寸的屏幕。

## 快捷键
- `Space`: 播放 / 暂停
- `Enter`: 为当前行标记时间戳

## 桌面客户端版本 (Electron)

如果你想将其作为独立的桌面应用运行或打包：

### 1. 开发模式运行
```bash
npm run dev
```
这会同时启动 Vite 开发服务器和 Electron 窗口。

### 2. 打包为独立程序
- **打包 Windows 版本**:
  ```bash
  npm run electron:build -- --win
  ```
- **打包 Mac 版本 (支持 M1/M2/M3)**:
  ```bash
  npm run electron:build -- --mac
  ```

打包完成后，安装包会出现在 `release` 文件夹中。

### 桌面版优势
- **独立运行**：无需打开浏览器。
- **更好的性能**：直接利用系统资源。
- **离线使用**：打包后可完全脱离网络运行。

