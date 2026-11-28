# 贡献指南

感谢参与 NMTI。提交代码前请先读完本文。

## 开发环境

- Node.js 20+
- 先 `npm install`，再 `npm run dev`

## 分支约定

| 分支 | 用途 |
| --- | --- |
| `main` | 随时可发布的稳定分支，禁止直接推送 |
| `feat/<name>` | 新功能 |
| `fix/<name>` | 缺陷修复 |
| `docs/<name>` | 文档 |
| `chore/<name>` | 构建、依赖、配置调整 |

所有改动通过 Pull Request 合入 `main`，合并前需通过 CI。

## 提交信息

采用 `type(scope): 摘要` 格式，摘要使用中文，一行说清做了什么：

```
feat(poster): 新增说明书版海报模板
fix(quiz): 修复反向计分题分数取反错误
docs(readme): 补充本地开发说明
chore(deps): 升级 next 到 15.1.6
```

常用 type：`feat`、`fix`、`docs`、`style`、`refactor`、`test`、`chore`。

## 代码约定

- TypeScript 严格模式，不使用 `any` 绕过类型
- 每个函数只做一件事，函数体尽量控制在 50 行以内
- 变量与函数使用有意义的英文命名，注释使用中文
- 不吞异常，不提交调试代码（`console.log`、`debugger`）
- 不硬编码密钥、密码、令牌

## 数据与文案

- 题目、维度、类型、标签等静态数据集中在 `src/data/`，修改后需同步更新对应的 schema 校验
- 面向用户的文案统一使用「自测」，不使用「测评」
- 新增类型或标签时，同步补充详情页所需的字段与测试

## 提交前自检

```bash
npm run typecheck
npm test
npm run build
```

三项全部通过再提交 PR。

## Pull Request

- 一个 PR 只解决一件事，避免混入无关改动
- 描述里写明改动内容、影响范围与验证方式
- 涉及界面改动时附截图或录屏
- 关联对应 Issue（如有)
