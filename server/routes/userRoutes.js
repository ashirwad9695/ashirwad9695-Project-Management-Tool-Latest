const express = require('express');
const router = express.Router();
const { getUsers, updateUserRole } = require('../controllers/userController');
const { protect, adminOrManager } = require('../middleware/authMiddleware');

router.get('/', protect, getUsers);
router.put('/:id/role', protect, adminOrManager, updateUserRole);

module.exports = router;
