import mongoose from "mongoose";

// One pick: which hardcoded outcome the user chose for which event.
const pickSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    choice: { type: String, required: true },
  },
  { _id: false }
);

// A user's alternate timeline ("What If?" branch). The canonical history is
// never overwritten: a branch only stores which outcomes were picked; the
// scenario text and numbers come from the events' hardcoded choices.
const timelineSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true, maxlength: 90 },
    summary: { type: String, default: "", maxlength: 600 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    authorName: { type: String, required: true },
    choices: { type: [pickSchema], default: [] },
    isPublic: { type: Boolean, default: true },
    votes: {
      wild: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      realistic: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    },
    // Cached results of the ripple simulation, used for sorting and cards.
    stats: {
      branchYear: Number,
      divergence: Number,
      legacy: Number,
      canonicalLegacy: Number,
      verdict: String,
    },
    cover: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Timeline", timelineSchema);
