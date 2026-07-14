import type { Article, Booking, Channel, Listing, User } from "../types";

/**
 * 演示登录用户。房东 / 房客共用同一登录接口：
 * - 房东端用 hostId 查询自己名下的房源/预订
 * - 房客端用 name 作为房客身份下单、查"我的订单"
 */
export const mockUser: User = {
  id: "10093261",
  name: "林悦",
  hostId: "host_1",
};

/** 演示房东 */
export const DEMO_HOST_ID = "host_1";

/** 演示用房源（均属于 host_1，每晚价单位：分） */
export const mockListings: Listing[] = [
  {
    id: "l_1",
    hostId: DEMO_HOST_ID,
    title: "洱海全景海景房 · 整套",
    pricePerNight: 68800,
    city: "大理",
    roomType: "entire",
    capacity: 4,
    rating: 4.9,
    reviewCount: 128,
    listed: true,
    cover: "🏖️",
    category: "seaside",
  },
  {
    id: "l_2",
    hostId: DEMO_HOST_ID,
    title: "莫干山竹林小院 · 独栋",
    pricePerNight: 128000,
    city: "湖州",
    roomType: "entire",
    capacity: 6,
    rating: 4.8,
    reviewCount: 96,
    listed: true,
    cover: "🎋",
    category: "mountain",
  },
  {
    id: "l_3",
    hostId: DEMO_HOST_ID,
    title: "西湖边法式复古公寓",
    pricePerNight: 79000,
    city: "杭州",
    roomType: "entire",
    capacity: 2,
    rating: 4.7,
    reviewCount: 210,
    listed: true,
    cover: "🏡",
    category: "city",
  },
  {
    id: "l_4",
    hostId: DEMO_HOST_ID,
    title: "终南山观星木屋",
    pricePerNight: 56000,
    city: "西安",
    roomType: "entire",
    capacity: 4,
    rating: 4.6,
    reviewCount: 54,
    listed: false,
    cover: "⛰️",
    category: "mountain",
  },
  {
    id: "l_5",
    hostId: DEMO_HOST_ID,
    title: "鼓浪屿海岛独立房",
    pricePerNight: 52000,
    city: "厦门",
    roomType: "private",
    capacity: 2,
    rating: 4.9,
    reviewCount: 302,
    listed: true,
    cover: "🌊",
    category: "seaside",
  },
  {
    id: "l_6",
    hostId: DEMO_HOST_ID,
    title: "宽窄巷子亲子套房",
    pricePerNight: 61000,
    city: "成都",
    roomType: "entire",
    capacity: 5,
    rating: 4.8,
    reviewCount: 178,
    listed: true,
    cover: "🏮",
    category: "family",
  },
  {
    id: "l_7",
    hostId: DEMO_HOST_ID,
    title: "阳朔漓江竹筏营地",
    pricePerNight: 29900,
    city: "桂林",
    roomType: "shared",
    capacity: 8,
    rating: 4.5,
    reviewCount: 63,
    listed: true,
    cover: "⛺",
    category: "mountain",
  },
  {
    id: "l_8",
    hostId: DEMO_HOST_ID,
    title: "三亚湾无边泳池别墅",
    pricePerNight: 258000,
    city: "三亚",
    roomType: "entire",
    capacity: 8,
    rating: 5.0,
    reviewCount: 87,
    listed: true,
    cover: "🏝️",
    category: "seaside",
  },
];

/**
 * 内容运营挂载的「关联房源」（每晚价单位：分）。
 * 这些房源由内容侧投放，不进入房东端货架，因此单列一份，
 * 但同样落到 host_1，下单后房东端可见，保持跨端串联。
 */
export const mockFeaturedListings: Listing[] = [
  {
    id: "feat_desert",
    hostId: DEMO_HOST_ID,
    title: "敦煌沙漠星空帐篷",
    pricePerNight: 39900,
    city: "敦煌",
    roomType: "entire",
    capacity: 2,
    rating: 4.7,
    reviewCount: 45,
    listed: true,
    cover: "🏜️",
    category: "mountain",
  },
  {
    id: "feat_ancient",
    hostId: DEMO_HOST_ID,
    title: "平遥古城四合院",
    pricePerNight: 46000,
    city: "晋中",
    roomType: "entire",
    capacity: 6,
    rating: 4.6,
    reviewCount: 71,
    listed: true,
    cover: "🏯",
    category: "city",
  },
];

