const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const sequelize = require('./database');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/todos', require('./routes/todos'));
app.use('/api/user', require('./routes/user'));
app.use('/api/memory', require('./routes/memory'));

app.get('/', (req, res) => {
    res.send('Todo API is running');
});

const start = async () => {
    try {
        await sequelize.sync();
        console.log('Database synced');
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
};

start();
