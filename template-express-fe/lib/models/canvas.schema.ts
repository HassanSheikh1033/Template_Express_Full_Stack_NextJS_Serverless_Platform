import mongoose, { Document, Schema, Types } from "mongoose";

// Canvas Interface
export interface ICanvas extends Document {
  _id: Types.ObjectId;
  canvasId: string;
  name: string;
  thumbnail?: string; // Add this new field
  layers: Array<{
    id: string;
    type: string;
    properties: {
      left: number;
      top: number;
      width: number;
      height: number;
      scaleX: number;
      scaleY: number;
      angle: number;
      strokeColor?: string;
      fillColor?: string;
      strokeWidth?: number;
      text?: string;
      fontSize?: number;
      fontFamily?: string;
      fontWeight?: string;
      fontStyle?: string;
      underline?: boolean;
      isBold?: boolean;
      isItalic?: boolean;
      isUnderline?: boolean;
      path?: string;
      imagePath?: string;
    };
  }>;
  category: string;
  createdAt: Date;
  updatedAt: Date;
  userId: Types.ObjectId;
}

// Properties Schema
const PropertiesSchema = new Schema(
  {
    left: { type: Number, required: true, default: 0 },
    top: { type: Number, required: true, default: 0 },
    width: { type: Number, required: true, default: 0 },
    height: { type: Number, required: true, default: 0 },
    scaleX: { type: Number, required: true, default: 1 },
    scaleY: { type: Number, required: true, default: 1 },
    angle: { type: Number, required: true, default: 0 },
    strokeColor: { type: String, required: true, default: "#000000" },
    fillColor: { type: String, required: true, default: "#ffffff" },
    strokeWidth: { type: Number, required: true, default: 1 },
    text: { type: String },
    fontSize: { type: Number, default: 20 },
    fontFamily: { type: String, default: "Arial" },
    fontWeight: { type: String, default: "normal" },
    fontStyle: { type: String, default: "normal" },
    underline: { type: Boolean, default: false },
    isBold: { type: Boolean, default: false },
    isItalic: { type: Boolean, default: false },
    isUnderline: { type: Boolean, default: false },

    // path: {
    // type: String,
    // type: [[Number]],
    // validate: {
    //   validator: function(v: any[]) {
    //     if (!v) return true;
    //     return Array.isArray(v) && v.every(point =>
    //       Array.isArray(point) &&
    //       point.length >= 2 &&
    //       point.every(n => typeof n === 'number')
    //     );
    //   },
    //   message: 'Path must be an array of number arrays'
    // }
    // },
    path: String,
    imagePath: String,
  },
  {
    _id: false,
    minimize: false,
    strict: true,
  }
);

// Layer Schema
const LayerSchema = new Schema(
  {
    id: { type: String, required: true },
    type: { type: String, required: true },
    properties: { type: PropertiesSchema, required: true },
  },
  {
    _id: false,
    minimize: false,
    strict: true,
  }
);

// Canvas Schema
const CanvasSchema = new Schema<ICanvas>(
  {
    canvasId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    thumbnail: { type: String, required: false, default: null },
    layers: [LayerSchema],
    category: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: false },
  },
  {
    timestamps: true,
    minimize: false,
    strict: true,
    versionKey: false,
  }
);

// Create or retrieve model
const CanvasModel =
  mongoose.models.Canvas || mongoose.model<ICanvas>("Canvas", CanvasSchema);

export default CanvasModel;
