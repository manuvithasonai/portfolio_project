const express = require('express');
const publicPortfolioController = require('../controllers/publicPortfolio');
const { validate } = require('../validators/request');
const { portfolioParamsSchema } = require('../validators/publicPortfolio');

const router = express.Router();
router.get('/portfolio/:slug', validate(portfolioParamsSchema, 'params'), publicPortfolioController.getBySlug);

module.exports = router;
