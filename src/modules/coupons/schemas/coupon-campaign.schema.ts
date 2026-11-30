import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export enum CampaignStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  ENDED = 'ENDED',
}
export enum DiscountType {
  PERCENT = 'PERCENT',
  FIXED = 'FIXED',
}
export type CouponCampaignDocument = HydratedDocument<CouponCampaign>;

@Schema({ timestamps: true, collection: 'coupon_campaigns' })
export class CouponCampaign {
  @Prop({ required: true, trim: true }) name!: string;
  @Prop({ default: '' }) description!: string;
  @Prop({ required: true, type: String, enum: Object.values(DiscountType) })
  discountType!: DiscountType;
  @Prop({ required: true, min: 1 }) discountValue!: number;
  @Prop({ type: Number, default: null, min: 1 }) maxDiscountAmount!:
    number | null;
  @Prop({ default: 0, min: 0 }) minOrderAmount!: number;
  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'Course', default: [] })
  applicableCourseIds!: Types.ObjectId[];
  @Prop({ default: true }) allowOnSaleCourses!: boolean;
  @Prop({ required: true }) startsAt!: Date;
  @Prop({ required: true }) endsAt!: Date;
  @Prop({ default: 1, min: 1 }) perUserLimit!: number;
  @Prop({
    type: String,
    enum: Object.values(CampaignStatus),
    default: CampaignStatus.DRAFT,
  })
  status!: CampaignStatus;
  @Prop({ type: Date, default: null }) deletedAt!: Date | null;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', default: null })
  deletedBy!: Types.ObjectId | null;
  // Freeze the policy atomically before publishing any child code.
  @Prop({ default: false }) policyLocked!: boolean;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  createdBy!: Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  updatedBy!: Types.ObjectId;
  createdAt!: Date;
  updatedAt!: Date;
}
export const CouponCampaignSchema =
  SchemaFactory.createForClass(CouponCampaign);
CouponCampaignSchema.index({ status: 1, startsAt: 1, endsAt: 1 });
