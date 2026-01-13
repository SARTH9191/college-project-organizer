/**
 * Config module index
 * Re-exports all config modules
 */

const database = require('./database');
const constants = require('./constants');

module.exports = {
    ...database,
    ...constants
};
