import mongoose from "mongoose";
import { deltaSchema } from "./Event.js";

// One node of the scenario tree (materialized-path pattern).
//
//   path "dara-wins"                                   depth 0: a hand-written outcome of the event
//   path "dara-wins/survey-full"                       depth 1: an option of the follow-up decision
//   path "dara-wins/survey-full/newcity-build"         depth 2
//   path "dara-wins/survey-full/newcity-build/press-law" depth 3: a leaf, one complete path
//
// `parent` is the parent's path, so a node's children are { event, parent: node.path }
// and its whole subtree is { event, path: /^node.path\// }.
const scenarioSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    eventSlug: { type: String, required: true },
    path: { type: String, required: true },
    parent: { type: String, default: null },
    root: { type: String, required: true },
    depth: { type: Number, required: true, min: 0 },
    key: { type: String, required: true },
    year: { type: Number, required: true },
    // The decision this node answers (shared by its siblings). Empty for roots.
    question: {
      title: { type: String, default: "" },
      prompt: { type: String, default: "" },
    },
    dilemma: { type: String, default: null },
    name: { type: String, required: true }, // the alternate timeline it names
    label: { type: String, required: true }, // the option text
    title: { type: String, required: true }, // the event it becomes in the chronicle
    description: { type: String, default: "" },
    impact: { type: deltaSchema, default: () => ({}) },
    tone: { type: String, enum: ["war", "gold", "faith", "reform", "diplomacy", "fracture", "culture"] },
    epilogue: { type: String, default: "" },
    children: { type: Number, default: 0 },
  },
  { versionKey: false }
);

scenarioSchema.index({ event: 1, path: 1 }, { unique: true });
scenarioSchema.index({ event: 1, parent: 1 });
scenarioSchema.index({ depth: 1 });

export default mongoose.model("Scenario", scenarioSchema);
