// 1. Import newman
const newman = require('newman');

// 2. Main function that runs a collection
const runCollection = (filepath) => {

    // 3. Return a Promise
    return new Promise((resolve, reject) => {

        // 4. Array to store results of each API
        const apiResults = [];

        // 5. Run newman
        newman.run({
            collection: filepath,
            reporters: 'cli'
        })

        .on('request', (error, data) => {
    if (error) {
        apiResults.push({
            name: data.item.name,
            url: '',
            status: 'ERROR',
            statusCode: null,
            responseTime: null,
            result: 'FAIL'
        });
    } else {
        apiResults.push({
            name: data.item.name,
            
            url: data.request.url.toString(),
            status: 'SUCCESS',
            statusCode: data.response.code,
            responseTime: data.response.responseTime,
            result: data.response.code < 400 ? 'PASS' : 'FAIL'
        });
    }
})

        
        .on('done', (error, summary) => {
            if (error) {
                reject(error);
            } else {
                resolve({
                    totalAPIs: summary.run.stats.requests.total,
                    passed: summary.run.stats.requests.total - summary.run.stats.requests.failed,
                    failed: summary.run.stats.requests.failed,
                    apiResults: apiResults
                });
            }
        });

    });
};

// 8. Export the function
module.exports = { runCollection };