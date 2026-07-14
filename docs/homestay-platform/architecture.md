# 技术架构

> 「途栖」民宿多端平台的 monorepo 工程标准。本架构在现有骨架上原地演进：保留 pnpm workspace + React + Vite + react-query + msw 的分层，重构领域模型为民宿，新增 `shared/components` 共享组件与 Turborepo/changesets/CI 工程标准。

## 1. 技术选型

| 层             | 技术                                    | 选择理由                                                     |
| -------------- | --------------------------------------- | ------------------------------------------------------------ |
| 运行平台       | Web（三端）+ Node（mock-server）        | 三端浏览器运行；mock-server 用 Node 模拟后端                 |
| 开发语言       | TypeScript 5.7                          | 类型安全，领域模型在 `shared` 单点定义、三端复用             |
| UI 框架        | React 18                                | 三端统一心智；共享组件基于 React                             |
| 状态管理       | zustand（会话）+ TanStack Query（服务端）| 会话/UI 态用 zustand，服务端数据与缓存交给 react-query      |
| 路由           | react-router-dom v6                     | 三端一致的声明式路由 + `RequireAuth` 守卫                    |
| 样式/UI 组件库 | PC：antd 5；H5：antd-mobile 5；共享：纯 CSS/React | 各端用本地 UI 库；跨端品牌组件在 `shared/components` 用纯 React 实现，不绑定 UI 库 |
| 后端/服务      | msw + mock-server（express + @mswjs/http-middleware） | 单一 msw handlers 既在浏览器拦截、又驱动独立 mock API，三端共享同一数据源 |
| 数据存储       | 内存（mock 数据）                       | 聚焦前端 monorepo 标准，不引入真实 DB                        |
| 构建/打包      | Vite 6（各 app）+ Turborepo（编排/缓存）| Vite 快速构建；Turborepo 统一编排 build/lint/typecheck 并缓存 |
| 包管理         | pnpm 9 workspace + catalog              | 单点维护依赖版本；workspace 链接本地包                       |
| 版本发布       | changesets（P2）                        | 规范 `shared` 版本与变更日志                                |
| 测试框架       | 无（用户决策去除单测）                  | 改用浏览器/人工验收把关（见验收文档）                       |
| 部署方式       | 各 app 静态构建产物；CI 用 GitHub Actions（P2）| 前端静态托管即可；CI 守 lint/typecheck/build 基线           |

> 决策记录：

| ID   | 决策                                                     | 备选方案                     | 理由                                                         |
| ---- | -------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------ |
| TD-1 | pnpm workspace + `catalog:` 单点管理依赖版本             | 各包各自声明版本             | 版本只维护一处，避免多端版本漂移                            |
| TD-2 | 一个 monorepo 一个 `shared` 包，子路径导出区分入口       | 拆分 ui/utils 等多包         | 减少包数量与理解成本（用户原则）；`@monorepo/shared` + `@monorepo/shared/mocks` |
| TD-3 | Turborepo 编排任务 + 缓存                                | 仅 pnpm -r / npm scripts     | 增量构建命中缓存，二次构建秒级（V-4）                       |
| TD-4 | 服务端状态用 react-query，会话用 zustand persist         | 全用 redux / 全用 context    | 各司其职；缓存失效驱动列表刷新，跨端数据一致                |
| TD-5 | 共享组件纯 React、禁 import antd/antd-mobile             | 各端各写一套组件             | 唯一能跨 antd(PC)/antd-mobile(H5) 复用；品牌一致（V-3）     |
| TD-6 | 单一 msw handlers 双用（浏览器拦截 + mock-server 驱动）  | 浏览器与服务端两套 mock      | 一份接口逻辑、一份数据源，三端真正串联                      |
| TD-7 | 金额以「分」存储，`Price` 组件负责元展示                 | 直接存元（浮点）             | 避免浮点误差；沿用 `CENTS_PER_YUAN` 约定                    |
| TD-8 | 领域接口/类型按民宿重命名（products→listings、orders→bookings） | 保留旧命名只改数据           | 让 API 与代码自解释为民宿业务，贴合产品重做目标            |

---

## 2. 架构总览

三端共享 `shared`（领域模型/服务/数据层/组件），通过 Vite `/api` 代理打到同一 `mock-server`，形成跨端数据闭环。

