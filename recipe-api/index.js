// --- 1. SETUP ---
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors'); // 👈 This line was added
const app = express();
const PORT = 3000;

app.use(cors()); // 👈 This line was added

// --- 2. DATABASE CONNECTION ---
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'Dhiraj@1234', // Your password
    database: 'recipes_db',
    port: 3307,              // Your port
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Create a connection pool
const pool = mysql.createPool(dbConfig);

// --- 3. API ENDPOINTS ---

// == Endpoint 1: Get All Recipes (Paginated & Sorted) ==
app.get('/api/recipes', async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const offset = (page - 1) * limit;

        const [countResult] = await pool.query('SELECT COUNT(*) as total FROM recipes');
        const total = countResult[0].total;

        const [recipes] = await pool.query('SELECT * FROM recipes ORDER BY rating DESC LIMIT ? OFFSET ?', [limit, offset]);
        
        res.json({
            page,
            limit,
            total,
            data: recipes
        });

    } catch (error) {
        console.error("Error fetching recipes:", error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// == Endpoint 2: Search for Recipes ==
app.get('/api/recipes/search', async (req, res) => {
    try {
        let query = 'SELECT * FROM recipes WHERE 1=1';
        const params = [];

        if (req.query.title) {
            query += ' AND title LIKE ?';
            params.push(`%${req.query.title}%`);
        }
        if (req.query.cuisine) {
            query += ' AND cuisine = ?';
            params.push(req.query.cuisine);
        }
        
        const [results] = await pool.query(query, params);
        res.json({ data: results });

    } catch (error) {
        console.error("Error searching recipes:", error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// --- 4. START THE SERVER ---
app.listen(PORT, () => {
    console.log(`✅ Server is running and listening on http://localhost:${PORT}`);
});