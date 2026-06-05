# 61-design

六一儿童节 H5 像素风互动游戏。玩家可以操控像素小人在节日街道中移动，收集祝福并触发弹窗互动。

## 项目简介

本项目是一个纯前端 Canvas 小游戏：

- 无需外部图片资源，所有场景和角色都由 Canvas 绘制
- 使用 Web Audio API 生成 8-bit 风格音效和背景音乐
- 移动端优先，支持触摸控制，也支持键盘方向键操作
- 适合通过本地服务运行后，用 ngrok 暴露给其他人访问体验

## 项目结构

```text
index.html          # 入口页面
css/style.css       # 像素风样式
js/audio.js         # Web Audio API 8-bit 音效/音乐
js/scene.js         # 场景渲染：街道、建筑、热区
js/player.js        # 玩家角色：移动、动画
js/dialog.js        # 祝福弹窗
js/game.js          # 游戏主循环
```

## 使用 Node.js 启动本地服务

项目是静态页面，可以使用 Node.js 快速启动一个本地 HTTP 服务。

### 方式一：使用 npx serve

如果已安装 Node.js，可以在项目根目录执行：

```bash
npx serve . -l 3000
```

启动后，本地访问：

```text
http://localhost:3000
```

### 方式二：使用 Node.js 原生模块创建服务

如果不想依赖额外包，也可以创建一个简单的 `server.js`：

```js
const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 3000;
const root = __dirname;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8'
};

const server = http.createServer((req, res) => {
  const urlPath = req.url === '/' ? '/index.html' : req.url;
  const filePath = path.join(root, decodeURIComponent(urlPath));

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    res.writeHead(200, {
      'Content-Type': types[path.extname(filePath)] || 'application/octet-stream'
    });
    res.end(data);
  });
});

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
```

然后运行：

```bash
node server.js
```

本地访问：

```text
http://localhost:3000
```

## 使用 ngrok 暴露本地服务

ngrok 可以把本机端口映射成一个公网 HTTPS 地址，方便把本地项目发给别人访问。

### 1. 登录并配置 ngrok

安装 ngrok 后，先登录 ngrok 官网获取 authtoken，然后在终端配置：

```bash
ngrok config add-authtoken <你的 ngrok authtoken>
```

### 2. 启动本地服务

例如使用 3000 端口：

```bash
npx serve . -l 3000
```

或：

```bash
node server.js
```

### 3. 启动内网穿透

另开一个终端执行：

```bash
ngrok http 3000
```

ngrok 会生成类似下面的公网地址：

```text
https://xxxx-xx-xx-xx-xx.ngrok-free.app
```

把这个地址发给别人，对方就可以在浏览器中访问你的本地服务。

## 注意事项

- ngrok 运行期间不要关闭本地 Node 服务，否则公网地址无法访问项目
- 免费版 ngrok 的公网地址通常会变化，每次重新启动可能需要重新分享链接
- 如果页面打不开，先确认本地 `http://localhost:3000` 是否可访问，再检查 ngrok 是否正常运行
- 如果使用了防火墙或代理软件，确保本地端口没有被阻止
