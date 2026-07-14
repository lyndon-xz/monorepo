import { http, HttpResponse } from "msw";
import type {
  ApiResponse,
  Article,
  Booking,
  Channel,
  ChannelDetail,
  Listing,
  PageResult,
} from "../types";
import {
  mockArticles,
  mockBookings,
  mockChannels,
  mockFeaturedListings,
  mockListings,
  mockUser,
} from "./data";

/** 可预订的房源池：货架房源 + 内容侧投放的关联房源 */
const allListings = () => [...mockListings, ...mockFeaturedListings];

/** 包装成后端约定的成功响应 */
const ok = <T>(data: T): ApiResponse<T> => ({ code: 0, data, msg: "" });

/** 包装成后端约定的业务错误响应（code 非 0） */
const fail = (msg: string, code = 1): ApiResponse<null> => ({
  code,
  data: null,
  msg,
});

function paginate<T>(list: T[], page: number, pageSize: number): PageResult<T> {
  const start = (page - 1) * pageSize;
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
    page,
    pageSize,
  };
}

function readPage(url: string) {
  const params = new URL(url).searchParams;
  return {
    page: Number(params.get("page") ?? 1),
    pageSize: Number(params.get("pageSize") ?? 20),
  };
}

/** 计算晚数（至少 1 晚） */
function diffNights(checkIn: string, checkOut: string): number {
  const ms = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.max(1, Math.round(ms / (24 * 60 * 60 * 1000)));
}

