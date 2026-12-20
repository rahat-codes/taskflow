const path = require('path');
const dotenv = require('dotenv');
const {Pool} = require('pg');

// Load environment variable from the project root
dotenv.config(
    {
        path: path.resolve(__dirname, '../.env')
    }
);

// Create a connection pool
const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});


// Export the poll so other files can use it
module.exports = pool;