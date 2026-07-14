# 实现计划

> 说明：本项目按用户决策**不写单元测试**，各步骤的「测试点」以 `pnpm typecheck` / `pnpm lint` / `pnpm build` 作为代码级验证，业务行为在 §8 用浏览器/人工逐条验收（V-x）。
> 领域重命名：Product→Listing、Order→Booking、shopId→hostId、price→pricePerNight、onSale→listed、buyerName→guestName、featuredProductId→featuredListingId、/products→/listings、/orders→/bookings。

## P1：民宿领域重构 + 三端业务闭环 + 共享组件 + Turborepo

> 完成后用户可以：一键启动 mock + 三端；房东管理房源与预订；运营编排攻略并投放；房客发现/搜索/看详情/选日期下单/看我的订单；三端复用同一套品牌组件；二次构建命中 Turborepo 缓存。

### P1-S1: Turborepo 接入与根脚本编排

- [ ] 完成

| 属性         | 内容                                                                 |
| ------------ | -------------------------------------------------------------------- |
| 功能描述     | 引入 turbo，配置 build/lint/typecheck/dev 任务与缓存，根脚本改走 turbo |
| 涉及文件     | `turbo.json`(新增)、`package.json`(scripts/devDep turbo)、`.gitignore`(.turbo) |
| 对应验收标准 | V-1, V-4                                                              |
| 测试点       | `pnpm build` 两次，第二次命中缓存（FULL TURBO）；`pnpm dev:all` 可并行起 |
| 前置依赖     | 无                                                                   |
| 可并行       | 是（与 P1-S2 不同文件）                                              |

**实现要点**：
- `turbo.json`：`build` 设 `dependsOn: ["^build"]` 与 `outputs: ["dist/**"]`；`lint`/`typecheck` 无输出；`dev` 设 `cache:false, persistent:true`
- 保留现有 `dev:all`（concurrently 起 mock+三端），`build/lint/typecheck` 改为 `turbo run ...`

---

### P1-S2: shared 领域类型与常量重构

- [ ] 完成

| 属性         | 内容                                                                       |
| ------------ | -------------------------------------------------------------------------- |
| 功能描述     | 重写领域模型为民宿；新增 Booking 状态机；重构状态文案/颜色常量               |
| 涉及文件     | `shared/src/types/models.ts`、`shared/src/types/common.ts`(不变)、`shared/src/constants/{booking,content,common}.ts`、`constants/index.ts` |
| 对应验收标准 | V-2                                                                        |
| 测试点       | `pnpm --filter @monorepo/shared typecheck` 通过                            |
| 前置依赖     | 无                                                                         |
| 可并行       | 是（与 P1-S1 不同文件）                                                    |

**实现要点**：
- `Listing`：id, hostId, title, pricePerNight(分), city, roomType, capacity, rating?, reviewCount?, listed, cover?, category?
- `Booking`：id, hostId, listingId, listingTitle?, cover?, guestName, checkIn, checkOut, nights, amount(分), status, createdAt
- `BookingStatus = "pending" | "confirmed" | "completed" | "canceled"`
- `Article`：`featuredProductId/Title` → `featuredListingId/Title`；`Channel.type: "listing" | "article"`
- 常量：`BOOKING_STATUS_TEXT/COLOR`、`CONTENT_STATUS_TEXT/COLOR`、`ROOM_TYPE_OPTIONS`、`CATEGORY_OPTIONS`（海景/山野/城市/亲子）、`CENTS_PER_YUAN`

---

### P1-S3: shared 数据层重构（services + queries + utils）

- [ ] 完成

| 属性         | 内容                                                                         |
| ------------ | ---------------------------------------------------------------------------- |
| 功能描述     | 按民宿接口重写 service 与 react-query 封装、queryKeys、金额/晚数格式化工具     |
| 涉及文件     | `shared/src/services/{listing,booking,content,channel,auth}.ts`+`index.ts`、`shared/src/queries/{listing,booking,content,channel,auth,keys}.ts`+`index.ts`、`shared/src/utils/format.ts` |
| 对应验收标准 | V-2, V-11, V-13                                                              |
| 测试点       | shared typecheck 通过；接口路径/入参与 architecture §5.1 一致                 |
| 前置依赖     | P1-S2                                                                        |
| 可并行       | 是（与 P1-S4、P1-S5 不同文件，均依赖 S2）                                    |

