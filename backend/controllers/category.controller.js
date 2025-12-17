const { Category, Product } = require('../models');
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');

// Get all categories with pagination
exports.getAll = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        const search = req.query.search || '';
        const all = req.query.all === 'true';

        const whereClause = search ? {
            name: { [Op.like]: `%${search}%` }
        } : {};

        if (all) {
            // Return all categories without pagination (for dropdowns)
            const categories = await Category.findAll({
                where: { isActive: true },
                order: [['name', 'ASC']]
            });
            return res.json({
                success: true,
                data: categories
            });
        }

        const { count, rows } = await Category.findAndCountAll({
            where: whereClause,
            limit,
            offset,
            order: [['createdAt', 'DESC']],
            include: [{
                model: Product,
                as: 'products',
                attributes: ['id']
            }]
        });

        // Add product count to each category
        const categoriesWithCount = rows.map(cat => ({
            ...cat.toJSON(),
            productCount: cat.products ? cat.products.length : 0
        }));

        res.json({
            success: true,
            data: {
                categories: categoriesWithCount,
                pagination: {
                    total: count,
                    page,
                    limit,
                    totalPages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching categories',
            error: error.message
        });
    }
};

// Get single category by ID
exports.getById = async (req, res) => {
    try {
        const category = await Category.findByPk(req.params.id, {
            include: [{
                model: Product,
                as: 'products'
            }]
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        res.json({
            success: true,
            data: category
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching category',
            error: error.message
        });
    }
};

// Create new category
exports.create = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { name, description } = req.body;

        const existingCategory = await Category.findOne({ where: { name } });
        if (existingCategory) {
            return res.status(400).json({
                success: false,
                message: 'Category with this name already exists'
            });
        }

        const category = await Category.create({
            name,
            description
        });

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: category
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating category',
            error: error.message
        });
    }
};

// Update category
exports.update = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const category = await Category.findByPk(req.params.id);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        const { name, description, isActive } = req.body;

        // Check if name is being changed and if it's already taken
        if (name && name !== category.name) {
            const existingCategory = await Category.findOne({ where: { name } });
            if (existingCategory) {
                return res.status(400).json({
                    success: false,
                    message: 'Category name is already taken'
                });
            }
        }

        await category.update({
            name: name || category.name,
            description: description !== undefined ? description : category.description,
            isActive: isActive !== undefined ? isActive : category.isActive
        });

        res.json({
            success: true,
            message: 'Category updated successfully',
            data: category
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating category',
            error: error.message
        });
    }
};

// Delete category
exports.delete = async (req, res) => {
    try {
        const category = await Category.findByPk(req.params.id, {
            include: [{
                model: Product,
                as: 'products'
            }]
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        // Check if category has products
        if (category.products && category.products.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete category with existing products. Please delete or reassign products first.'
            });
        }

        await category.destroy();

        res.json({
            success: true,
            message: 'Category deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting category',
            error: error.message
        });
    }
};
