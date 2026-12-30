import fs from "fs/promises";
import AdmZip from "adm-zip";

const SOURCE_EXTENSIONS = [".js", ".jsx", ".ts", ".tsx", ".json", ".mjs", ".cjs", ".css"];
const IGNORED_PARTS = ["node_modules", ".git", "dist", "build", "coverage", ".next"];

const isSourceFile = (path) => {
  const lowerPath = path.toLowerCase();
  return SOURCE_EXTENSIONS.some((extension) => lowerPath.endsWith(extension));
};

const shouldIgnore = (path) => {
  const parts = path.replace(/\\/g, "/").split("/").map((part) => part.toLowerCase());
  return parts.some((part) => IGNORED_PARTS.includes(part));
};

const detectTechnologies = (files) => {
  const source = files.map(({ path, content }) => `${path}\n${content}`).join("\n");
  const hasDependency = (name) => new RegExp(`(?:["']${name}["']\\s*:)`, "i").test(source);
  const technologies = [];
  if (hasDependency("react") || /from\s+["']react["']|<\w+\s*\//i.test(source)) technologies.push("React");
  if (hasDependency("express") || /from\s+["']express["']|require\(["']express["']\)/i.test(source)) technologies.push("Express.js");
  if (hasDependency("mongoose") || hasDependency("mongodb") || /mongoose\.connect|mongodb(?:\+srv)?:\/\//i.test(source)) technologies.push("MongoDB");
  if (files.some(({ path }) => /\.tsx?$/.test(path)) || hasDependency("typescript")) technologies.push("TypeScript");
  if (hasDependency("node") || /node:fs|process\.env|module\.exports/.test(source) || files.some(({ path }) => /(^|\/)package\.json$/i.test(path))) technologies.push("Node.js");
  if (hasDependency("vite") || /vite\.config\.[cm]?[jt]s/i.test(source)) technologies.push("Vite");
  if (hasDependency("tailwindcss") || /@tailwind\s|tailwind\.config\.[cm]?[jt]s/i.test(source)) technologies.push("Tailwind CSS");
  if (hasDependency("axios") || /from\s+["']axios["']|require\(["']axios["']\)/i.test(source)) technologies.push("Axios");
  return technologies;
};

const detectRoutes = (files) => {
  const routes = [];
  const routePattern = /\b(?:router|app|server)\s*\.\s*(get|post|put|patch|delete|options|head|all)\s*\(\s*(["'`])([^"'`]+)\2/gi;
  for (const file of files) {
    for (const match of file.content.matchAll(routePattern)) {
      routes.push({ method: match[1].toUpperCase(), path: match[3], file: file.path });
    }
  }
  return [...new Map(routes.map((route) => [`${route.method}:${route.path}:${route.file}`, route])).values()];
};

const detectModels = (files) => {
  const models = [];
  for (const file of files) {
    if (!/mongoose\.Schema|new\s+Schema\s*\(/i.test(file.content)) continue;
    const declarations = [...file.content.matchAll(/mongoose\.model\s*\(\s*["']([^"']+)["']/g)];
    const basename = file.path.split("/").pop().replace(/\.[^.]+$/, "");
    for (const declaration of declarations.length ? declarations : [[null, basename]]) {
      models.push({ name: declaration[1] || basename, file: file.path });
    }
  }
  return models;
};

const detectServices = (files) => {
  return files.filter(({ path }) => /(^|\/)(services?)(\/|$)/i.test(path) || /service\.[cm]?[jt]sx?$/i.test(path))
    .map(({ path }) => ({ name: path.split("/").pop().replace(/\.[^.]+$/, ""), file: path }));
};

const summarizeFolders = (entries) => {
  return entries
    .map((entry) => ({
      path: entry.entryName.replace(/\\/g, "/").replace(/\/$/, ""),
      type: entry.isDirectory ? "directory" : "file"
    }))
    .filter(({ path }) => path && !shouldIgnore(path))
    .slice(0, 5000);
};

export const analyzeZipRepository = async (zipPath) => {
  const zip = new AdmZip(zipPath);
  const entries = zip.getEntries().filter((entry) => !shouldIgnore(entry.entryName));
  if (entries.length > 10000) {
    throw new Error("Repository archive contains too many entries to analyze");
  }

  const files = [];
  let sourceBytes = 0;
  for (const entry of entries) {
    if (entry.isDirectory || !isSourceFile(entry.entryName)) continue;
    const uncompressedSize = entry.header.size || 0;
    if (uncompressedSize > 500_000) continue;
    sourceBytes += uncompressedSize;
    if (sourceBytes > 20 * 1024 * 1024) {
      throw new Error("Repository source files exceed the analysis size limit");
    }
    const data = entry.getData();
    files.push({
      path: entry.entryName.replace(/\\/g, "/"),
      content: data.toString("utf8")
    });
  }

  const detectedTechnologies = detectTechnologies(files);
  const routes = detectRoutes(files);
  const models = detectModels(files);
  const services = detectServices(files);
  const folderStructure = summarizeFolders(entries);
  const repositorySummary = `Analyzed ${files.length} source/configuration files. Detected ${detectedTechnologies.length ? detectedTechnologies.join(", ") : "no known technologies"}, ${routes.length} routes, ${models.length} models, and ${services.length} services.`;
  const architectureSummary = `Repository structure contains ${folderStructure.filter(({ type }) => type === "directory").length} directories and ${files.length} analyzable files. The scan found ${routes.length} HTTP routes, ${models.length} data models, and ${services.length} service modules.`;
  return {
    repositorySummary,
    detectedTechnologies,
    routes,
    models,
    services,
    folderStructure,
    architectureSummary
  };
};