**实现要点**：
- listing：`getListingList(query{page,pageSize,hostId?,city?,keyword?,listed?})`、`getListingDetail`、`toggleListingListed`、`createListing`
- booking：`getBookingList(query{...hostId?,status?,guestName?})`、`getBookingDetail`、`createBooking({listingId,guestName,checkIn,checkOut})`、`confirmBooking`、`completeBooking`
- content/channel/auth：沿用结构，路径/字段随重命名
- queries：对应 `useXxxQuery/useXxxMutation`，mutation 成功 `invalidateQueries`
- utils：`formatYuan`、`formatNightly`(¥x/晚)、`calcNights(checkIn,checkOut)`

---

### P1-S4: shared/mocks 民宿数据与接口重构

- [ ] 完成

| 属性         | 内容                                                                     |
| ------------ | ------------------------------------------------------------------------ |
| 功能描述     | 全量替换 mock 数据为民宿场景；handlers 改为 listings/bookings/... 端点     |
| 涉及文件     | `shared/src/mocks/data.ts`、`shared/src/mocks/handlers.ts`、`mocks/browser.ts`(不变) |
| 对应验收标准 | V-9, V-10, V-11, V-13                                                    |
| 测试点       | shared typecheck；mock-server 启动后 `curl /api/listings` 返回民宿数据    |
| 前置依赖     | P1-S2                                                                     |
| 可并行       | 是（与 P1-S3、P1-S5 不同文件）                                           |

**实现要点**：
- 数据：房东用户、6-8 套房源（大理/莫干山/杭州/西安…，emoji 封面、评分、城市、房型）、若干预订、7 篇目的地攻略（关联房源）、4 个目的地频道
- handlers：`/listings`(过滤 hostId/city/keyword/listed)、`/listings/:id`、`PUT /listings/:id/listed`、`POST /listings`、`/bookings`(过滤)、`POST /bookings`(按晚计价、校验 checkOut>checkIn)、`/bookings/:id/confirm`、`/complete`、contents/channels 随重命名
- 保持"下单→房东端可见""发布→房客端可见"的跨端串联

---

### P1-S5: shared/components 品牌共享组件

- [ ] 完成

| 属性         | 内容                                                                       |
| ------------ | -------------------------------------------------------------------------- |
| 功能描述     | 新增纯 React 品牌组件与 tokens，三端复用，不依赖 antd/antd-mobile           |
| 涉及文件     | `shared/src/components/{tokens.ts,Price.tsx,StatusTag.tsx,RatingStars.tsx,EmptyState.tsx,BrandLogo.tsx,index.ts}` |
| 对应验收标准 | V-3                                                                        |
| 测试点       | shared typecheck；组件不 import antd/antd-mobile（可 grep 校验）           |
| 前置依赖     | P1-S2                                                                       |
| 可并行       | 是（与 P1-S3、P1-S4 不同文件）                                            |

**实现要点**：
- `tokens.ts`：`brandTokens`（primary #FF6A3D、deep #E85333、gradient、语义色、radius、shadow、H5/PC 底色），供各端 theme.ts / global.css 引用
- `Price`：value(分)→元展示，`¥` 前缀，`suffix?`(/晚)、`size`
- `StatusTag`：接收 `kind: "booking"|"content"|"listing"` + status，映射文案+颜色，纯内联样式 span
- `RatingStars`：★ + 评分 + 评价数
- `EmptyState`：emoji + 文案；`BrandLogo`：mark + 名称 + 子名
- 组件仅用内联 style / 简单 className，保证跨 UI 库无副作用

---

### P1-S6: shared 主入口导出 + mock-server 联通验证

- [ ] 完成

| 属性         | 内容                                                              |
| ------------ | ----------------------------------------------------------------- |
| 功能描述     | shared index 导出 components；验证 mock-server 复用新 handlers 正常 |
| 涉及文件     | `shared/src/index.ts`、`mock-server/src/server.ts`(通常不改)       |
| 对应验收标准 | V-1                                                               |
| 测试点       | `pnpm mock` 启动无错；`/api/listings`、`/api/bookings` 可访问      |
| 前置依赖     | P1-S3, P1-S4, P1-S5                                               |
| 可并行       | 否（汇合点）                                                      |

**实现要点**：
- `index.ts` 增加 `export * from "./components"`
- 确认 `@monorepo/shared/mocks` 子路径仍有效，mock-server 无需改动

---

### P1-S7: 房东中心（merchant）改造

- [ ] 完成

