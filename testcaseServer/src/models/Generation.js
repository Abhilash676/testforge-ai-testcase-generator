import mongoose from "mongoose";

const generationSchema = new mongoose.Schema({
	projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
	generationType: { type: String, required: true, trim: true },
	testingGoal: { type: String, required: true, trim: true },
	generatedContent: { type: String, required: true },
	qualityScore: { type: Number, min: 0, max: 100, default: 50 },
	feedback: {
		status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
		rating: { type: Number, min: 1, max: 5, default: null },
		notes: { type: String, default: "" }
	},
	metadata: {
		model: { type: String, default: "local-fallback" },
		usedMemoryCount: { type: Number, default: 0, min: 0 }
	}
}, { timestamps: true });

export default mongoose.model("Generation", generationSchema);
