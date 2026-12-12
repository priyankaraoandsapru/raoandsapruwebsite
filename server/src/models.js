import mongoose from "mongoose";

const { Schema, model } = mongoose;

export const Admin = model(
  "Admin",
  new Schema(
    {
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      name: { type: String, trim: true },
      passwordHash: { type: String, required: true },
      addedBy: { type: String },
    },
    { timestamps: true },
  ),
);

// One collection for every content type; `data` holds the fields defined in contentTypes.js.
export const Item = model(
  "Item",
  new Schema(
    {
      type: { type: String, required: true, index: true },
      data: { type: Schema.Types.Mixed, required: true },
      order: { type: Number, default: 0 },
    },
    { timestamps: true, minimize: false },
  ),
);

export const Lead = model(
  "Lead",
  new Schema(
    {
      name: String,
      email: String,
      phone: String,
      type: { type: String, index: true }, // enquiry type: production, music, commercial, talent, general
      message: String,
      read: { type: Boolean, default: false },
    },
    { timestamps: true },
  ),
);

// One document per page request, recorded server-side by the website (so crawlers are counted too).
// No IP address is stored: `visitor` is a daily-rotating hash of IP + user agent.
export const Hit = model(
  "Hit",
  new Schema({
    at: { type: Date, default: Date.now, index: true },
    path: String,
    bot: String, // crawler name, or null for people
    visitor: String,
    referrer: String,
    country: String,
  }),
);
