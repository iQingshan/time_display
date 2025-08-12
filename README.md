# 时间显示器浏览器插件

一个美观、实用的浏览器插件，用于在网页上实时显示当前时间。

## 功能特点

- 实时显示当前时间
- 支持多种时区选择
- 可固定在页面的不同位置
- 可拖拽调整位置
- 可控制显示大小（小、中、大）
- 支持12小时制和24小时制
- 可选择是否显示秒数
- 可选择是否显示日期
- 支持浅色和深色主题
- 美观的用户界面

## 安装方法

### Chrome浏览器

1. 下载并解压此项目
2. 打开Chrome浏览器，进入扩展程序页面（chrome://extensions/）
3. 开启"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择此项目的文件夹
6. 安装完成后，点击浏览器工具栏中的插件图标即可使用

### 其他基于Chromium的浏览器（Edge、Opera等）

安装方法与Chrome类似，只需在相应的扩展程序页面中加载已解压的扩展程序即可。

## 使用说明

1. 点击浏览器工具栏中的插件图标，打开设置面板
2. 在设置面板中可以：
   - 选择时区
   - 调整显示大小
   - 选择显示位置
   - 设置时间格式（12小时制或24小时制）
   - 选择是否显示秒数
   - 选择是否显示日期
   - 选择主题（浅色或深色）
3. 点击"保存设置"按钮应用设置
4. 点击"显示/隐藏时钟"按钮可以切换时钟的显示状态
5. 在网页上，可以通过拖拽时钟来调整其位置

## UI演示


<img width="369" height="614" alt="image" src="https://github.com/user-attachments/assets/877b450b-08f9-41e9-ac95-5c74c9bf25f9" />


<img width="369" height="614" alt="image" src="https://github.com/user-attachments/assets/80a33cb1-47e1-413d-a55e-037c385973a9" />


<img width="1709" height="877" alt="image" src="https://github.com/user-attachments/assets/43f42c49-48c6-4c94-99e3-7e47a7ce802c" />





## 开发说明

### 文件结构

- manifest.json：插件配置文件
- popup.html：设置面板的HTML
- src/css/popup.css：设置面板的样式
- src/css/content.css：时钟显示的样式
- src/js/popup.js：设置面板的脚本
- src/js/content.js：时钟显示的脚本
- src/images/：存放图标文件的目录

### 自定义开发

如需进一步开发或修改此插件，可以：

1. 修改CSS文件以自定义时钟的外观
2. 在popup.js和content.js中添加更多功能
3. 更新manifest.json以添加更多权限或功能

## 许可证

MIT许可证
