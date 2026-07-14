import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createListing,
  getListingDetail,
  toggleListingListed,
  type CreateListingInput,
} from "../services/listing";
import { queryKeys } from "./keys";

/** 房源详情（id 为空时不请求，用于承接页关联房源） */
export const useListingDetailQuery = (id: string | null) =>
  useQuery({
    queryKey: queryKeys.listings.detail(id ?? ""),
    queryFn: () => getListingDetail(id as string),
    enabled: Boolean(id),
  });

/** 房源上下架 */
export const useToggleListingListedMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ listingId, listed }: { listingId: string; listed: boolean }) =>
      toggleListingListed(listingId, listed),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all });
    },
  });
};

/** 新增房源：成功后失效房源缓存，列表自动刷新 */
export const useCreateListingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateListingInput) => createListing(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all });
    },
  });
};
