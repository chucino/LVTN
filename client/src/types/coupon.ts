export type CampaignStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ENDED';
export interface CampaignPayload {
  name: string;
  description: string;
  discountType: 'PERCENT' | 'FIXED';
  discountValue: number;
  maxDiscountAmount: number | null;
  minOrderAmount: number;
  applicableCourseIds: string[];
  allowOnSaleCourses: boolean;
  startsAt: string;
  endsAt: string;
  perUserLimit: number;
  status: CampaignStatus;
}
export interface CouponCampaign extends CampaignPayload {
  id: string;
  policyLocked: boolean;
  createdAt: string;
  deletedAt?: string | null;
  stats?: {
    used: number;
    reserved: number;
    totalDiscount: number;
    totalRevenue: number;
  };
}
export interface CouponCodePayload {
  code: string;
  usageLimit: number;
  assignedUserId?: string;
  isPublic: boolean;
  startsAt?: string;
  endsAt?: string;
}
export interface CouponCode extends CouponCodePayload {
  deletedAt?: string | null;
  id: string;
  status: 'ACTIVE' | 'DISABLED';
  used: number;
  reserved: number;
  remaining: number;
}
export interface CouponRedemption {
  id: string;
  couponId: { _id: string; code: string } | null;
  userId: { _id: string; fullName: string; email: string } | null;
  orderId: {
    _id: string;
    orderCode: string;
    status: string;
    finalAmount: number;
    paymentReviewReason?: string;
  } | null;
  status: 'RESERVED' | 'USED' | 'RELEASED';
  discountAmount: number;
  reservedAt: string;
  usedAt: string | null;
  releasedAt: string | null;
  releaseReason: string | null;
}
export interface CouponPage<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
}
