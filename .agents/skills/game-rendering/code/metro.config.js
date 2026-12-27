const { getDefaultConfig } = require('expo/metro-config');
const { sep } = require('node:path');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('glb');
// expo-gl requires Reanimated only to draw from worklets, which no screen does.
// Its own try/catch covers the absence, so 1 MB of bytecode stays out.
const fallback = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, name, platform) =>
  name === 'react-native-reanimated' &&
  context.originModulePath.includes(`${sep}expo-gl${sep}`)
    ? {
        type: 'sourceFile',
        filePath: require.resolve('./scripts/no-reanimated.js'),
      }
    : (fallback ?? context.resolveRequest)(context, name, platform);
module.exports = config;
