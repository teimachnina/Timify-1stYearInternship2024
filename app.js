const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const path = require('path');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());  // Replacing body-parser with express built-in methods
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'frontend')));

// MySQL Database connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3307),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'timify'
});

// Connect to the MySQL database
db.connect(err => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Routes

// Get all books
app.get('/books', (req, res) => {
    const query = 'SELECT * FROM books';
    
    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch books' });
        }
        res.json(results);  // Send the books data as JSON
    });
});

// Post a new book (Book donation)
app.post('/donate-book', async (req, res) => {
    try {
        const { name, author, category, publishDate } = req.body;
        
        // Validate input
        if (!name || !author || !category || !publishDate) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Insert into MySQL database using the correct db variable
        const query = 'INSERT INTO books (name, author, category, publishDate) VALUES (?, ?, ?, ?)';
        db.query(query, [name, author, category, publishDate], (err, results) => {
            if (err) {
                console.error('Error inserting book:', err);
                return res.status(500).json({ message: 'Failed to donate book. Please try again.' });
            }

            res.status(201).json({ message: 'Book donated successfully!' });
        });

    } catch (error) {
        console.error("Error in /donate-book:", error);
        res.status(500).json({ message: "Server error. Please try again." });
    }
});

// POST route for sign-up (user registration)
app.post('/sign-up', async (req, res) => {
    const { fullName, email, password } = req.body;

    // Validate input
    if (!fullName || !email || !password) {
        return res.status(400).json({ message: 'All fields are required!' });
    }

    try {
        // Check if the email already exists
        const checkEmailQuery = 'SELECT * FROM users WHERE email = ?';
        db.query(checkEmailQuery, [email], async (err, results) => {
            if (err) {
                console.error('Error checking email:', err);
                return res.status(500).json({ message: 'Failed to check email. Please try again.' });
            }
            
            if (results.length > 0) {
                return res.status(400).json({ message: 'Email is already registered!' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Insert into MySQL (with hashed password)
            const query = 'INSERT INTO users (fullName, email, password) VALUES (?, ?, ?)';
            db.query(query, [fullName, email, hashedPassword], (err, results) => {
                if (err) {
                    console.error('Error inserting user:', err);
                    return res.status(500).json({ message: 'Failed to register user' });
                }
                return res.status(201).json({ message: 'User registered successfully!' });
            });
        });
    } catch (error) {
        console.error("Error in /sign-up:", error);
        res.status(500).json({ message: "Server error. Please try again." });
    }
});

// POST route for sign-in (user login)
app.post('/sign-in', (req, res) => {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required!' });
    }

    // Fetch user from the database
    const query = 'SELECT * FROM users WHERE email = ?';
    db.query(query, [email], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Internal server error' });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const storedPassword = results[0].password;

        // Compare entered password with stored password using bcrypt
        bcrypt.compare(password, storedPassword, (err, result) => {
            if (err) {
                console.error('Error comparing passwords:', err);
                return res.status(500).json({ message: 'Internal server error' });
            }

            if (result) {
                return res.status(200).json({ message: 'Sign-in successful!' });
            } else {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
        });
    });
});

// Starting the server
const PORT = process.env.PORT || 3006;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
