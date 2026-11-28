# NMTI · 牛马人格自测

> NiuMa Type Indicator —— 用 32 道题，把职场里的你拆成 4 个字母。

NMTI 是一个纯前端、零后端的职场人格自测站点。做完 32 道题，会得到 15 个维度的画像、一个四字母人格类型，以及可分享的结果页、人格图鉴与团队合盘。

## 特性

- **32 道题**：30 道量表题 + 2 道情境选择题，含 5 道反向计分题
- **15 个维度 / 5 大簇**：动力引擎、情绪体质、协作接口、执行风格、职场姿态
- **18 种人格类型**：16 个常规型 + 2 个特殊型，每种都有独立详情页
- **28 个标签**：按答题路径解锁，含 1 个稀有标签
- **结果与分享**：链接分享码、二维码、工牌版 / 说明书版海报导出
- **团队合盘**：多人结果合成团队画像
- **静态导出**：构建产物是纯静态文件，可托管在任何静态服务器上

## 技术栈

| 层 | 选择 |
| --- | --- |
| 框架 | Next.js 15（App Router，`output: "export"`） |
| UI | React 19 + Tailwind CSS 3 |
| 状态 | Zustand |
| 数据校验 | Zod |
| 测试 | Vitest（单元）+ Playwright（端到端） |
| 语言 | TypeScript 5（`strict`） |

## 快速开始

需要 Node.js 20 及以上。

```bash
npm install
npm run dev
```

打开 http://localhost:3000 即可。

生产构建：

```bash
npm run build
```

构建结果输出到 `out/`，可直接部署到任意静态托管。

## 可用脚本

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 静态构建到 `out/` |
| `npm run typecheck` | TypeScript 类型检查 |
| `npm test` | 运行 Vitest 单元测试 |
| `npm run test:watch` | 监听模式跑单元测试 |
| `npm run test:e2e` | 运行 Playwright 端到端测试 |

## 目录结构

```
src/
├── app/            # 路由页面（首页、答题、结果、类型、图鉴、团队、关于）
├── components/     # 按业务域拆分的组件
├── data/           # 题目、维度、类型、标签、兼容性等静态数据
├── lib/            # 计分、匹配、分享码、海报、存储等纯逻辑
└── theme/          # 设计令牌
public/             # 图标、字体、人格插画
tests/              # 单元测试与端到端测试
```

## 数据与隐私

项目没有后端、没有账号体系。答题记录与结果只保存在浏览器本地，不会上传到任何服务器。分享结果依赖把结果编码进链接，因此任何拿到链接的人都能看到对应结果。

## 部署

`npm run build` 后把 `out/` 目录交给静态托管服务即可。若需要自定义站点地址，在构建时注入 `NEXT_PUBLIC_SITE_URL`：

```bash
NEXT_PUBLIC_SITE_URL=https://example.com npm run build
```

未注入时会使用代码中的默认地址。

## 贡献

欢迎提交 Issue 与 Pull Request，请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 许可

[MIT](LICENSE)