/** 演示用预订（内存数据，确认/下单会就地更新，关联到具体房源） */
export const mockBookings: Booking[] = [
  {
    id: "202607120001",
    hostId: DEMO_HOST_ID,
    listingId: "l_1",
    listingTitle: "洱海全景海景房 · 整套",
    cover: "🏖️",
    guestName: "张三",
    checkIn: "2026-07-12",
    checkOut: "2026-07-14",
    nights: 2,
    amount: 137600,
    status: "pending",
    createdAt: "2026-07-10T10:00:00+08:00",
  },
  {
    id: "202606280003",
    hostId: DEMO_HOST_ID,
    listingId: "l_2",
    listingTitle: "莫干山竹林小院 · 独栋",
    cover: "🎋",
    guestName: "林悦",
    checkIn: "2026-06-28",
    checkOut: "2026-06-30",
    nights: 2,
    amount: 256000,
    status: "confirmed",
    createdAt: "2026-06-27T11:30:00+08:00",
  },
  {
    id: "202607010004",
    hostId: DEMO_HOST_ID,
    listingId: "l_6",
    listingTitle: "宽窄巷子亲子套房",
    cover: "🏮",
    guestName: "李四",
    checkIn: "2026-07-01",
    checkOut: "2026-07-03",
    nights: 2,
    amount: 122000,
    status: "confirmed",
    createdAt: "2026-06-30T09:10:00+08:00",
  },
  {
    id: "202606100005",
    hostId: DEMO_HOST_ID,
    listingId: "l_3",
    listingTitle: "西湖边法式复古公寓",
    cover: "🏡",
    guestName: "林悦",
    checkIn: "2026-06-10",
    checkOut: "2026-06-12",
    nights: 2,
    amount: 158000,
    status: "completed",
    createdAt: "2026-06-09T20:15:00+08:00",
  },
  {
    id: "202606050002",
    hostId: DEMO_HOST_ID,
    listingId: "l_5",
    listingTitle: "鼓浪屿海岛独立房",
    cover: "🌊",
    guestName: "林悦",
    checkIn: "2026-06-05",
    checkOut: "2026-06-07",
    nights: 2,
    amount: 104000,
    status: "completed",
    createdAt: "2026-06-04T16:20:00+08:00",
  },
];

