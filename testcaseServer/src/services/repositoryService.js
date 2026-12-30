import axios from "axios";
import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import { analyzeZipRepository } from "../parsing/repositoryParser.js";
import { ApiError } from "../utils/ApiError.js";
import { isLikelyGithubUrl } from "../utils/security.js";

const getAnalysisUpdate = (analysis, repositoryUrl = undefined) => {
  const update = {
    repositorySummary: analysis.repositorySummary,
    detectedTechnologies: analysis.detectedTechnologies,
    analysis: {
      architectureSummary: analysis.architectureSummary,
      routes: analysis.routes,
      models: analysis.models,
      services: analysis.services,
      folderStructure: analysis.folderStructure
    }
  };
  if (repositoryUrl !== undefined) update.repositoryUrl = repositoryUrl;
  return update;
};

const saveRepositoryAnalysis = async ({ userId, projectId, analysis, repositoryUrl }) => {
  const project = await Project.findOneAndUpdate(
    { _id: projectId, userId },
    { $set: getAnalysisUpdate(analysis, repositoryUrl) },
    { new: true, runValidators: true }
  );
  if (!project) throw new ApiError(404, "Project not found");
  return project;
};

const parseGithubRepositoryUrl = (repositoryUrl) => {
  if (!isLikelyGithubUrl(repositoryUrl)) {
    throw new ApiError(400, "A valid https://github.com/owner/repository URL is required");
  }
  const [, owner, rawRepo] = new URL(repositoryUrl).pathname.split("/");
  return { owner, repo: rawRepo.replace(/\.git$/i, "") };
};

const getGithubHeaders = () => {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "testforge-ai-repository-analyzer"
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
};

const getDefaultGithubBranch = async ({ owner, repo }) => {
  try {
    const response = await axios.get(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
      headers: getGithubHeaders(),
      timeout: 15000
    });
    return response.data.default_branch;
  } catch (error) {
    if (error.response?.status === 404) throw new ApiError(404, "GitHub repository not found or is private");
    if (error.response?.status === 403) throw new ApiError(403, "GitHub API rate limit reached; configure GITHUB_TOKEN and retry");
    throw new ApiError(502, "Could not retrieve GitHub repository metadata");
  }
};

const downloadGithubZip = async ({ owner, repo, branch }) => {
  const defaultBranch = await getDefaultGithubBranch({ owner, repo });
  const branches = [...new Set([branch, defaultBranch].filter(Boolean))];
  let lastError;
  for (const candidateBranch of branches) {
    try {
      const response = await axios.get(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/zipball/${encodeURIComponent(candidateBranch)}`,
        {
          headers: getGithubHeaders(),
          responseType: "arraybuffer",
          timeout: 30000,
          maxContentLength: (Number(process.env.MAX_UPLOAD_MB) || 25) * 1024 * 1024,
          maxBodyLength: (Number(process.env.MAX_UPLOAD_MB) || 25) * 1024 * 1024
        }
      );
      const directory = path.resolve(process.cwd(), "uploads");
      await fs.mkdir(directory, { recursive: true });
      const zipPath = path.join(directory, `github-${Date.now()}-${randomUUID()}.zip`);
      await fs.writeFile(zipPath, response.data);
      return zipPath;
    } catch (error) {
      lastError = error;
      if (![404, 422].includes(error.response?.status)) break;
    }
  }
  if (lastError?.response?.status === 404 || lastError?.response?.status === 422) {
    throw new ApiError(404, "GitHub branch not found");
  }
  throw new ApiError(502, "Could not download the GitHub repository archive");
};

export const analyzeUploadedRepository = async ({ userId, projectId, file }) => {
  try {
    if (!file) throw new ApiError(400, "Upload a ZIP file in the repository field");
    if (!mongoose.isValidObjectId(projectId)) throw new ApiError(400, "A valid project id is required");
    const project = await Project.findOne({ _id: projectId, userId });
    if (!project) throw new ApiError(404, "Project not found");
    const analysis = await analyzeZipRepository(file.path);
    return await saveRepositoryAnalysis({ userId, projectId, analysis });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, `Could not analyze ZIP repository: ${error.message}`);
  } finally {
    if (file?.path) await fs.unlink(file.path).catch(() => {});
  }
};

export const importGithubRepository = async ({ userId, projectId, repositoryUrl, branch }) => {
  if (!mongoose.isValidObjectId(projectId)) throw new ApiError(400, "A valid project id is required");
  const project = await Project.findOne({ _id: projectId, userId });
  if (!project) throw new ApiError(404, "Project not found");
  const { owner, repo } = parseGithubRepositoryUrl(repositoryUrl);
  const zipPath = await downloadGithubZip({ owner, repo, branch: branch || "main" });
  try {
    const analysis = await analyzeZipRepository(zipPath);
    return await saveRepositoryAnalysis({ userId, projectId, analysis, repositoryUrl: `https://github.com/${owner}/${repo}` });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, `Could not analyze GitHub repository: ${error.message}`);
  } finally {
    await fs.unlink(zipPath).catch(() => {});
  }
};
