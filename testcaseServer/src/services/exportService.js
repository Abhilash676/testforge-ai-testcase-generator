import PDFDocument from "pdfkit";
import Generation from "../models/Generation.js";
import { safeFileName } from "../utils/security.js";
import { getProjectForUser } from "./projectService.js";

export const getProjectExportData = async (userId, projectId) => {
  const project = await getProjectForUser(userId, projectId);
  const generations = await Generation.find({ projectId: project._id }).sort({ createdAt: -1 }).limit(500);
  return { project, generations };
};

export const buildMarkdownExport = ({ project, generations }) => {
  const technologies = project.detectedTechnologies?.length
    ? project.detectedTechnologies.map((technology) => `- ${technology}`).join("\n")
    : "- None detected";
  const generationSections = generations.length
    ? generations.map((generation, index) => [
      `## ${index + 1}. ${generation.generationType} tests`,
      `**Goal:** ${generation.testingGoal}`,
      `**Generated:** ${generation.createdAt?.toISOString?.() || "Unknown"}`,
      `**Quality score:** ${generation.qualityScore ?? 0}/100`,
      "",
      generation.generatedContent
    ].join("\n")).join("\n\n---\n\n")
    : "No test generations have been saved for this project.";
  return [
    `# ${project.projectName}`,
    "",
    project.repositorySummary || "Repository has not been analyzed.",
    "",
    "## Technologies",
    technologies,
    "",
    "## Generated Tests",
    generationSections,
    ""
  ].join("\n");
};

export const streamPdfExport = ({ project, generations }, res) => {
  const filename = safeFileName(`${project.projectName || "project"}.pdf`);
  const document = new PDFDocument({ size: "A4", margin: 48, bufferPages: true });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  document.on("error", (error) => res.destroy(error));
  document.pipe(res);

  document.fontSize(22).text(project.projectName, { underline: true });
  document.moveDown(0.5).fontSize(10).text(project.repositorySummary || "Repository has not been analyzed.");
  document.moveDown().fontSize(14).text("Technologies", { underline: true });
  document.fontSize(10).text(project.detectedTechnologies?.join(", ") || "None detected");
  document.moveDown().fontSize(16).text("Generated Tests", { underline: true });
  for (const [index, generation] of generations.entries()) {
    if (document.y > 680) document.addPage();
    document.moveDown().fontSize(13).text(`${index + 1}. ${generation.generationType} tests`);
    document.fontSize(9).text(`Goal: ${generation.testingGoal} | Quality: ${generation.qualityScore ?? 0}/100`);
    document.moveDown(0.4).fontSize(9).text(generation.generatedContent, { lineGap: 2 });
  }
  document.end();
};
