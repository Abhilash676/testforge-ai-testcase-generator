import mongoose from "mongoose";

const embeddingSchema = new mongoose.Schema({
	projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
	embedding: { type: [Number], required: true },
	content: { type: String, required: true },
	metadata: {
		source: { type: String, default: "generation" },
		generationId: { type: mongoose.Schema.Types.ObjectId, ref: "Generation" },
		generationType: { type: String, default: "" },
		qualityScore: { type: Number, default: 0 }
	}
}, { timestamps: true });

export default mongoose.model("Embedding", embeddingSchema);
