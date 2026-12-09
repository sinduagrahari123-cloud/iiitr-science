import mongoose from 'mongoose';
export const categories = [
  'notices',
  'curriculum',
  'faculty',
  'research',
  'events',
  'gallery',
  'downloads',
  'students',
  'about',
];
export const Content = mongoose.model(
  'Content',
  new mongoose.Schema(
    {
      category: {
        type: String,
        enum: categories,
        required: true,
        index: true,
      },
      title: {
        type: String,
        required: true,
        trim: true,
      },
      body: { type: String, default: '' },
      semester: {
        type: Number,
        min: 1,
        max: 8,
      },
      mediaUrl: String,
      mediaId: String,
      mediaType: String,
      published: {
        type: Boolean,
        default: false,
        index: true,
      },
    },
    { timestamps: true },
  ),
);
export const Admin = mongoose.model(
  'Admin',
  new mongoose.Schema({
    email: {
      type: String,
      unique: true,
      required: true,
    },
    passwordHash: { type: String, required: true },
  }),
);
