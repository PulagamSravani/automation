const path = require('path');
const fs = require('fs');
const newmanService = require('../services/newmanService');

// 1. Import models
const Collection = require('../models/collection');
const Result = require('../models/Results');

// 2. Upload Collection Controller
const uploadCollection = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Read the uploaded file to count APIs
        const fileContent = fs.readFileSync(req.file.path, 'utf8');
        const collectionJSON = JSON.parse(fileContent);
        const apiCount = collectionJSON.item ? collectionJSON.item.length : 0;

        // 3. Save collection details to MongoDB
        const collection = new Collection({
            name: collectionJSON.info.name,
            filename: req.file.filename,
            apiCount: apiCount
        });
        await collection.save();

        res.status(200).json({
            message: 'Collection uploaded successfully',
            collection: collection
        });

    } catch (error) {
        res.status(500).json({ message: 'Upload failed', error: error.message });
    }
};

// 4. Create Collection Controller
const createCollection = async (req, res) => {
    try {
        const { collectionName, apis } = req.body;

        // Build Postman collection JSON
        const collectionJSON = {
            info: {
                name: collectionName,
                schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
            },
            item: apis.map(api => ({
                name: api.name,
                request: {
                    method: api.method,
                    url: api.url,
                    header: api.headers || [],
                    body: api.body ? {
                        mode: 'raw',
                        raw: api.body,
                        options: { raw: { language: 'json' } }
                    } : {}
                }
            }))
        };

        // Save file to uploads folder
        const filename = Date.now() + '-' + collectionName + '.json';
        const filepath = path.join('./uploads', filename);
        fs.writeFileSync(filepath, JSON.stringify(collectionJSON, null, 2));

        // 5. Save collection to MongoDB
        const collection = new Collection({
            name: collectionName,
            filename: filename,
            apiCount: apis.length
        });
        await collection.save();

        res.status(200).json({
            message: 'Collection created successfully',
            collection: collection
        });

    } catch (error) {
        res.status(500).json({ message: 'Collection creation failed', error: error.message });
    }
};

// 6. Run Automation Controller
const runAutomation = async (req, res) => {
    try {
        const { filename } = req.body;
        const filepath = path.join('./uploads', filename);

        if (!fs.existsSync(filepath)) {
            return res.status(404).json({ message: 'Collection file not found' });
        }

        // Run newman
        const results = await newmanService.runCollection(filepath);

        // 7. Find collection name from MongoDB
        const collection = await Collection.findOne({ filename });
        const collectionName = collection ? collection.name : filename;

        // 8. Save results to MongoDB
        const result = new Result({
            collectionName: collectionName,
            filename: filename,
            totalAPIs: results.totalAPIs,
            passed: results.passed,
            failed: results.failed,
            apiResults: results.apiResults
        });
        await result.save();

        res.status(200).json({
            message: 'Automation completed',
            results: results
        });

    } catch (error) {
        res.status(500).json({ message: 'Automation failed', error: error.message });
    }
};

// 9. Get Results Controller
const getResults = async (req, res) => {
    try {
        // Fetch all results from MongoDB sorted by latest first
        const results = await Result.find().sort({ executedAt: -1 });

        if (!results || results.length === 0) {
            return res.status(404).json({ message: 'No results found' });
        }

        res.status(200).json({ results });

    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch results', error: error.message });
    }
};

// 10. Get All Collections Controller
const getCollections = async (req, res) => {
    try {
        // Fetch all collections from MongoDB sorted by latest first
        const collections = await Collection.find().sort({ createdAt: -1 });
        res.status(200).json({ collections });

    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch collections', error: error.message });
    }
};

// 11. Export all controllers
module.exports = {
    uploadCollection,
    createCollection,
    runAutomation,
    getResults,
    getCollections
};