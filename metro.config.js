const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Allows expo-sqlite to load its WASM asset during quick web checks.
config.resolver.assetExts.push('wasm');

module.exports = config;
