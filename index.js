const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: '*'
}));

app.use(express.json());

app.get('/api/classify', async (req, res) => {
    try {
        if (req.query.name === undefined || req.query.name === '') {
            return res.status(400).json({
                status: 'error',
                message: 'Missing or empty name parameter'
            });
        }

        const { name } = req.query;

        if (typeof name !== 'string') {
            return res.status(422).json({
                status: 'error',
                message: 'name is not a string'
            });
        }

        let genderizeResponse;
        try {
            genderizeResponse = await axios.get(`https://api.genderize.io?name=${encodeURIComponent(name)}`, {
                timeout: 30000
            });
        } catch (upstreamError) {
            console.error("Upstream error:", upstreamError.message);
            return res.status(502).json({
                status: 'error',
                message: 'Upstream or server failure'
            });
        }

        const data = genderizeResponse.data;

        if (data.gender === null || data.count === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'No prediction available for the provided name'
            });
        }

        const probability = data.probability;
        const sample_size = data.count;
        const is_confident = (probability >= 0.7 && sample_size >= 100);

        return res.status(200).json({
            status: 'success',
            data: {
                name: data.name,
                gender: data.gender,
                probability: probability,
                sample_size: sample_size,
                is_confident: is_confident,
                processed_at: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error("Global error:", error);
        return res.status(500).json({
            status: 'error',
            message: 'Upstream or server failure (global)'
        });
    }
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

module.exports = app;