```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│ merchant (PC)   │  │ content-ops(PC) │  │ customer (H5)   │
│ 房东中心 antd    │  │ 内容中台 antd    │  │ 途栖 antd-mobile │
│ 房源/预订管理    │  │ 攻略/频道        │  │ 发现/搜/订/预订  │
└───────┬─────────┘  └───────┬─────────┘  └───────┬─────────┘
        │                    │                    │
        └──────────── import @monorepo/shared ────┘
                             │
   ┌─────────────────────────────────────────────────────┐
   │ shared/src                                            │
   │  components(Price/StatusTag/RatingStars/...tokens)    │  ← 品牌组件(纯React)
   │  headless(useListController) · hooks                  │  ← 无头逻辑
   │  queries(react-query) → services(axios) → request     │  ← 数据层
   │  types · constants · utils · libs · mocks(msw)        │  ← 模型/工具/mock
   └──────────────┬────────────────────────────┬──────────┘
                  │ (dev) Vite /api proxy       │ import handlers
                  ▼                             ▼
          ┌───────────────────────────────────────────┐
          │ mock-server (express + msw http-middleware) │  :3000 内存数据源
          └───────────────────────────────────────────┘

编排：Turborepo（turbo.json）统一 dev / build / lint / typecheck，^build 依赖拓扑 + 缓存
```

---

## 3. 模块划分

| 模块                 | 职责                               | 关键文件                                        | 对外接口                          |
| -------------------- | ---------------------------------- | ----------------------------------------------- | --------------------------------- |
| shared/types         | 领域模型与通用类型                 | `types/models.ts`、`types/common.ts`            | Listing/Booking/Article/Channel/User 等 |
| shared/request       | axios 实例、拦截器、token、401     | `request/index.ts`、`request/token.ts`          | `request<T>()`、`configureRequest` |
| shared/services      | 业务接口（按民宿重命名）           | `services/{listing,booking,content,channel,auth}.ts` | `getListingList`、`createBooking` 等 |
| shared/queries       | react-query 封装 + queryKeys       | `queries/*.ts`、`queries/keys.ts`               | `useXxxQuery` / `useXxxMutation`  |
| shared/headless      | 无头逻辑（UI 无关）                | `headless/useListController.ts`                 | `useListController`               |
| shared/components    | 品牌共享组件（纯 React）+ tokens   | `components/{Price,StatusTag,RatingStars,EmptyState,BrandLogo,tokens}.ts(x)` | 组件 + `brandTokens`  |
| shared/constants     | 状态文案/颜色映射、通用常量        | `constants/{booking,content,common}.ts`         | `BOOKING_STATUS_TEXT` 等          |
| shared/utils · libs  | 格式化、dayjs                      | `utils/format.ts`、`libs/dayjs.ts`              | `formatYuan`、`formatDateTime`    |
| shared/mocks         | msw handlers + 内存数据            | `mocks/{handlers,data,browser}.ts`              | `handlers`、`worker`              |
| mock-server          | 复用 handlers 提供 HTTP API        | `src/server.ts`                                 | `:3000/api/*`                     |
| apps/merchant        | 房东中心（房源/预订管理）          | `pages/{ListingManage,BookingList}`             | —                                 |
| apps/content-ops     | 内容中台（攻略/频道）              | `pages/{ArticleList,ChannelManage(P2)}`         | —                                 |
| apps/customer        | 房客端（发现/搜/详情/预订/订单）   | `pages/{Discover,ListingList,ListingDetail,ArticleDetail,MyBookingList}` | — |

---

## 4. 数据模型

### 4.1 实体关系

```
Host(房东/User) 1 ── n Listing(房源) 1 ── n Booking(预订)
                                  ▲
Article(攻略) 0..1 ──────────────┘  (featuredListingId 关联投放)
Channel(目的地频道) ── n Listing / n Article  (运营配置选取)
```

- 一个房东拥有多套房源；一套房源产生多笔预订
- 一篇攻略可关联一套房源（投放到房客端承接下单）
- 一个频道按配置选取若干房源或攻略

### 4.2 数据模型设计

#### Listing 房源（← 原 Product）

