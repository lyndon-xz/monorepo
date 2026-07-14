import { request } from "../request";
import type { Listing, PageQuery, PageResult, RoomType } from "../types";

export interface ListingListQuery extends PageQuery {
  /** 按房东过滤（房东端看自己名下房源） */
  hostId?: string;
  /** 按城市过滤 */
  city?: string;
  /** 关键字（房源名/城市） */
  keyword?: string;
  /** 仅看在架 */
  listed?: boolean;
}

/** 分页查询房源列表 */
export const getListingList = (query: ListingListQuery) =>
  request<PageResult<Listing>>({
    url: "/listings",
    method: "GET",
    params: query,
  });

/** 获取房源详情（含内容侧关联投放的房源） */
export const getListingDetail = (id: string) =>
  request<Listing>({ url: `/listings/${id}`, method: "GET" });

/** 房源上下架 */
export const toggleListingListed = (listingId: string, listed: boolean) =>
  request<Listing>({
    url: `/listings/${listingId}/listed`,
    method: "PUT",
    data: { listed },
  });

/** 新增房源入参（每晚价单位：分） */
export interface CreateListingInput {
  hostId: string;
  title: string;
  pricePerNight: number;
  city: string;
  roomType: RoomType;
  capacity: number;
  category?: string;
  cover?: string;
}

/** 新增房源 */
export const createListing = (input: CreateListingInput) =>
  request<Listing>({ url: "/listings", method: "POST", data: input });
