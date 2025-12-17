const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

// Controllers
const authController = require('../controllers/auth.controller');
const userController = require('../controllers/user.controller');
const categoryController = require('../controllers/category.controller');
const productController = require('../controllers/product.controller');

// Middleware
const { auth, adminOnly } = require('../middleware/auth.middleware');
const { uploadImage, uploadBulk } = require('../middleware/upload.middleware');

// AUTHENTICATION ROUTES

const registerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
];

const loginValidation = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required')
];

// Public auth routes
router.post('/auth/register', registerValidation, authController.register);
router.post('/auth/login', loginValidation, authController.login);

// Protected auth routes
router.get('/auth/profile', auth, authController.getProfile);
router.put('/auth/password', auth, authController.updatePassword);

// USER ROUTES (All require authentication)

const createUserValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
];

const updateUserValidation = [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Please provide a valid email')
];

router.get('/users', auth, userController.getAll);
router.get('/users/:id', auth, userController.getById);
router.post('/users', auth, adminOnly, createUserValidation, userController.create);
router.put('/users/:id', auth, updateUserValidation, userController.update);
router.delete('/users/:id', auth, adminOnly, userController.delete);


// CATEGORY ROUTES (All require authentication)


const createCategoryValidation = [
    body('name').trim().notEmpty().withMessage('Category name is required')
];

const updateCategoryValidation = [
    body('name').optional().trim().notEmpty().withMessage('Category name cannot be empty')
];

router.get('/categories', auth, categoryController.getAll);
router.get('/categories/:id', auth, categoryController.getById);
router.post('/categories', auth, createCategoryValidation, categoryController.create);
router.put('/categories/:id', auth, updateCategoryValidation, categoryController.update);
router.delete('/categories/:id', auth, categoryController.delete);


// PRODUCT ROUTES (All require authentication)


const createProductValidation = [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('categoryId').isInt().withMessage('Valid category ID is required')
];

const updateProductValidation = [
    body('name').optional().trim().notEmpty().withMessage('Product name cannot be empty'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('categoryId').optional().isInt().withMessage('Valid category ID is required')
];

router.get('/products', auth, productController.getAll);
router.get('/products/stats', auth, productController.getStats);
router.get('/products/export', auth, productController.exportReport);
router.get('/products/:id', auth, productController.getById);
router.post('/products', auth, uploadImage.single('image'), createProductValidation, productController.create);
router.put('/products/:id', auth, uploadImage.single('image'), updateProductValidation, productController.update);
router.delete('/products/:id', auth, productController.delete);
router.post('/products/bulk-upload', auth, uploadBulk.single('file'), productController.bulkUpload);

module.exports = router;
