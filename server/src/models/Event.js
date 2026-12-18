import mongoose from "mongoose";

export const deltaSchema = new mongoose.Schema(
  {
    treasury: { type: Number, default: 0, min: -50, max: 50 },
    territory: { type: Number, default: 0, min: -50, max: 50 },
    stability: { type: Number, default: 0, min: -50, max: 50 },
  },
  { _id: false }
);

// A scripted follow-up event or change to a later event, used by choices.
const sceneSchema = new mongoose.Schema(
  {
    slug: String, // for overrides: the later canonical event being changed
    year: Number, // for consequences: when the new event happens
    title: { type: String, required: true },
    description: { type: String, default: "" },
    impact: { type: deltaSchema, default: () => ({}) },
  },
  { _id: false }
);

// One hardcoded alternate outcome a user can pick for an event.
const choiceSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    name: { type: String, required: true }, // name of the alternate timeline it starts
    label: { type: String, required: true }, // the option text shown to the user
    title: { type: String, required: true },
    description: { type: String, required: true },
    impact: { type: deltaSchema, default: () => ({}) },
    consequences: { type: [sceneSchema], default: [] },
    overrides: { type: [sceneSchema], default: [] },
    epilogue: { type: String, default: "" },
  },
  { _id: false }
);

// A canonical (real) milestone of Mughal history.
const eventSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    order: { type: Number, required: true, index: true }, // position in the chronicle
    year: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    emperor: { type: String, required: true },
    location: { type: String, default: "" },
    image: { type: String, default: "" },
    era: { type: String, default: "" },
    tags: [String],
    impact: { type: deltaSchema, default: () => ({}) },
    whatIf: { type: String, default: "" },
    choices: { type: [choiceSchema], default: [] },
  },
  { timestamps: true }
);

eventSchema.index({ title: "text", description: "text", emperor: "text", location: "text" });

export default mongoose.model("Event", eventSchema);
