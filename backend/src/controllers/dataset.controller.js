const mongoose = require("mongoose");

const { createDataset } = require("../services/dataset.service");
const { Dataset } = require("../models/dataset.model");
const { Project } = require("../models/project.model");

async function uploadDataset(req, res) {
  try {
    const userId = req.user?.id;
    const projectId = req.params.projectId;
    const file = req.file;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    if (!file) {
      return res.status(400).json({
        message: "Please select a CSV or JSON file.",
      });
    }

    const dataset = await createDataset(projectId, file, userId);

    return res.status(201).json({
      message: "Dataset uploaded successfully.",
      dataset,
    });
  } catch (error) {
    console.error("UPLOAD DATASET ERROR:", error);

    const message =
      error instanceof Error ? error.message : "Failed to upload dataset.";

    const status = message.includes("not found or you do not have access")
      ? 404
      : 400;

    return res.status(status).json({ message });
  }
}

async function getProjectDatasets(req, res) {
  try {
    const userId = req.user?.id;
    const projectId = req.params.projectId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID.",
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      createdBy: userId,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or you do not have access to it.",
      });
    }

    const datasets = await Dataset.find({ projectId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({ datasets });
  } catch (error) {
    console.error("GET PROJECT DATASETS ERROR:", error);

    return res.status(500).json({
      message: "Failed to retrieve datasets.",
    });
  }
}

module.exports = {
  uploadDataset,
  getProjectDatasets,
};