/** msw 请求处理器：三端共享同一份内存数据，实现跨端串联 */
export const handlers = [
  // ── 鉴权 ─────────────────────────────────────────────
  http.post("/api/auth/login", () =>
    HttpResponse.json(ok({ token: "mock-token", user: mockUser }))
  ),
  http.get("/api/auth/profile", () => HttpResponse.json(ok(mockUser))),
  http.post("/api/auth/logout", () => HttpResponse.json(ok(null))),

  // ── 房源：支持按房东 / 城市 / 关键字 / 是否在架过滤 ────
  http.get("/api/listings", ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = readPage(request.url);
    const hostId = url.searchParams.get("hostId");
    const city = url.searchParams.get("city");
    const keyword = url.searchParams.get("keyword");
    const listed = url.searchParams.get("listed");

    // 房东端按 hostId 查名下房源；房客端不传 hostId，看在架房源池
    let list = hostId ? [...mockListings] : allListings();
    if (hostId) list = list.filter((l) => l.hostId === hostId);
    if (city) list = list.filter((l) => l.city === city);
    if (keyword) {
      const kw = keyword.trim();
      list = list.filter(
        (l) => l.title.includes(kw) || l.city.includes(kw)
      );
    }
    if (listed != null) list = list.filter((l) => String(l.listed) === listed);

    return HttpResponse.json(ok(paginate(list, page, pageSize)));
  }),
  // 房源详情：货架房源与内容侧关联房源都可按 id 命中
  http.get("/api/listings/:id", ({ params }) => {
    const listing = allListings().find((l) => l.id === params.id);
    return HttpResponse.json(ok(listing ?? null));
  }),
  http.put("/api/listings/:id/listed", async ({ params, request }) => {
    const body = (await request.json()) as { listed: boolean };
    const listing = mockListings.find((l) => l.id === params.id);
    if (listing) {
      listing.listed = body.listed;
    }
    return HttpResponse.json(ok(listing ?? null));
  }),
  // 新增房源：落库后房东端货架、房客端在架列表即时可见
  http.post("/api/listings", async ({ request }) => {
    const body = (await request.json()) as {
      hostId: string;
      title: string;
      pricePerNight: number;
      city: string;
      roomType: Listing["roomType"];
      capacity: number;
      category?: string;
      cover?: string;
    };
    if (!body.title?.trim()) {
      return HttpResponse.json(fail("房源名称不能为空"));
    }
    const listing: Listing = {
      id: `l_${Date.now()}`,
      hostId: body.hostId,
      title: body.title.trim(),
      pricePerNight: Math.max(0, Math.round(body.pricePerNight)),
      city: body.city?.trim() || "未知",
      roomType: body.roomType ?? "entire",
      capacity: Math.max(1, Math.round(body.capacity ?? 1)),
      rating: undefined,
      reviewCount: 0,
      listed: true,
      cover: body.cover?.trim() || "🏠",
      category: body.category,
    };
    mockListings.unshift(listing);
    return HttpResponse.json(ok(listing));
  }),

  // ── 预订：支持按房东 / 状态 / 房客过滤 ────────────────
  http.get("/api/bookings", ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = readPage(request.url);
    const hostId = url.searchParams.get("hostId");
    const status = url.searchParams.get("status");
    const guestName = url.searchParams.get("guestName");

    let list = [...mockBookings];
    if (hostId) list = list.filter((b) => b.hostId === hostId);
    if (status) list = list.filter((b) => b.status === status);
    if (guestName) list = list.filter((b) => b.guestName === guestName);
    // 最新的在前
    list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return HttpResponse.json(ok(paginate(list, page, pageSize)));
  }),
  http.get("/api/bookings/:id", ({ params }) => {
    const booking = mockBookings.find((b) => b.id === params.id);
    return HttpResponse.json(ok(booking ?? null));
  }),
  // 房客下单：金额按每晚价 × 晚数计算，落库后房东端即可见
  http.post("/api/bookings", async ({ request }) => {
    const body = (await request.json()) as {
      listingId: string;
      guestName: string;
      checkIn: string;
      checkOut: string;
    };
    const listing = allListings().find((l) => l.id === body.listingId);
    if (!listing) {
      return HttpResponse.json(fail("房源不存在"));
    }
    if (!listing.listed) {
      return HttpResponse.json(fail("房源已下架，暂不可预订"));
    }
    if (new Date(body.checkOut).getTime() <= new Date(body.checkIn).getTime()) {
      return HttpResponse.json(fail("退房日期需晚于入住日期"));
    }
    const nights = diffNights(body.checkIn, body.checkOut);
    const booking: Booking = {
      id: `${Date.now()}`,
      hostId: listing.hostId,
      listingId: listing.id,
      listingTitle: listing.title,
      cover: listing.cover,
      guestName: body.guestName,
      checkIn: body.checkIn,
      checkOut: body.checkOut,
      nights,
      amount: listing.pricePerNight * nights,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    mockBookings.unshift(booking);
    return HttpResponse.json(ok(booking));
  }),
  // 房东确认接单：pending -> confirmed
  http.post("/api/bookings/:id/confirm", ({ params }) => {
    const booking = mockBookings.find((b) => b.id === params.id);
    if (booking) {
      booking.status = "confirmed";
    }
    return HttpResponse.json(ok(booking ?? null));
  }),
  // 房东标记完成：confirmed -> completed
  http.post("/api/bookings/:id/complete", ({ params }) => {
    const booking = mockBookings.find((b) => b.id === params.id);
    if (booking) {
      booking.status = "completed";
    }
    return HttpResponse.json(ok(booking ?? null));
  }),

  // ── 内容（攻略）：支持按状态过滤（房客端首页只看已发布）──
  http.get("/api/contents", ({ request }) => {
    const url = new URL(request.url);
    const { page, pageSize } = readPage(request.url);
    const status = url.searchParams.get("status");

    let list = [...mockArticles];
    if (status) list = list.filter((a) => a.status === status);
    list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return HttpResponse.json(ok(paginate(list, page, pageSize)));
  }),
  http.get("/api/contents/:id", ({ params }) => {
    const article = mockArticles.find((a) => a.id === params.id);
    return HttpResponse.json(ok(article ?? null));
  }),
  http.post("/api/contents/:id/publish", ({ params }) => {
    const article = mockArticles.find((a) => a.id === params.id);
    if (article) {
      article.status = "published";
      article.publishedAt = new Date().toISOString();
    }
    return HttpResponse.json(ok(article ?? null));
  }),
  http.post("/api/contents/:id/offline", ({ params }) => {
    const article = mockArticles.find((a) => a.id === params.id);
    if (article) {
      article.status = "offline";
    }
    return HttpResponse.json(ok(article ?? null));
  }),
  // 新建内容：默认草稿，发布后才投放到房客端
  http.post("/api/contents", async ({ request }) => {
    const body = (await request.json()) as {
      title: string;
      author: string;
      summary?: string;
      cover?: string;
    };
    if (!body.title?.trim()) {
      return HttpResponse.json(fail("内容标题不能为空"));
    }
    const article: Article = {
      id: `art_${Date.now()}`,
      title: body.title.trim(),
      author: body.author?.trim() || "内容运营",
      status: "draft",
      summary: body.summary?.trim() || undefined,
      cover: body.cover?.trim() || "📝",
      views: 0,
      createdAt: new Date().toISOString(),
    };
    mockArticles.unshift(article);
    return HttpResponse.json(ok(article));
  }),

  // ── 发现页频道：运营配置由后端下发 ───────────────────
  http.get("/api/channels", () => {
    // 只暴露公开配置字段，隐藏内容选取规则
    const list: Channel[] = mockChannels.map((c) => ({
      key: c.key,
      title: c.title,
      subtitle: c.subtitle,
      emoji: c.emoji,
      entryBg: c.entryBg,
      gradient: c.gradient,
      type: c.type,
      layout: c.layout,
      discount: c.discount,
    }));
    return HttpResponse.json(ok(list));
  }),
  http.get("/api/channels/:key", ({ params }) => {
    const seed = mockChannels.find((c) => c.key === params.key);
    if (!seed) return HttpResponse.json(fail("频道不存在"));

    const { listingIds, articleIds, sort, ...channel } = seed;
    const detail: ChannelDetail = { channel };

    if (channel.type === "listing") {
      // 按配置的 id 选取，缺省取全部在架；实时读取内存房态
      const listed = allListings().filter((l) => l.listed);
      detail.listings = listingIds
        ? (listingIds
            .map((id) => listed.find((l) => l.id === id))
            .filter(Boolean) as Listing[])
        : listed;
    } else {
      let articles = mockArticles.filter((a) => a.status === "published");
      if (articleIds) {
        articles = articleIds
          .map((id) => articles.find((a) => a.id === id))
          .filter(Boolean) as Article[];
      }
      if (sort === "views") {
        articles = [...articles].sort((a, b) => b.views - a.views);
      }
      detail.articles = articles;
    }

    return HttpResponse.json(ok(detail));
  }),
];
