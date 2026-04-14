const express = require('express');
const router = express.Router();
const multer = require('multer');
const automationController = require('../controllers/automationController');

// 1. Import auth middleware
const verifyToken = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './uploads');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// 2. Add verifyToken to all routes
router.post('/uploadCollection', verifyToken, upload.single('collection'), automationController.uploadCollection);
router.post('/createCollection', verifyToken, automationController.createCollection);
router.post('/runAutomation', verifyToken, automationController.runAutomation);
router.get('/results', verifyToken, automationController.getResults);
router.get('/collections', verifyToken, automationController.getCollections);
module.exports = router;