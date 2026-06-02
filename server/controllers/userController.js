const User = require('../models/User');

// @desc    Get all users (excluding password)
// @route   GET /api/users
// @access  Private
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ name: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user role (Admin or Manager only)
// @route   PUT /api/users/:id/role
// @access  Private (Admin/Manager)
const updateUserRole = async (req, res) => {
  const { role } = req.body;

  if (!role || !['Admin', 'Project Manager', 'Member'].includes(role)) {
    return res.status(400).json({ message: 'Invalid or missing role value' });
  }

  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  updateUserRole
};