| 属性         | 内容                                                                       |
| ------------ | -------------------------------------------------------------------------- |
| 功能描述     | 品牌换途栖房东中心；房源管理(←商品管理) + 预订管理(←订单管理)               |
| 涉及文件     | `apps/merchant/src/theme.ts`、`layouts/BasicLayout.tsx`、`pages/Login`、`pages/ListingManage`(←ProductManage)、`pages/BookingList`(←OrderList)、`router/index.tsx`、`styles/global.css` |
| 对应验收标准 | V-3, V-5, V-6, V-7                                                         |
| 测试点       | merchant typecheck/build；浏览器走 V-5/6/7                                  |
| 前置依赖     | P1-S6                                                                       |
| 可并行       | 是（与 P1-S8、P1-S9 不同 app）                                             |

**实现要点**：
- theme：primary 引 `brandTokens`；brand 名「途栖 / 房东中心」
- ListingManage：表格(房源+封面/城市/房型/每晚价 Price/房态 StatusTag/上下架)、新增房源 Modal（每晚价元录入转分、城市、房型、可住人数、封面）
- BookingList：表格(订单号/房源/房客/入住-退房/金额 Price/状态 StatusTag)、确认接单/标记完成
- 复用 `useListController`；金额用共享 `Price`，状态用共享 `StatusTag`

---

### P1-S8: 内容中台（content-ops）改造

- [ ] 完成

| 属性         | 内容                                                                 |
| ------------ | -------------------------------------------------------------------- |
| 功能描述     | 品牌换途栖内容中台；攻略内容管理语义化为目的地/旅居，关联房源          |
| 涉及文件     | `apps/content-ops/src/theme.ts`、`layouts/BasicLayout.tsx`、`pages/Login`、`pages/ArticleList`、`router/index.tsx`、`styles/global.css` |
| 对应验收标准 | V-3, V-8, V-9                                                        |
| 测试点       | content-ops typecheck/build；浏览器走 V-8/9                           |
| 前置依赖     | P1-S6                                                                 |
| 可并行       | 是（与 P1-S7、P1-S9 不同 app）                                       |

**实现要点**：
- theme：白色侧栏（与房东端一致设计系统），brand「途栖 / 内容中台」
- ArticleList：内容语义改旅居攻略，关联房源 Tag、状态 StatusTag、新建/发布/下线
- 表格状态列用共享 `StatusTag(kind="content")`

---

### P1-S9: 房客端（customer）改造

- [ ] 完成

| 属性         | 内容                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------- |
| 功能描述     | 品牌换途栖房客端；发现/房源列表/房源详情预订/攻略详情/我的订单全套改造，新增选日期下单     |
| 涉及文件     | `apps/customer/src/theme.ts`、`styles/global.css`、`layouts/AppLayout.tsx`、`pages/Login`、`pages/Discover`(←Home)、`pages/ListingList`(←ProductList)、`pages/ListingDetail`(新增)、`pages/ArticleDetail`、`pages/MyBookingList`(←MyOrderList)、`router/index.tsx` |
| 对应验收标准 | V-3, V-10, V-11, V-12, V-13, V-14                                                        |
| 测试点       | customer typecheck/build；浏览器走 V-10~14                                                |
| 前置依赖     | P1-S6                                                                                     |
| 可并行       | 是（与 P1-S7、P1-S8 不同 app）                                                           |

**实现要点**：
- Discover：途栖渐变头部 + 目的地频道入口 + 攻略 feed（关联房源改为正文内标签，按 design v4）
- ListingList：搜索 + 房型/主题筛选 + 房源卡（Price/RatingStars）
- ListingDetail(新增)：头图 + 设施 chip + 入住/退房日期选择(antd-mobile) + 底部下单条（按晚计价 Price）→ createBooking
- ArticleDetail：攻略内容 + 关联房源承接卡（跳详情/预订）
- MyBookingList：预订卡（房源/日期/金额/StatusTag）
- 路由：`/`(Discover)、`/listings`、`/listings/:id`、`/articles/:id`、`/bookings`

---

### P1-S10: 根 README 与复制文档

- [ ] 完成

| 属性         | 内容                                                             |
| ------------ | ---------------------------------------------------------------- |
| 功能描述     | 编写根 README：monorepo 结构、目录约定、启动方式、如何新增端/包    |
| 涉及文件     | `README.md`                                                      |
| 对应验收标准 | V-15                                                            |
| 测试点       | 按文档能定位约定并照做新增端/包（人工核对）                       |
| 前置依赖     | P1-S7, P1-S8, P1-S9                                             |
| 可并行       | 否（依赖三端定型）                                              |

