/**
 * Routes Index
 * Aggregates and exports all route modules
 */

const authRoutes = require('./auth');
const projectRoutes = require('./projects');
const publicRoutes = require('./public');
const insightsRoutes = require('./insights');
const apiRoutes = require('./api');

module.exports = {
    authRoutes,
    projectRoutes,
    publicRoutes,
    insightsRoutes,
    apiRoutes
};
