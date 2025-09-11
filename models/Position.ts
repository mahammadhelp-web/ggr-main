import mongoose, { Document, Schema } from 'mongoose';

export interface IPosition extends Document {
  _id: string;
  name: string;
  order: number;
  isActive: boolean;
  isVisible: boolean; // Landing page-də görünsün ya yox
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PositionSchema = new Schema<IPosition>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  order: {
    type: Number,
    required: true,
    unique: true,
    min: 1
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVisible: {
    type: Boolean,
    default: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  }
}, {
  timestamps: true
});

// Auto-increment order if not provided
PositionSchema.pre('save', async function(next) {
  if (!this.order) {
    const lastPosition = await mongoose.model('Position').findOne().sort({ order: -1 });
    this.order = lastPosition ? lastPosition.order + 1 : 1;
  }
  next();
});

export default mongoose.models.Position || mongoose.model<IPosition>('Position', PositionSchema);