/** 演示用攻略（运营发布，可关联房源并投放到房客端首页） */
export const mockArticles: Article[] = [
  {
    id: "art_1",
    title: "大理洱海｜住进一间面朝海的房子",
    author: "途栖旅居",
    status: "published",
    summary:
      "从苍山到洱海，挑一间推窗即景的民宿，看日出日落，慢下来住几天，把旅行过成生活。",
    cover: "🌅",
    views: 12840,
    createdAt: "2026-06-20T09:00:00+08:00",
    publishedAt: "2026-06-21T10:00:00+08:00",
    featuredListingId: "l_1",
    featuredListingTitle: "洱海全景海景房 · 整套",
  },
  {
    id: "art_2",
    title: "新房东入驻指引（草稿）",
    author: "途栖学院",
    status: "draft",
    summary: "从房源资料准备到首单达成，一篇讲清新房东上手的全流程。",
    views: 0,
    createdAt: "2026-06-25T14:30:00+08:00",
  },
  {
    id: "art_3",
    title: "莫干山避暑｜藏在竹海里的小院",
    author: "山野研究所",
    status: "published",
    summary:
      "离城不远的山间民宿，清晨鸟鸣、午后竹荫，适合周末逃离城市，住进一片清凉。",
    cover: "🏞️",
    views: 8620,
    createdAt: "2026-06-19T11:20:00+08:00",
    publishedAt: "2026-06-19T18:00:00+08:00",
    featuredListingId: "l_2",
    featuredListingTitle: "莫干山竹林小院 · 独栋",
  },
  {
    id: "art_4",
    title: "已过期的城市漫游活动",
    author: "活动中心",
    status: "offline",
    summary: "该活动已结束，敬请关注下一期上新。",
    views: 2100,
    createdAt: "2026-05-30T08:00:00+08:00",
    publishedAt: "2026-06-01T08:00:00+08:00",
  },
  {
    id: "art_5",
    title: "三亚湾｜在无边泳池边看落日",
    author: "海岛旅行家",
    status: "published",
    summary:
      "私享无边泳池、步行到海滩，一价住进面朝大海的度假别墅，把夏天泡进海风里。",
    cover: "🏝️",
    views: 9560,
    createdAt: "2026-06-22T15:00:00+08:00",
    publishedAt: "2026-06-22T16:00:00+08:00",
    featuredListingId: "l_8",
    featuredListingTitle: "三亚湾无边泳池别墅",
  },
  {
    id: "art_6",
    title: "成都亲子游｜宽窄巷子边的家",
    author: "亲子研究所",
    status: "published",
    summary:
      "步行逛宽窄巷子、吃遍街头小吃，带娃出行选一间亲子套房，一家人住得宽敞又安心。",
    cover: "🏮",
    views: 4310,
    createdAt: "2026-06-18T09:30:00+08:00",
    publishedAt: "2026-06-18T10:00:00+08:00",
    featuredListingId: "l_6",
    featuredListingTitle: "宽窄巷子亲子套房",
  },
  {
    id: "art_7",
    title: "敦煌沙漠｜住进一顶星空帐篷",
    author: "大漠向导",
    status: "published",
    summary:
      "白天骑骆驼看鸣沙山，夜里躺进帐篷数星星，沙漠里的一晚，是很多人一生的心愿。",
    cover: "🏜️",
    views: 3560,
    createdAt: "2026-06-15T18:40:00+08:00",
    publishedAt: "2026-06-15T19:00:00+08:00",
    featuredListingId: "feat_desert",
    featuredListingTitle: "敦煌沙漠星空帐篷",
  },
];

/**
 * 演示用发现页频道配置（模拟后端运营后台下发）。
 * ChannelSeed 在公开配置基础上多了「内容选取规则」，仅服务端使用。
 */
export interface ChannelSeed extends Channel {
  /** 房源频道：按 id 选取，缺省取全部在架 */
  listingIds?: string[];
  /** 文章频道：按 id 选取，缺省取全部已发布 */
  articleIds?: string[];
  /** 文章频道排序：按浏览量 */
  sort?: "views";
}

export const mockChannels: ChannelSeed[] = [
  {
    key: "seaside",
    title: "海边度假",
    subtitle: "面朝大海的房子，住进夏天",
    emoji: "🌊",
    entryBg: "#E7F3FF",
    gradient: "linear-gradient(135deg,#3B82F6 0%,#22C55E 100%)",
    type: "listing",
    layout: "grid",
    listingIds: ["l_1", "l_5", "l_8"],
  },
  {
    key: "mountain",
    title: "山野秘境",
    subtitle: "藏进山林竹海，慢下来住几天",
    emoji: "⛰️",
    entryBg: "#EAF7EC",
    gradient: "linear-gradient(135deg,#22C55E 0%,#0EA5A4 100%)",
    type: "listing",
    layout: "grid",
    listingIds: ["l_2", "l_4", "l_7", "feat_desert"],
  },
  {
    key: "rank",
    title: "人气榜单",
    subtitle: "大家都在看的旅途好文",
    emoji: "🔥",
    entryBg: "#FFE9EC",
    gradient: "linear-gradient(135deg,#FF6A6A 0%,#FF2D55 100%)",
    type: "article",
    layout: "rank",
    sort: "views",
  },
  {
    key: "welfare",
    title: "限时特惠",
    subtitle: "精选房源限时折扣，会员专享价",
    emoji: "🎁",
    entryBg: "#FFF1EA",
    gradient: "linear-gradient(135deg,#FF9F45 0%,#FF5E3A 100%)",
    type: "listing",
    layout: "welfare",
    discount: 0.8,
    listingIds: ["l_3", "l_6", "l_8"],
  },
];
