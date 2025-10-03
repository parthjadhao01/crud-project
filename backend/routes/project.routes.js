const express = require("express");
const Project = require("../models/project.model");
const User = require("../models/user.model");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    const project = await Project.create({
      title,
      description,
      owner: req.user._id,
    });

    await User.findByIdAndUpdate(req.user._id, {
      $push: { projectId: project._id }, 
    });

    res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("projectId");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      count: user.projectId.length,
      projects: user.projectId,
    });
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/", protect, async (req, res) => {
  try {
    const projectId = req.query.id;

    if (!projectId) {
      return res.status(400).json({ message: "Project ID is required" });
    }

    const project = await Project.findOneAndDelete({
      _id: projectId,
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found or not authorized" });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { projectId },
    });

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", protect, async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
    }).populate("tasks"); // Assuming Project has tasks ref

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (error) {
    console.error("Error fetching project details:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
