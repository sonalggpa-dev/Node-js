const { Product, Category } = require('../models');
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const XLSX = require('xlsx');
const { createObjectCsvStringifier } = require('csv-writer');
const fs = require('fs');
const path = require('path');

// Get all products with pagination, sorting, and search
exports.getAll = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        const search = req.query.search || '';
        const categoryId = req.query.categoryId;
        const sortBy = req.query.sortBy || 'createdAt';
        const order = req.query.order || 'DESC';

        // Build where clause
        const whereClause = {};

        if (search) {
            whereClause[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { '$category.name$': { [Op.like]: `%${search}%` } }
            ];
        }

        if (categoryId) {
            whereClause.categoryId = categoryId;
        }

        // Validate sortBy field
        const allowedSortFields = ['name', 'price', 'createdAt', 'stock'];
        const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        const { count, rows } = await Product.findAndCountAll({
            where: whereClause,
            limit,
            offset,
            order: [[sortField, sortOrder]],
            include: [{
                model: Category,
                as: 'category',
                attributes: ['id', 'uniqueId', 'name']
            }]
        });

        res.json({
            success: true,
            data: {
                products: rows,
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
            message: 'Error fetching products',
            error: error.message
        });
    }
};

// Get single product by ID
exports.getById = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id, {
            include: [{
                model: Category,
                as: 'category'
            }]
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching product',
            error: error.message
        });
    }
};

// Create new product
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

        const { name, description, price, categoryId, stock } = req.body;
        let image = null;

        if (req.file) {
            image = `/uploads/products/${req.file.filename}`;
        }

        // Verify category exists
        const category = await Category.findByPk(categoryId);
        if (!category) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category ID'
            });
        }

        const product = await Product.create({
            name,
            description,
            price,
            image,
            categoryId,
            stock: stock || 0
        });

        const productWithCategory = await Product.findByPk(product.id, {
            include: [{ model: Category, as: 'category' }]
        });

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: productWithCategory
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating product',
            error: error.message
        });
    }
};

// Update product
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

        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        const { name, description, price, categoryId, stock, isActive } = req.body;

        // Verify category if being changed
        if (categoryId && categoryId !== product.categoryId) {
            const category = await Category.findByPk(categoryId);
            if (!category) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid category ID'
                });
            }
        }

        let image = product.image;
        if (req.file) {
            // Delete old image if exists
            if (product.image) {
                const oldImagePath = path.join(__dirname, '..', product.image);
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
            }
            image = `/uploads/products/${req.file.filename}`;
        }

        await product.update({
            name: name || product.name,
            description: description !== undefined ? description : product.description,
            price: price !== undefined ? price : product.price,
            image,
            categoryId: categoryId || product.categoryId,
            stock: stock !== undefined ? stock : product.stock,
            isActive: isActive !== undefined ? isActive : product.isActive
        });

        const updatedProduct = await Product.findByPk(product.id, {
            include: [{ model: Category, as: 'category' }]
        });

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: updatedProduct
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating product',
            error: error.message
        });
    }
};

// Delete product
exports.delete = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Delete image if exists
        if (product.image) {
            const imagePath = path.join(__dirname, '..', product.image);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        await product.destroy();

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting product',
            error: error.message
        });
    }
};

