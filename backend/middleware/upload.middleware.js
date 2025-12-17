const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

//  for product images
const imageStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const productDir = path.join(uploadDir, 'products');
        if (!fs.existsSync(productDir)) {
            fs.mkdirSync(productDir, { recursive: true });
        }
        cb(null, productDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

//  for bulk upload files
const bulkStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const bulkDir = path.join(uploadDir, 'bulk');
        if (!fs.existsSync(bulkDir)) {
            fs.mkdirSync(bulkDir, { recursive: true });
        }
        cb(null, bulkDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'bulk-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// for images
const imageFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

// for bulk upload (CSV, Excel)
const bulkFilter = (req, file, cb) => {
    const allowedTypes = /csv|xlsx|xls/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

    if (extname) {
        cb(null, true);
    } else {
        cb(new Error('Only CSV and Excel files are allowed!'), false);
    }
};

const uploadImage = multer({
    storage: imageStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: imageFilter
});

const uploadBulk = multer({
    storage: bulkStorage,
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: bulkFilter
});

module.exports = { uploadImage, uploadBulk };