**实现要点**：
- 结构总览、`shared` 分层与子路径导出约定、catalog 依赖约定、Turborepo 命令、"新增一个端 / 在 shared 加一层"的步骤清单

---

### P1 并行调度

| 批次    | 步骤                     | 是否并行 | 备注                             |
| ------- | ------------------------ | -------- | -------------------------------- |
| 第 1 批 | P1-S1, P1-S2             | 是       | Turborepo 与 shared 类型不同文件 |
| 第 2 批 | P1-S3, P1-S4, P1-S5      | 是       | 均依赖 S2，彼此不同文件（子任务并行）|
| 第 3 批 | P1-S6                    | 否       | 数据层/mock/组件汇合点           |
| 第 4 批 | P1-S7, P1-S8, P1-S9      | 是       | 三端独立（子任务并行），均依赖 S6 |
| 第 5 批 | P1-S10                   | 否       | 依赖三端定型                     |

---

## P2：工程发布标准 + 运营增强

> 完成后用户可以：用 changesets 规范发版；CI 自动守质量基线；运营配置首页频道；房东看经营概览。

### P2-S1: changesets 版本管理

- [ ] 完成

| 属性         | 内容                                                     |
| ------------ | -------------------------------------------------------- |
| 功能描述     | 接入 changesets，管理 `shared` 版本与 CHANGELOG           |
| 涉及文件     | `.changeset/config.json`、`package.json`(devDep+scripts) |
| 对应验收标准 | V-16                                                    |
| 测试点       | `changeset` add→version 生成变更集并更新版本/CHANGELOG    |
| 前置依赖     | 无                                                       |
| 可并行       | 是                                                       |

**实现要点**：
- config 指定 baseBranch、access；scripts 加 `changeset` / `version-packages`

---

### P2-S2: CI 流水线（GitHub Actions）

- [ ] 完成

| 属性         | 内容                                                       |
| ------------ | ---------------------------------------------------------- |
| 功能描述     | CI 自动跑 install + lint + typecheck + build（不含单测）    |
| 涉及文件     | `.github/workflows/ci.yml`                                  |
| 对应验收标准 | V-17                                                      |
| 测试点       | 工作流语法有效；本地 `turbo run lint typecheck build` 全绿  |
| 前置依赖     | P1-S1                                                       |
| 可并行       | 是                                                         |

**实现要点**：
- pnpm/action-setup + setup-node cache；`turbo run lint typecheck build`

---

### P2-S3: 内容中台·频道配置

- [ ] 完成

| 属性         | 内容                                             |
| ------------ | ------------------------------------------------ |
| 功能描述     | 运营配置首页目的地频道并投放房源                  |
| 涉及文件     | `apps/content-ops/src/pages/ChannelManage`、`shared` channel service/mock 扩展、router/menu |
| 对应验收标准 | V-18                                            |
| 测试点       | 配置后房客端首页频道按配置展示（浏览器）          |
| 前置依赖     | P1-S8                                            |
| 可并行       | 是（与 P2-S4 不同 app）                          |

---

### P2-S4: 房东中心·经营概览

- [ ] 完成

| 属性         | 内容                                             |
| ------------ | ------------------------------------------------ |
| 功能描述     | 房东经营指标看板（房源数/预订数/待处理）          |
| 涉及文件     | `apps/merchant/src/pages/Dashboard`、router/menu、（可选）shared 汇总接口 |
| 对应验收标准 | V-19                                            |
| 测试点       | 概览页展示正确指标（浏览器）                      |
| 前置依赖     | P1-S7                                            |
| 可并行       | 是（与 P2-S3 不同 app）                          |

---

### P2 并行调度

| 批次    | 步骤                | 是否并行 | 备注                     |
| ------- | ------------------- | -------- | ------------------------ |
| 第 1 批 | P2-S1, P2-S2        | 是       | 发版与 CI 不同文件       |
| 第 2 批 | P2-S3, P2-S4        | 是       | 运营端与房东端不同 app   |

---

## P3（暂列，不排步骤）

- 房源按日期房态/日历（V-P3）
- 房客评价与评分体系
- e2e（Playwright）与可视化组件文档

---

## 变更记录

| 版本 | 日期             | 变更内容           | 影响范围 |
| ---- | ---------------- | ------------------ | -------- |
| v1   | 2026-07-10 17:00 | 首次编写实现计划（P1 十步 + P2 四步 + 并行调度） | 全部 |
