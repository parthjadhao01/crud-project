const express = require("express");
const Project = require("../models/project.model");
const Task = require("../models/task.model");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/:projectId", protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId).populate("tasks");
    if (!project) return res.status(404).json({ message: "Project not found" });

    res.json(project.tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/:projectId", protect, async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: "Task title required" });

    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const task = await Task.create({ title, project: project._id });

    project.tasks.push(task._id);
    await project.save();

    res.status(201).json({ message: "Task created", task });
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:projectId/:taskId", protect, async (req, res) => {
  try {
    const { projectId, taskId } = req.params;

    await Project.findByIdAndUpdate(projectId, { $pull: { tasks: taskId } });
    await Task.findByIdAndDelete(taskId);

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.patch("/:projectId/:taskId/toggle", protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.completed = !task.completed;
    await task.save();

    res.json({ message: "Task updated", task });
  } catch (error) {
    console.error("Error toggling task:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
