const Project = require('../models/Project');
const Task = require('../models/Task');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
  const { title, description, status, priority, startDate, endDate } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Project title is required' });
  }

  try {
    const project = await Project.create({
      title,
      description,
      status: status || 'Not Started',
      priority: priority || 'Medium',
      startDate,
      endDate,
      createdBy: req.user._id
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({})
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('createdBy', 'name email role');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    project.title = req.body.title || project.title;
    project.description = req.body.description !== undefined ? req.body.description : project.description;
    project.status = req.body.status || project.status;
    project.priority = req.body.priority || project.priority;
    project.startDate = req.body.startDate !== undefined ? req.body.startDate : project.startDate;
    project.endDate = req.body.endDate !== undefined ? req.body.endDate : project.endDate;

    const updatedProject = await project.save();
    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Cascade delete: delete all tasks under this project
    await Task.deleteMany({ projectId: req.params.id });
    
    // Delete project
    await Project.deleteOne({ _id: req.params.id });

    res.json({ message: 'Project and all associated tasks removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject
};