// Bulk upload products
exports.bulkUpload = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a file'
            });
        }

        const filePath = req.file.path;
        const ext = path.extname(req.file.originalname).toLowerCase();

        let data = [];

        if (ext === '.csv') {
            // Parse CSV
            const workbook = XLSX.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        } else if (ext === '.xlsx' || ext === '.xls') {
            // Parse Excel
            const workbook = XLSX.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        }

        if (data.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'File is empty or invalid format'
            });
        }

        // Process in chunks to avoid timeout
        const chunkSize = 100;
        const results = {
            total: data.length,
            success: 0,
            failed: 0,
            errors: []
        };

        // Get all categories for validation
        const categories = await Category.findAll();
        const categoryMap = new Map();
        categories.forEach(cat => {
            categoryMap.set(cat.name.toLowerCase(), cat.id);
            categoryMap.set(cat.uniqueId.toLowerCase(), cat.id);
        });

        for (let i = 0; i < data.length; i += chunkSize) {
            const chunk = data.slice(i, i + chunkSize);

            for (const row of chunk) {
                try {
                    // Validate required fields
                    if (!row.name || !row.price || !row.category) {
                        results.failed++;
                        results.errors.push({
                            row: i + chunk.indexOf(row) + 1,
                            error: 'Missing required fields (name, price, category)'
                        });
                        continue;
                    }

                    // Find category
                    const categoryId = categoryMap.get(row.category.toString().toLowerCase());
                    if (!categoryId) {
                        results.failed++;
                        results.errors.push({
                            row: i + chunk.indexOf(row) + 1,
                            error: `Category "${row.category}" not found`
                        });
                        continue;
                    }

                    await Product.create({
                        name: row.name,
                        description: row.description || '',
                        price: parseFloat(row.price),
                        categoryId,
                        stock: parseInt(row.stock) || 0,
                        image: row.image || null
                    });

                    results.success++;
                } catch (error) {
                    results.failed++;
                    results.errors.push({
                        row: i + chunk.indexOf(row) + 1,
                        error: error.message
                    });
                }
            }
        }

        // Clean up uploaded file
        fs.unlinkSync(filePath);

        res.json({
            success: true,
            message: 'Bulk upload completed',
            data: results
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error processing bulk upload',
            error: error.message
        });
    }
};

// Export products report
exports.exportReport = async (req, res) => {
    try {
        const format = req.query.format || 'xlsx';
        const categoryId = req.query.categoryId;

        const whereClause = {};
        if (categoryId) {
            whereClause.categoryId = categoryId;
        }

        // Fetch products in chunks to handle large datasets
        const products = await Product.findAll({
            where: whereClause,
            include: [{
                model: Category,
                as: 'category',
                attributes: ['name']
            }],
            order: [['createdAt', 'DESC']]
        });

        const reportData = products.map(product => ({
            'Product ID': product.uniqueId,
            'Name': product.name,
            'Description': product.description || '',
            'Price': product.price,
            'Stock': product.stock,
            'Category': product.category ? product.category.name : 'N/A',
            'Status': product.isActive ? 'Active' : 'Inactive',
            'Created At': product.createdAt.toISOString().split('T')[0]
        }));

        if (format === 'csv') {
            // Generate CSV
            const csvStringifier = createObjectCsvStringifier({
                header: [
                    { id: 'Product ID', title: 'Product ID' },
                    { id: 'Name', title: 'Name' },
                    { id: 'Description', title: 'Description' },
                    { id: 'Price', title: 'Price' },
                    { id: 'Stock', title: 'Stock' },
                    { id: 'Category', title: 'Category' },
                    { id: 'Status', title: 'Status' },
                    { id: 'Created At', title: 'Created At' }
                ]
            });

            const csvContent = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(reportData);

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=products_report.csv');
            res.send(csvContent);
        } else {
            // Generate Excel
            const worksheet = XLSX.utils.json_to_sheet(reportData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');

            // Auto-size columns
            const colWidths = Object.keys(reportData[0] || {}).map(key => ({
                wch: Math.max(key.length, 15)
            }));
            worksheet['!cols'] = colWidths;

            const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename=products_report.xlsx');
            res.send(buffer);
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error generating report',
            error: error.message
        });
    }
};

// Get product statistics
exports.getStats = async (req, res) => {
    try {
        const totalProducts = await Product.count();
        const activeProducts = await Product.count({ where: { isActive: true } });
        const totalCategories = await Category.count();

        const categoryStats = await Product.findAll({
            attributes: [
                'categoryId',
                [require('sequelize').fn('COUNT', require('sequelize').col('Product.id')), 'count']
            ],
            include: [{
                model: Category,
                as: 'category',
                attributes: ['name']
            }],
            group: ['categoryId', 'category.id', 'category.name']
        });

        res.json({
            success: true,
            data: {
                totalProducts,
                activeProducts,
                totalCategories,
                categoryStats: categoryStats.map(stat => ({
                    categoryName: stat.category ? stat.category.name : 'Unknown',
                    productCount: parseInt(stat.dataValues.count)
                }))
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics',
            error: error.message
        });
    }
};
