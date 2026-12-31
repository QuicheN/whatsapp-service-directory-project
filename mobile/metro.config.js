const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');
const { applyPublicEnv } = require('./scripts/public-env');

applyPublicEnv(path.resolve(__dirname, '../.env'));

module.exports = getDefaultConfig(__dirname);
