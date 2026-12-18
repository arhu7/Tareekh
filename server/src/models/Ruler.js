import mongoose from "mongoose";

// Rulers imported from the project datasets:
//  - monarchs_asia.csv        (dataset: "monarchs_asia")  Mughal emperors and their rivals
//  - Indian_Rulers_Dataset.xlsx (dataset: "indian_rulers") eras of Indian history around the Mughals
const rulerSchema = new mongoose.Schema(
  {
    dataset: { type: String, enum: ["monarchs_asia", "indian_rulers"], required: true },
    sourceId: Number,
    name: { type: String, required: true },
    dynasty: String,
    title: String,
    region: String,
    reignStart: Number,
    reignEnd: Number, // null = present day
    birthYear: Number,
    deathYear: Number,
    religion: String,
    capital: String,
    notableEvents: [String],
    predecessor: String,
    successor: String,
    source: String,
    isMughal: { type: Boolean, default: false, index: true },
    mughalContact: { type: Boolean, default: false }, // rival or ally of the Mughals
    image: String,
  },
  { timestamps: true }
);

export default mongoose.model("Ruler", rulerSchema);
