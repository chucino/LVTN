import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export enum RedemptionStatus {
  RESERVED = 'RESERVED',
  USED = 'USED',
  RELEASED = 'RELEASED',
}
export type CouponRedemptionDocument = HydratedDocument<CouponRedemption>;

@Schema({ timestamps: true, collection: 'coupon_redemptions' })
export class CouponRedemption {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'CouponCampaign',
    required: true,
  })
  campaignId!: Types.ObjectId;
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'CouponCode',
    required: true,
  })
  couponId!: Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Order',
    required: true,
    unique: true,
  })
  orderId!: Types.ObjectId;
  @Prop({ required: true, min: 0 }) discountAmount!: number;
  @Prop({
    type: String,
    enum: Object.values(RedemptionStatus),
    default: RedemptionStatus.RESERVED,
  })
  status!: RedemptionStatus;
  @Prop({ default: true }) active!: boolean;
  @Prop({ required: true, min: 0 }) couponSlot!: number;
  @Prop({ required: true, min: 0 }) userSlot!: number;
  @Prop({ required: true }) reservedAt!: Date;
  @Prop({ required: true }) reservationExpiresAt!: Date;
  @Prop({ type: Date, default: null }) usedAt!: Date | null;
  @Prop({ type: Date, default: null }) releasedAt!: Date | null;
  @Prop({ type: String, default: null }) releaseReason!: string | null;
  createdAt!: Date;
  updatedAt!: Date;
}
export const CouponRedemptionSchema =
  SchemaFactory.createForClass(CouponRedemption);
// Both quotas are claimed by ONE atomic insert, including on standalone MongoDB.
// Released records remain as history; their slots become reusable.
CouponRedemptionSchema.index(
  { couponId: 1, couponSlot: 1 },
  { unique: true, partialFilterExpression: { active: true } },
);
CouponRedemptionSchema.index(
  { campaignId: 1, userId: 1, userSlot: 1 },
  { unique: true, partialFilterExpression: { active: true } },
);
CouponRedemptionSchema.index({ campaignId: 1, createdAt: -1 });