| 字段          | 类型    | 说明                     | 约束               |
| ------------- | ------- | ------------------------ | ------------------ |
| id            | string  | 房源 id                  | 主键               |
| hostId        | string  | 所属房东 id（← shopId）  | 必填               |
| title         | string  | 房源名                   | 必填               |
| pricePerNight | number  | 每晚价（← price，单位分）| ≥0                 |
| city          | string  | 所在城市                 | 必填               |
| roomType      | string  | 房型（整套/独立房间…）   | 枚举               |
| capacity      | number  | 可住人数                 | ≥1                 |
| rating        | number  | 评分（0-5）              | 可选               |
| reviewCount   | number  | 评价数                   | 可选               |
| listed        | boolean | 是否在架（← onSale）     | —                  |
| cover         | string  | 封面 emoji               | 可选，默认 🏠      |
| category      | string  | 主题（海景/山野/城市/亲子）| 可选              |

#### Booking 预订（← 原 Order）

| 字段         | 类型         | 说明                        | 约束                    |
| ------------ | ------------ | --------------------------- | ----------------------- |
| id           | string       | 订单号                      | 主键                    |
| hostId       | string       | 所属房东 id                 | 必填                    |
| listingId    | string       | 关联房源 id（← productId）  | 必填                    |
| listingTitle | string       | 房源名快照                  | —                       |
| cover        | string       | 房源封面快照                | —                       |
| guestName    | string       | 房客名（← buyerName）       | 必填                    |
| checkIn      | string(ISO)  | 入住日期                    | 必填                    |
| checkOut     | string(ISO)  | 退房日期                    | > checkIn               |
| nights       | number       | 晚数                        | =checkOut−checkIn       |
| amount       | number       | 总价（单位分）=每晚价×晚数  | ≥0                      |
| status       | BookingStatus| 预订状态                    | 见状态机                |
| createdAt    | string(ISO)  | 下单时间                    | —                       |

**BookingStatus 状态机**：
```
pending(待确认) ──房东确认──▶ confirmed(待入住) ──房东标记──▶ completed(已完成)
      └────────────────────── canceled(已取消) ◀──────────────────┘
```

#### Article 攻略（保留，语义改为目的地/旅居内容）

沿用现有字段，`featuredProductId/Title` → `featuredListingId/Title`；status: draft/published/offline。

#### Channel 目的地频道（保留）

沿用现有字段，`type: "listing" | "article"`（← product）；layout: grid/welfare/rank/topic。

#### User/Host（内存 mock）

| 字段   | 类型   | 说明               |
| ------ | ------ | ------------------ |
| id     | string | 用户 id            |
| name   | string | 昵称               |
| hostId | string | 所属房东 id（← shopId）|

---

## 5. 接口设计

### 5.1 API 端点（统一响应 `ApiResponse<T> = { code, data, msg }`，code=0 为成功）

| 方法 | 路径                          | 说明                       | 请求体/参数                              |
| ---- | ----------------------------- | -------------------------- | ---------------------------------------- |
| POST | /api/auth/login               | 登录（mock）               | { username, password }                   |
| GET  | /api/auth/profile             | 当前用户                   | —                                        |
| POST | /api/auth/logout              | 登出                       | —                                        |
| GET  | /api/listings                 | 房源列表（分页/过滤）      | page,pageSize,hostId?,city?,keyword?,listed? |
| GET  | /api/listings/:id             | 房源详情                   | —                                        |
| PUT  | /api/listings/:id/listed      | 上下架                     | { listed }                               |
| POST | /api/listings                 | 新增房源                   | { hostId,title,pricePerNight,city,roomType,capacity,cover? } |
| GET  | /api/bookings                 | 预订列表（分页/过滤）      | page,pageSize,hostId?,status?,guestName? |
| GET  | /api/bookings/:id             | 预订详情                   | —                                        |
| POST | /api/bookings                 | 房客下单（按晚计价）       | { listingId,guestName,checkIn,checkOut } |
| POST | /api/bookings/:id/confirm     | 房东确认接单               | —                                        |
| POST | /api/bookings/:id/complete    | 房东标记完成               | —                                        |
| GET  | /api/contents                 | 攻略列表（分页/状态过滤）  | page,pageSize,status?                    |
| GET  | /api/contents/:id             | 攻略详情                   | —                                        |
| POST | /api/contents                 | 新建攻略（默认草稿）       | { title,author,summary?,featuredListingId? } |
| POST | /api/contents/:id/publish     | 发布                       | —                                        |
| POST | /api/contents/:id/offline     | 下线                       | —                                        |
| GET  | /api/channels                 | 频道列表（公开配置）       | —                                        |
| GET  | /api/channels/:key            | 频道详情（含选取内容）     | —                                        |

