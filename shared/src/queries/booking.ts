import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  completeBooking,
  confirmBooking,
  createBooking,
} from "../services/booking";
import { queryKeys } from "./keys";

/** 房客下单：成功后失效预订缓存，并联动刷新房源 */
export const useCreateBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all });
    },
  });
};

/** 房东确认接单：成功后失效预订缓存 */
export const useConfirmBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) => confirmBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
};

/** 房东标记完成：成功后失效预订缓存 */
export const useCompleteBookingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) => completeBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
    },
  });
};
