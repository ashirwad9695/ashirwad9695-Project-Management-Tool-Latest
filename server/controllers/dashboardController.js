const Project = require('../models/Project');
const Task = require('../models/Task');

// @desc    Get dashboard metrics & analytics
// @route   GET /api/dashboard/stats
// @access  Private
const getStats = async (req, res) => {
  try {
    const totalProjects = await Project.countDocuments();
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: 'Completed' });
    const pendingTasks = await Task.countDocuments({ status: { $in: ['To Do', 'In Progress'] } });

    // Project progress calculations
    const projects = await Project.find({});
    const projectProgressList = await Promise.all(
      projects.map(async (project) => {
        const projectTasksCount = await Task.countDocuments({ projectId: project._id });
        const projectCompletedTasksCount = await Task.countDocuments({
          projectId: project._id,
          status: 'Completed'
        });

        const progressPercent = projectTasksCount > 0 
          ? Math.round((projectCompletedTasksCount / projectTasksCount) * 100)
          : (project.status === 'Completed' ? 100 : 0);

        return {
          id: project._id,
          title: project.title,
          status: project.status,
          priority: project.priority,
          totalTasks: projectTasksCount,
          completedTasks: projectCompletedTasksCount,
          progress: progressPercent
        };
      })
    );

    // Recent activity list
    const recentProjects = await Project.find({})
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Chart breakdown metrics
    const statusBreakdown = [
      { name: 'To Do', value: await Task.countDocuments({ status: 'To Do' }) },
      { name: 'In Progress', value: await Task.countDocuments({ status: 'In Progress' }) },
      { name: 'Completed', value: completedTasks }
    ];

    const priorityBreakdown = [
      { name: 'Low', value: await Task.countDocuments({ priority: 'Low' }) },
      { name: 'Medium', value: await Task.countDocuments({ priority: 'Medium' }) },
      { name: 'High', value: await Task.countDocuments({ priority: 'High' }) }
    ];

    res.json({
      summary: {
        totalProjects,
        totalTasks,
        completedTasks,
        pendingTasks
      },
      projectProgressList,
      recentProjects,
      statusBreakdown,
      priorityBreakdown
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStats
};
