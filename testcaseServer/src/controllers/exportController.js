import { buildMarkdownExport, getProjectExportData, streamPdfExport } from "../services/exportService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { safeFileName } from "../utils/security.js";

export const exportMarkdown = asyncHandler(async (req, res) => {
  const data = await getProjectExportData(req.user._id, req.params.projectId);
  const filename = safeFileName(`${data.project.projectName || "project"}.md`);
  res.type("text/markdown").setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(buildMarkdownExport(data));
});

export const exportJson = asyncHandler(async (req, res) => {
  const data = await getProjectExportData(req.user._id, req.params.projectId);
  res.json(data);
});

export const exportPdf = asyncHandler(async (req, res) => {
  const data = await getProjectExportData(req.user._id, req.params.projectId);
  streamPdfExport(data, res);
});
