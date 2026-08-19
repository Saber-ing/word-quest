# Word Quest｜单词三连猜

一个使用 HTML、CSS 和 JavaScript 开发的三关制英文猜词游戏。

## 游戏规则

- 游戏共有三关，难度依次为简单、中等和稍难。
- 每关随机抽取一个五字母英文单词。
- 每关最多可以猜测 6 次。
- 绿色：字母正确，位置也正确。
- 黄色：答案中包含该字母，但位置不正确。
- 灰色：答案中不包含该字母。
- 本项目采用简化重复字母规则：只要答案中包含某字母，位置错误的相同字母均显示黄色，不限制该字母在答案中的出现次数。
- 猜错 3 次后，可以使用一次字母提示。
- 任意一关失败，本轮挑战结束。
- 游戏内可以随时点击“游戏规则”查看规则。

## 项目特点

- 三关难度递进
- 2,315 个原版答案词
- 简单 771 词、中等 771 词、稍难 773 词
- 每次挑战随机抽取三个不同答案
- 通过 Fetch API 请求本地 JSON 词库
- 游戏规则弹窗
- 字母提示与重新挑战功能
- 总用时和总猜测次数统计
- 实体键盘与屏幕键盘操作
- 蓝紫色响应式界面

## 难度划分

答案词库以英文词频作为主要依据，同时参考：

- 罕见字母
- 重复字母
- 特殊拼写结构
- 常规元音情况

`generate_word_levels.py` 会读取 `targetWords.json`，生成三个难度词池并写入 `wordLevels.json`。

重新生成词库：

```bash
uv run --with wordfreq python generate_word_levels.py
```

## 数据加载流程

游戏启动后，`script.js` 会通过 Fetch API 请求 `wordLevels.json`：

```text
浏览器前端
  ↓ GET /wordLevels.json
Live Server（本地HTTP服务器）
  ↓ 返回JSON响应
response.json()
  ↓ 转换成JavaScript对象
游戏随机抽取三关答案并开始运行
```

请求失败时，游戏会显示词库加载错误，并停止初始化，避免在没有答案数据的情况下继续运行。

## 运行方式

本项目不需要安装前端依赖，但需要通过本地HTTP服务器运行，以便浏览器使用 Fetch API 读取JSON。

1. 下载或克隆项目；
2. 使用 VS Code 打开项目文件夹；
3. 安装 VS Code 扩展 `Live Server`（Ritwick Dey）；
4. 点击 VS Code 右下角的 `Go Live`；
5. 浏览器会打开类似 `http://127.0.0.1:5500/index.html` 的本地地址。

请勿直接双击 `index.html` 运行；`file://` 环境可能阻止浏览器读取本地JSON。

## 项目结构

```text
word-quest/
├── index.html
├── styles.css
├── script.js
├── targetWords.json
├── wordLevels.json
├── generate_word_levels.py
├── .gitignore
├── tests/
│   ├── delete-key-click.test.js
│   └── load-word-levels.test.js
├── LICENSE
└── README.md
```

## 技术栈

- HTML5
- CSS3
- JavaScript
- Fetch API / JSON / HTTP
- Python（仅用于词库预处理）
- Git / GitHub

## 项目来源与许可

本项目参考并改造自：

[WebDevSimplified/wordle-clone](https://github.com/WebDevSimplified/wordle-clone)

原项目采用 MIT License。本项目保留原许可证，并在原有猜词逻辑基础上增加：

- 三关挑战模式
- 词库难度划分
- 通过 Fetch API 加载JSON词库
- 游戏规则弹窗
- 字母提示
- 重新挑战
- 计时和成绩统计
- 蓝紫色自定义主题
