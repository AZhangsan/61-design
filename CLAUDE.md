# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

六一儿童节 H5 像素风互动游戏。玩家操控像素小人在节日街道中走动，收集 5 条祝福。

## Structure

```
index.html          # 入口页面
css/style.css       # 像素风样式
js/audio.js         # Web Audio API 8-bit 音效/音乐
js/scene.js         # 场景渲染（街道、建筑、热区）
js/player.js        # 玩家角色（移动、动画）
js/dialog.js        # 祝福弹窗
js/game.js          # 游戏主循环
```

## Notes

- 纯 Canvas 绘制，无外部图片依赖
- Web Audio API 生成所有音效，无外部音频文件
- 移动端优先，支持触摸和键盘控制
