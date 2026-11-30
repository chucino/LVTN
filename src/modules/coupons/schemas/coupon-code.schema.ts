import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export enum CouponCodeStatus {
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED',
}
export type CouponCodeDocument = HydratedDocument<CouponCode>;

@Schema({ timestamps: true, collection: 'coupon_codes' })
export class CouponCode {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'CouponCampaign',
    required: true,
    index: true,
  })
  campaignId!: Types.ObjectId;
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code!: string;
  @Prop({ required: true, min: 1 }) usageLimit!: number;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', default: null })
  assignedUserId!: Types.ObjectId | null;
  @Prop({ default: false }) isPublic!: boolean;
  @Prop({ type: Date, default: null }) startsAt!: Date | null;
  @Prop({ type: Date, default: null }) endsAt!: Date | null;
  @Prop({
    type: String,
    enum: Object.values(CouponCodeStatus),
    default: CouponCodeStatus.ACTIVE,
  })
  status!: CouponCodeStatus;
  @Prop({ type: Date, default: null }) deletedAt!: Date | null;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', default: null })
  deletedBy!: Types.ObjectId | null;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  createdBy!: Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  updatedBy!: Types.ObjectId;
  createdAt!: Date;
  updatedAt!: Date;
}
export const CouponCodeSchema = SchemaFactory.createForClass(CouponCode);
