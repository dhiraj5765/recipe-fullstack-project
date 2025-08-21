// Import required libraries
const fs = require('fs');
const mysql = require('mysql2/promise');

// --- ⚙️ DATABASE CONNECTION DETAILS ---
// IMPORTANT: Replace these with your actual database credentials
// --- ⚙️ DATABASE CONNECTION DETAILS ---
// Updated with your specific password and port
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'Dhiraj@1234', // 👈 Your password here
    database: 'recipes_db',
    port: 3307               // 👈 Add this line for your port
};
// This is the main function that will do all the work
async function importData() {
    let connection;
    try {
        console.log("Reading recipes.json file... 📄");
        // 1. Read the JSON file from your folder
        const data = fs.readFileSync('recipes.json', 'utf8');
        const recipes = JSON.parse(data);
        console.log(`Found ${recipes.length} recipe(s) in the file.`);

        // 2. Connect to the MySQL database
        connection = await mysql.createConnection(dbConfig);
        console.log("Successfully connected to the database. 🔌");

        // 3. Loop through each recipe and insert it
        for (const recipe of recipes) {
            
            // This section cleans the data, converting "NaN" or invalid numbers to NULL
            const rating = !isNaN(parseFloat(recipe.rating)) ? parseFloat(recipe.rating) : null;
            const prep_time = !isNaN(parseInt(recipe.prep_time, 10)) ? parseInt(recipe.prep_time, 10) : null;
            const cook_time = !isNaN(parseInt(recipe.cook_time, 10)) ? parseInt(recipe.cook_time, 10) : null;
            const total_time = !isNaN(parseInt(recipe.total_time, 10)) ? parseInt(recipe.total_time, 10) : null;

            // The SQL query to insert a recipe into your table
            const query = `
                INSERT INTO recipes (cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            // The values to be inserted, matching the order of the query's question marks
            const values = [
                recipe.cuisine,
                recipe.title,
                rating,
                prep_time,
                cook_time,
                total_time,
                recipe.description,
                JSON.stringify(recipe.nutrients), // We must turn the nutrients object into a JSON string to store it
                recipe.serves
            ];

            // 4. Execute the query with the values
            await connection.execute(query, values);
        }

        console.log("✅ Success! All recipes have been imported into the database.");

    } catch (error) {
        console.error("❌ An error occurred:", error);
    } finally {
        // 5. Always close the database connection when you're done
        if (connection) {
            await connection.end();
            console.log("Database connection closed.");
        }
    }
}

// This line actually runs the function you just created
importData();