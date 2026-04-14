const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

// Existing routes
const automationRoutes = require('./routes/automationRoutes');
app.use('/api', automationRoutes);

// New auth routes
const authRoutes = require('./routes/authRoutes');
app.use('/auth', authRoutes);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
