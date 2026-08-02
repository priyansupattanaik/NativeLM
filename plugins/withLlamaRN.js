const { withProjectBuildGradle, withAppBuildGradle, withSettingsGradle } = require('@expo/config-plugins');

const withLlamaRN = (config) => {
  // Add to settings.gradle
  config = withSettingsGradle(config, (config) => {
    if (!config.modResults.contents.includes('llama_rn')) {
      config.modResults.contents += `
include ':llama_rn'
project(':llama_rn').projectDir = new File(rootProject.projectDir, '../node_modules/llama.rn/android')
`;
    }
    return config;
  });

  // Add to app/build.gradle dependencies
  config = withAppBuildGradle(config, (config) => {
    if (!config.modResults.contents.includes('llama_rn')) {
      config.modResults.contents = config.modResults.contents.replace(
        'dependencies {',
        `dependencies {
    implementation project(':llama_rn')`
      );
    }
    return config;
  });

  return config;
};

module.exports = withLlamaRN;