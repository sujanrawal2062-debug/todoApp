require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const app = express();
const PORT = process.env.PORT || 5003;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).json({ message: ' API is running' });
});

app.use('/api/tasks', taskRoutes);

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.name === 'ValidationError') {
        return res.status(400).json({
            message: 'Validation failed',
            errors: Object.values(error.errors).map(item => item.message)
        });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid task ID' });
    }

    console.error(error);
    res.status(error.status || 500).json({
        message: error.message || 'Internal server error'
    });
});

const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
};

if (require.main === module) {
    startServer();
}

module.exports = app;
