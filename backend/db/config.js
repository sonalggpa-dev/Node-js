// Database Configuration
// Change these values according to your MySQL setup

module.exports = {
    development: {
        host: 'localhost',
        port: 3306,
        database: 'product_management',
        username: 'root',
        password: 'Sonal@123@',
        dialect: 'mysql',
        logging: false,
        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
};