### 5.2 前后端通信契约

- service 层用 `request<T>()` 发起请求，自动解包 `ApiResponse<T>.data`；`code≠0` 抛业务错误
- 请求拦截注入 `Bearer token`；响应 401 清 token 并回调 app 层跳登录
- react-query 以 `queryKeys` 组织缓存；mutation 成功后 `invalidateQueries` 驱动列表刷新
- 三端共享同一 mock 内存数据：运营发布攻略 → 房客端可见；房客下单 → 房东端预订列表可见（跨端串联）
- 下单按晚计价：`amount = listing.pricePerNight × nights`，服务端校验 `checkOut > checkIn`

---

## 6. 目录结构

```
monorepo/
├── apps/
│   ├── merchant/         房东中心 (PC/antd)   pages: ListingManage, BookingList, Login
│   ├── content-ops/      内容中台 (PC/antd)   pages: ArticleList, (ChannelManage P2), Login
│   └── customer/         房客端  (H5/antd-mobile) pages: Discover, ListingList, ListingDetail, ArticleDetail, MyBookingList, Login
├── shared/
│   └── src/
│       ├── components/   ← 新增：Price, StatusTag, RatingStars, EmptyState, BrandLogo, tokens
│       ├── headless/     useListController
│       ├── hooks/        usePagination …
│       ├── queries/      listing, booking, content, channel, auth, keys
│       ├── services/     listing, booking, content, channel, auth
│       ├── request/      axios 实例 + token
│       ├── constants/    booking/content 状态文案与颜色、common
│       ├── types/        models, common
│       ├── utils/ libs/  format, dayjs
│       ├── mocks/        handlers, data, browser
│       └── index.ts      主入口（子路径：./mocks、./mocks/browser）
├── mock-server/          复用 shared/mocks 的 express 服务 (:3000)
├── turbo.json            ← 新增：任务编排与缓存
├── .changeset/           ← 新增(P2)：版本与变更日志
├── .github/workflows/    ← 新增(P2)：CI（lint+typecheck+build）
├── pnpm-workspace.yaml   packages + catalog
├── tsconfig.base.json
├── eslint.config.js
└── docs/homestay-platform/
```

---

## 7. 环境与部署

### 7.1 开发环境

- 依赖安装：`pnpm install`
- 一键全启：`pnpm dev:all`（并行 mock + 三端；见 V-1）
- 单端启动：`pnpm dev:merchant` / `dev:content` / `dev:customer`；`pnpm mock` 单起 mock
- 端口：mock-server `:3000`；各 app Vite `/api` 代理到 `:3000`
- 环境变量：无强制项；`request` 层 `configureRequest` 由各 app 启动时注入 baseURL/401 处理

### 7.2 构建与 CI

- 构建：`pnpm build`（经 Turborepo `turbo run build`，`^build` 拓扑 + 缓存；二次构建命中缓存 V-4）
- 校验：`pnpm lint`、`pnpm typecheck`
- 版本发布（P2）：changesets `add` → `version` 管理 `shared` 版本与 CHANGELOG（V-16）
- CI（P2）：GitHub Actions 触发 `pnpm install` + `turbo run lint typecheck build`（不跑单测，V-17）

---

## 8. 安全考虑

| 风险                         | 处置                                                             |
| ---------------------------- | ---------------------------------------------------------------- |
| 未鉴权访问页面               | `RequireAuth` 守卫路由，未登录跳 `/login`                        |
| token 泄露/失效              | token 存 zustand persist + 共享 token 存储；401 自动清理并跳登录 |
| mock-server 无鉴权暴露(:3000)| 仅本地开发用，不含真实数据；不用于生产（文档明示）              |
| 金额浮点误差                 | 全链路以「分」为整数存储，仅展示层转元                          |

> 说明：本项目为 monorepo 标准 + mock 演示，登录/鉴权均为模拟，不含真实身份体系与生产后端。

---

## 9. 变更记录

| 版本 | 日期             | 变更内容           | 影响范围 |
| ---- | ---------------- | ------------------ | -------- |
| v1   | 2026-07-10 17:00 | 首次编写技术架构（民宿领域重构 + shared/components + Turborepo/changesets/CI） | 全部 |
