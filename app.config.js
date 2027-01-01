// The public web demo is served from /gurukul-demo, so only that build gets a base path.
module.exports = ({ config }) =>
  process.env.EXPO_PUBLIC_DEMO === '1'
    ? { ...config, experiments: { ...config.experiments, baseUrl: '/gurukul-demo' } }
    : config;
