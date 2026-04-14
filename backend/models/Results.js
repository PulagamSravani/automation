const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
    collectionName: {
        type: String,
        required: true
    },
    filename: {
        type: String,
        required: true
    },
    totalAPIs: {
        type: Number
    },
    passed: {
        type: Number
    },
    failed: {
        type: Number
    },
    executedAt: {
        type: Date,
        default: Date.now
    },
    apiResults: [
        {
            name: String,
            url:String,
            status: String,
            statusCode: Number,
            responseTime: Number,
            result: String
        }
    ]
});

module.exports = mongoose.model('Result', resultSchema);