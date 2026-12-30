import mongoose from "mongoose";
import Project from "../models/Project.js";
import Generation from "../models/Generation.js";
import { ApiError } from "../utils/ApiError.js";

export const createProject = (userId, payload) => {
  return Project.create({
    userId,
    projectName: payload.projectName,
    repositoryUrl: payload.repositoryUrl || ""
  });
};

export const listProjects = async (userId) => {
  const projects = await Project.find({ userId }).sort({ createdAt: -1 }).lean();
  const counts = await Generation.aggregate([
    { $match: { projectId: { $in: projects.map((project) => project._id) } } },
    { $group: { _id: "$projectId", count: { $sum: 1 } } }
  ]);
  const countByProjectId = new Map(counts.map(({ _id, count }) => [_id.toString(), count]));
  return projects.map((project) => ({
    ...project,
    generationCount: countByProjectId.get(project._id.toString()) || 0
  }));
};

export const getProjectForUser = async (userId, projectId) => {
  if (!mongoose.isValidObjectId(projectId)) {
    throw new ApiError(404, "Project not found");
  }
  const project = await Project.findOne({ _id: projectId, userId });
  if (!project) {
    throw new ApiError(404, "Project not found");
  }
  return project;
};

export const getProjectDetails = async (userId, projectId) => {
  const project = await getProjectForUser(userId, projectId);
  const generations = await Generation.find({ projectId: project._id })
    .sort({ createdAt: -1 })
    .limit(100);
  return { project, generations };
};
