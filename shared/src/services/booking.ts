import { request } from "../request";
import type { Booking, BookingStatus, PageQuery, PageResult } from "../types";

export interface BookingListQuery extends PageQuery {
  /** 按房东过滤（房东端看名下预订） */
  hostId?: string;
  status?: BookingStatus;
  /** 按房客名过滤（房客端"我的订单"用） */
  guestName?: string;
}

/** 房客下单入参：金额由服务端按每晚价 × 晚数计算 */
export interface CreateBookingParams {
  listingId: string;
  guestName: string;
  /** 入住日期 ISO */
  checkIn: string;
  /** 退房日期 ISO */
  checkOut: string;
}

/** 分页查询预订列表 */
export const getBookingList = (query: BookingListQuery) =>
  request<PageResult<Booking>>({
    url: "/bookings",
    method: "GET",
    params: query,
  });

/** 获取预订详情 */
export const getBookingDetail = (id: string) =>
  request<Booking>({ url: `/bookings/${id}`, method: "GET" });

/** 房客下单预订 */
export const createBooking = (params: CreateBookingParams) =>
  request<Booking>({ url: "/bookings", method: "POST", data: params });

/** 房东确认接单：pending -> confirmed */
export const confirmBooking = (bookingId: string) =>
  request<Booking>({ url: `/bookings/${bookingId}/confirm`, method: "POST" });

/** 房东标记完成：confirmed -> completed */
export const completeBooking = (bookingId: string) =>
  request<Booking>({ url: `/bookings/${bookingId}/complete`, method: "POST" });
