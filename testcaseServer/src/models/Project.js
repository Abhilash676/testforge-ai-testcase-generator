import mongoose from "mongoose";

const routeSchema = new mongoose.Schema({
	method: { type: String, trim: true },
	path: { type: String, trim: true },
	file: { type: String, trim: true }
}, { _id: false });

const namedFileSchema = new mongoose.Schema({
	name: { type: String, trim: true },
	file: { type: String, trim: true }
}, { _id: false });

const folderEntrySchema = new mongoose.Schema({
	path: { type: String, trim: true },
	type: { type: String, enum: ["file", "directory"] }
}, { _id: false });

const analysisSchema = new mongoose.Schema({
	architectureSummary: { type: String, default: "" },
	routes: { type: [routeSchema], default: [] },
	models: { type: [namedFileSchema], default: [] },
	services: { type: [namedFileSchema], default: [] },
	folderStructure: { type: [folderEntrySchema], default: [] }
}, { _id: false });

const projectSchema = new mongoose.Schema({
	userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
	projectName: { type: String, required: true, trim: true, maxlength: 120 },
	repositoryUrl: { type: String, trim: true, default: "" },
	repositorySummary: { type: String, default: "" },
	detectedTechnologies: { type: [String], default: [] },
	analysis: { type: analysisSchema, default: () => ({}) }
}, { timestamps: true });

export default mongoose.model("Project", projectSchema);
