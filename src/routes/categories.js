const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { verifyToken, requireRole } = require('../middleware/auth');

// Rutas públicas (lectura)
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);

// Rutas protegidas — Solo ADMIN
router.post('/', verifyToken, requireRole(['ADMIN']), categoryController.createCategory);
router.put('/:id', verifyToken, requireRole(['ADMIN']), categoryController.updateCategory);
router.delete('/:id', verifyToken, requireRole(['ADMIN']), categoryController.deleteCategory);

module.exports = router;
