/** 预订状态 */
export type BookingStatus =
  | "pending" // 待确认（房客已提交，待房东接单）
  | "confirmed" // 待入住（房东已确认接单）
  | "completed" // 已完成（已退房）
  | "canceled"; // 已取消

/** 登录用户（房东 / 房客共用同一登录接口） */
export interface User {
  id: string;
  name: string;
  avatar?: string;
  /** 所属房东 id：房东端用它查自己名下的房源/预订 */
  hostId: string;
}

/** 房型 */
export type RoomType =
  | "entire" // 整套
  | "private" // 独立房间
  | "shared"; // 合住

/** 房源 */
export interface Listing {
  id: string;
  hostId: string;
  title: string;
  /** 每晚价，单位：分 */
  pricePerNight: number;
  /** 所在城市 */
  city: string;
  /** 房型 */
  roomType: RoomType;
  /** 可住人数 */
  capacity: number;
  /** 评分 0-5 */
  rating?: number;
  /** 评价数 */
  reviewCount?: number;
  /** 是否在架 */
  listed: boolean;
  /** 封面图（emoji 或图片 URL） */
  cover?: string;
  /** 主题分类：seaside/mountain/city/family */
  category?: string;
}

/** 预订订单 */
export interface Booking {
  id: string;
  hostId: string;
  /** 关联房源 id */
  listingId: string;
  /** 房源名称快照 */
  listingTitle?: string;
  /** 房源封面快照（emoji 或图片 URL） */
  cover?: string;
  /** 房客名 */
  guestName: string;
  /** 入住日期，ISO 字符串 */
  checkIn: string;
  /** 退房日期，ISO 字符串 */
  checkOut: string;
  /** 晚数 */
  nights: number;
  /** 总价 = 每晚价 × 晚数，单位：分 */
  amount: number;
  status: BookingStatus;
  /** 下单时间，ISO 字符串 */
  createdAt: string;
}

/** 内容（攻略）状态 */
export type ContentStatus =
  | "draft" // 草稿
  | "published" // 已发布
  | "offline"; // 已下线

/** 频道内容类型 */
export type ChannelContentType = "listing" | "article";

/** 频道内容的展示布局 */
export type ChannelLayout = "grid" | "welfare" | "rank" | "topic";

/** 发现页运营频道（由后端配置下发） */
export interface Channel {
  key: string;
  title: string;
  /** 频道副标题/导语 */
  subtitle: string;
  /** 入口与头部展示的图标 emoji */
  emoji: string;
  /** 发现页入口图标底色 */
  entryBg: string;
  /** 频道页头部渐变 */
  gradient: string;
  /** 内容类型 */
  type: ChannelContentType;
  /** 频道页内容布局 */
  layout: ChannelLayout;
  /** 限时折扣(0-1)，房源福利频道可选 */
  discount?: number;
}

/** 频道详情：配置 + 解析出的内容 */
export interface ChannelDetail {
  channel: Channel;
  listings?: Listing[];
  articles?: Article[];
}

/** 运营发布的目的地/旅居攻略 */
export interface Article {
  id: string;
  title: string;
  /** 作者昵称 */
  author: string;
  status: ContentStatus;
  /** 内容摘要/导语 */
  summary?: string;
  /** 封面图（可为图片 URL 或占位 emoji） */
  cover?: string;
  /** 浏览量 */
  views: number;
  /** 创建时间，ISO 字符串 */
  createdAt: string;
  /** 发布时间，ISO 字符串；未发布为空 */
  publishedAt?: string;
  /** 关联/推荐的房源 id（内容侧挂载，投放到房客端） */
  featuredListingId?: string;
  /** 关联房源名称快照 */
  featuredListingTitle?: string;
}
