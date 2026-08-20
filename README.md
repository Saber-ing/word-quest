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
- 实时调用 Datamuse 公开 API，获取约 2.1 万个五字母单词
- 简单 / 中等 / 稍难各约 7,100 词
- 每次挑战随机抽取三个不同答案
- 本地不保存任何词库文件，完全依赖 API
- 游戏规则弹窗
- 字母提示与重新挑战功能
- 总用时和总猜测次数统计
- 实体键盘与屏幕键盘操作
- 蓝紫色响应式界面

## 难度划分

游戏启动时按字母 a-z 向 Datamuse 发送 26 个请求，获取约 2.5 万个五字母单词。

每个单词都带一个 `f:` 频率字段，频率越高代表越常见。前端拿到数据后：

- 过滤出真正的五字母纯字母词；
- 去掉跨首字母的重复词；
- 按频率从高到低排序；
- 前三分之一归为简单、中间为中等、后三分之一为稍难。

因此简单关都是高频常用词，困难关则是低频生僻词，难度分级完全由 API 数据的实时词频决定。

## 数据加载流程

游戏启动后，`script.js` 的 `fetchWordsFromApi()` 会调用 Datamuse 公开 API：

```text
浏览器前端
  ↓ 26个 GET 请求（sp=a???? ~ sp=z????）
api.datamuse.com（公开API）
  ↓ 每个返回最多1000个词
拼接、去重、按词频排序、分成三组
  ↓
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
├── .gitignore
├── tests/
│   ├── delete-key-click.test.js
│   └── fetch-words-from-api.test.js
├── LICENSE
└── README.md
```

## 技术栈

- HTML5
- CSS3
- JavaScript
- Fetch API / HTTP / JSON
- Datamuse 公开 API
- Git / GitHub

## 项目来源与许可

本项目参考并改造自：

[WebDevSimplified/wordle-clone](https://github.com/WebDevSimplified/wordle-clone)

原项目采用 MIT License。本项目保留原许可证，并在原有猜词逻辑基础上增加：

- 三关挑战模式
- 词库难度划分
- 实时调用 Datamuse 公开 API 获取单词
- 游戏规则弹窗
- 字母提示
- 重新挑战
- 计时和成绩统计
- 蓝紫色自定义主题
