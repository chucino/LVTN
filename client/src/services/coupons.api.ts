import { http } from './http';
import type { ApiResponse } from '@/types/auth';
import type {
  CampaignPayload,
  CampaignStatus,
  CouponCampaign,
  CouponCode,
  CouponCodePayload,
  CouponPage,
  CouponRedemption,
} from '@/types/coupon';

async function data<T>(request: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  return (await request).data.data;
}
const path = (id: string) => `/manage/coupons/${encodeURIComponent(id)}`;
export const couponsApi = {
  list: (page = 1, keyword = '', view: 'active' | 'deleted' = 'active') =>
    data(
      http.get<ApiResponse<CouponPage<CouponCampaign>>>('/manage/coupons', {
        params: { page, keyword, limit: 20, view },
      }),
    ),
  detail: (id: string) => data(http.get<ApiResponse<CouponCampaign>>(path(id))),
  create: (payload: CampaignPayload) =>
    data(http.post<ApiResponse<CouponCampaign>>('/manage/coupons', payload)),
  update: (id: string, payload: CampaignPayload) =>
    data(http.patch<ApiResponse<CouponCampaign>>(path(id), payload)),
  status: (id: string, status: CampaignStatus) =>
    data(
      http.patch<ApiResponse<CouponCampaign>>(`${path(id)}/status`, { status }),
    ),
  codes: (id: string, page = 1, view: 'active' | 'deleted' = 'active') =>
    data(
      http.get<ApiResponse<CouponPage<CouponCode>>>(`${path(id)}/codes`, {
        params: { page, limit: 20, view },
      }),
    ),
  createCode: (id: string, payload: CouponCodePayload) =>
    data(http.post<ApiResponse<CouponCode>>(`${path(id)}/codes`, payload)),
  generate: (
    id: string,
    payload: { prefix: string; quantity: number; usageLimit: number },
  ) =>
    data(
      http.post<ApiResponse<CouponCode[]>>(
        `${path(id)}/codes/generate`,
        payload,
      ),
    ),
  codeStatus: (id: string, status: CouponCode['status']) =>
    data(
      http.patch<ApiResponse<CouponCode>>(
        `/manage/coupons/codes/${encodeURIComponent(id)}/status`,
        { status },
      ),
    ),
  deleteCampaign: (id: string) =>
    data(http.delete<ApiResponse<CouponCampaign>>(path(id))),
  restoreCampaign: (id: string) =>
    data(http.post<ApiResponse<CouponCampaign>>(`${path(id)}/restore`)),
  deleteCode: (id: string) =>
    data(
      http.delete<ApiResponse<CouponCode>>(
        `/manage/coupons/codes/${encodeURIComponent(id)}`,
      ),
    ),
  restoreCode: (id: string) =>
    data(
      http.post<ApiResponse<CouponCode>>(
        `/manage/coupons/codes/${encodeURIComponent(id)}/restore`,
      ),
    ),
  history: (id: string, page = 1) =>
    data(
      http.get<ApiResponse<CouponPage<CouponRedemption>>>(
        `${path(id)}/history`,
        { params: { page, limit: 20 } },
      ),
    ),
};
