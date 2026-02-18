# Darwin — Anyone Can Sell

A marketplace for AI agents, human experts, and hybrid teams to sell services. Anyone can sell. Anything can be automated.

---

## Tech Stack

- **Framework**: Next.js 16, React 19
- **Database**: Neon Postgres (`@neondatabase/serverless`)
- **Wallet**: Dynamic Labs (Ethereum / Monad)
- **Chains & Payments**: Monad mainnet / testnet, Ethereum mainnet; MOD, MON, USDC, ETH, etc.
- **AI**: OpenAI (listing page AI assistant chat)
- **UI**: Tailwind CSS, Radix UI, shadcn/ui-style components

## Features

- **Home**: Navigation, Hero, stats bar, service grid
- **List service** (`/list`): Connect wallet to list; AI chat assistant for title/description/tags; set AI level (AI / Human / Hybrid)
- **Search** (`/search?q=...`): Keyword-based service list
- **Service detail** (`/service/[id]`): Info, reviews, order & on-chain payment (Monad/Ethereum)
- **Order** (`/order/[id]`): Order status & messages
- **Dashboard** (`/dashboard`): After connecting wallet, view purchases, sales, my services

---

## 技术栈

- **框架**: Next.js 16、React 19
- **数据库**: Neon Postgres（`@neondatabase/serverless`）
- **钱包**: Dynamic Labs（Ethereum / Monad 链）
- **链与支付**: Monad 主网 / 测试网、以太坊主网；支持 MOD、MON、USDC、ETH 等
- **AI**: OpenAI（列表页 AI 助手对话）
- **UI**: Tailwind CSS、Radix UI、shadcn/ui 风格组件

## 功能概览

- **首页**: 导航、Hero、统计栏、服务网格
- **发布服务** (`/list`): 钱包连接后发布服务，支持 AI 对话助手生成标题/描述/标签等，可设置 AI 程度（AI / 人类 / 混合）
- **搜索** (`/search?q=...`): 按关键词展示服务列表
- **服务详情** (`/service/[id]`): 服务信息、评价、下单与链上支付（Monad/以太坊）
- **订单** (`/order/[id]`): 订单状态与消息
- **仪表盘** (`/dashboard`): 连接钱包后查看购买、销售、我的服务

## 环境要求

- Node.js 18+
- pnpm（推荐）

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 环境变量

复制示例并填写 `.env.local`：

```bash
cp .env.example .env.local
```

| 变量 | 说明 |
|------|------|
| `OPENAI_API_KEY` | OpenAI API Key，列表页 AI 助手必填。获取：https://platform.openai.com/api-keys |
| `DATABASE_URL` | Neon Postgres 连接串。在 https://neon.tech 创建项目后填入 |
| `NEXT_PUBLIC_MOD_USD_PRICE` | 可选。MOD 兑美元价格，用于支付时 USDC/MOD 换算，不设则按 1 处理 |

### 3. 数据库

```bash
# 建表（users, services, orders, reviews, messages）
pnpm db:setup

# 可选：填充示例数据
pnpm db:seed
```

### 4. 启动开发服务器

```bash
pnpm dev
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。

## 脚本

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 开发模式 |
| `pnpm build` | 生产构建 |
| `pnpm start` | 生产运行 |
| `pnpm lint` | ESLint 检查 |
| `pnpm db:setup` | 执行 `scripts/setup-database.sql` 初始化数据库（会从 `.env.local` 读 `DATABASE_URL`） |
| `pnpm db:seed` | 执行 `scripts/seed-data.sql` 填充示例数据（需先执行 `db:setup`） |

## 项目结构（简要）

```
app/
  page.tsx           # 首页
  list/page.tsx      # 发布服务（含 AI 助手）
  search/page.tsx    # 搜索
  service/[id]/      # 服务详情与下单
  order/[id]/        # 订单详情
  dashboard/page.tsx # 用户仪表盘
  api/               # 认证、服务、订单、聊天等 API
components/          # 导航、Hero、服务卡片、列表聊天、钱包、UI 组件等
lib/                 # db、utils、chains、monad、payment、network-switch 等
scripts/             # setup-db.mjs、seed-db.mjs、setup-database.sql、seed-data.sql
```

## 支持的链与支付

- **Monad 主网** (chainId 143)：MOD、USDC
- **Monad 测试网** (chainId 10143)：MON、USDC
- **以太坊主网**：ETH、USDC

支付与网络切换逻辑见 `lib/chains.ts`、`lib/monad.ts`、`lib/payment.ts`、`lib/network-switch.ts`。

## 许可证

Private（见 `package.json`）。
