import mongoose, { Schema, Types } from 'mongoose';

export interface IForm {
  _id: Types.ObjectId;
  title: string;
  url: string;
  active: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const formSchema = new Schema<IForm>({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  url: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000,
    validate: {
      validator: function (v: string) {
        try {
          const u = new URL(v);
          return u.protocol === 'http:' || u.protocol === 'https:';
        } catch {
          return false;
        }
      },
      message: 'Geçerli bir URL girin'
    }
  },
  active: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0,
    min: 0
  }
}, { timestamps: true });

formSchema.index({ active: 1, order: 1, createdAt: -1 });

export default mongoose.models.Form || mongoose.model<IForm>('Form', formSchema);


