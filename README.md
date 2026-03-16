# Todo List Web App

一款视觉效果炫酷的 Todo List 任务管理应用，使用原生 HTML5、CSS3 和 JavaScript 开发，支持完整的 Playwright 自动化测试。

## 功能特性

- 添加新任务
- 标记任务完成/未完成
- 删除任务
- 筛选任务（全部/进行中/已完成）
- 本地存储 (localStorage) - 刷新页面数据不丢失
- 任务计数
- 批量清除已完成任务
- 响应式设计 - 完美适配桌面端和移动端

## 视觉设计

- 渐变背景动画
- 毛玻璃效果 (Glassmorphism)
- 平滑过渡动画
- 任务滑入/滑出效果
- 悬停交互效果

## 技术栈

- **前端**: 原生 HTML5 + CSS3 + JavaScript (无框架)
- **样式**: CSS Grid, Flexbox, 渐变, 动画
- **测试**: Playwright v1.58.2
- **包管理**: npm

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm start
```

应用将在 http://localhost:8080 启动

### 运行测试

```bash
# 运行所有测试
npm test

# 运行测试并打开UI界面
npm run test:ui

# 查看测试报告
npm run test:report

# 调试模式运行
npm run test:debug
```

## 项目结构

```
Case1 Todo list/
├── src/
│   ├── index.html      # 主HTML文件
│   ├── styles.css      # 样式文件（炫酷视觉效果）
│   └── app.js          # 应用逻辑
├── tests/
│   └── todo.spec.js    # Playwright测试文件（15个测试用例）
├── playwright.config.js # Playwright配置
├── package.json        # 项目依赖
└── README.md           # 项目说明
```

## 测试覆盖

包含 15 个测试用例：

1. 页面加载 - 验证UI元素正确显示
2. 添加任务 - 通过按钮或Enter键添加
3. 添加空任务 - 防止添加空任务
4. 标记完成 - 点击复选框标记完成
5. 取消完成 - 再次点击恢复未完成
6. 删除任务 - 点击删除按钮移除任务
7. 筛选-全部 - 显示所有任务
8. 筛选-进行中 - 只显示未完成任务
9. 筛选-已完成 - 只显示已完成任务
10. 本地存储 - 刷新页面数据保持
11. 任务计数 - 正确显示剩余任务数
12. 响应式布局 - 多设备适配
13. 清除已完成 - 批量删除已完成任务
14. 特殊字符 - XSS防护测试
15. 快速添加 - 快速连续添加多个任务

测试环境支持：Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari

## 浏览器支持

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 许可证

MIT
