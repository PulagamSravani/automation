
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'your-secret-key-here';


const verifyToken = (req, res, next) => {
    try {
        
        const token = req.headers.authorization?.split(' ')[1];

        
        if (!token) {
            return res.status(401).json({ message: 'No token provided, access denied' });
        }

        
        const decoded = jwt.verify(token, JWT_SECRET);

        
        req.user = decoded;

        
        next();

    } catch (error) {
        res.status(401).json({ message: 'Invalid token, access denied' });
    }
};

module.exports = verifyToken;
