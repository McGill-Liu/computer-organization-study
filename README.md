# 计组自习室

双击同目录的「计组冲刺.html」离线使用。进度由当前浏览器的 localStorage 保存，沿用旧版 coStudy2。换浏览器、路径或开发服务器时，存储可能相互独立。

## 开发

Node.js 22.12+，执行 npm ci 后运行 npm run dev。npm run build 生成可直接打开的 dist/index.html。发布时将它复制为根目录的「计组冲刺.html」。

- src/lessons.txt 按空行分隔课程。每课六行，依次为题号与标题、两段知识、例子、自测、解析。
- src/data.json 保存题目 Q、原图 P 和学习顺序 groups。末组为选学。
- src/main.jsx 包含 React 组件、评分和进度逻辑。

模考为作业抽题，非正式试卷。主观题采用要点均分自评，填空忽略空白后按原词判分。
