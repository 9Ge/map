# 宋家角工业园区交互式地图

## 项目简介

这是一个交互式地图网页应用，用户可以点击地图上的文字标注查看详细信息。

## 文件说明

- `index.html` - 主页面文件
- `styles.css` - 样式文件
- `script.js` - 交互逻辑文件
- `config.json` - 配置文件（热区位置和内容）
- `ditu.jpg` - 地图图片
- `README.md` - 说明文档

## 使用方法

### 本地使用

1. **直接打开**：双击 `index.html` 文件即可在浏览器中打开
2. **浏览地图**：鼠标悬停在可点击区域会显示高亮效果
3. **查看详情**：点击任意标注点查看详细信息
4. **关闭弹窗**：点击 ×、按 ESC 键或点击弹窗外部区域

### 服务器部署

如果需要部署到服务器，可以使用以下方式：

#### Python 简易服务器
```bash
# 在当前目录下运行
python -m http.server 8000
# 然后访问 http://localhost:8000
```

#### Node.js 服务器
```bash
npx http-server -p 8000
# 然后访问 http://localhost:8000
```

## 配置说明

### 修改热区配置

编辑 `config.json` 文件来添加、修改或删除可点击区域：

```json
{
  "id": "unique_id",           // 唯一标识符
  "name": "显示名称",           // 鼠标悬停时显示的名称
  "position": {                // 位置信息（使用百分比）
    "x": "10%",                // 左边距（占图片宽度的百分比）
    "y": "20%",                // 上边距（占图片高度的百分比）
    "width": "15%",            // 宽度（占图片宽度的百分比）
    "height": "5%"             // 高度（占图片高度的百分比）
  },
  "content": {                 // 弹窗内容
    "title": "标题",
    "description": "简介描述",
    "details": [               // 详细信息列表
      "信息1",
      "信息2"
    ],
    "address": "地址信息",      // 可选
    "contact": "联系方式"       // 可选
  }
}
```

### 如何定位热区坐标

1. **使用浏览器开发者工具**：
   - 在浏览器中打开地图
   - 按 F12 打开开发者工具
   - 在控制台输入以下代码启用调试模式：
   ```javascript
   document.getElementById('mapImage').addEventListener('click', function(e) {
       const rect = this.getBoundingClientRect();
       const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(2);
       const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(2);
       console.log(`x: ${x}%, y: ${y}%`);
   });
   ```
   - 点击地图上的位置，控制台会显示坐标

2. **使用图片编辑软件**：
   - 在 Photoshop 或其他图片编辑软件中测量坐标
   - 将像素坐标转换为百分比

## 功能特点

- ✅ 响应式设计，适配各种屏幕尺寸
- ✅ 美观的弹窗动画效果
- ✅ 鼠标悬停高亮显示
- ✅ 支持 ESC 键关闭弹窗
- ✅ 易于配置，无需修改代码
- ✅ 纯前端实现，无需后端服务器

## 自定义样式

如需修改样式，可编辑 `styles.css` 文件：

- **主题色**：修改 `body` 的 `background` 属性
- **弹窗样式**：修改 `.modal-content` 相关样式
- **高亮颜色**：修改 `.hotspot:hover .hotspot-area` 的颜色值

## 浏览器兼容性

- ✅ Chrome / Edge (推荐)
- ✅ Firefox
- ✅ Safari
- ⚠️ IE 11 及以下不支持

## 技术栈

- HTML5
- CSS3 (Flexbox, Animation)
- JavaScript (ES6+)
- Fetch API

## 常见问题

### Q: 为什么点击没有反应？
A: 请检查：
1. 是否正确配置了 `config.json`
2. 浏览器控制台是否有错误信息
3. 是否通过 HTTP 服务器访问（不是 file:// 协议）

### Q: 如何添加更多可点击区域？
A: 在 `config.json` 文件中添加新的热区对象即可。

### Q: 可以更换地图图片吗？
A: 可以，只需替换 `ditu.jpg` 文件，并更新 `config.json` 中的坐标信息。

## 后续改进计划

- [ ] 添加搜索功能
- [ ] 支持图片缩放
- [ ] 添加分类筛选
- [ ] 支持热区可视化编辑器
- [ ] 导出为 PDF 功能

## 联系方式

如有问题或建议，请联系开发团队。

---

**版本**：v1.0  
**更新日期**：2025-12-22

