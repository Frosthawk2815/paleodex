// The app's settings are in app.json. The desktop version (desktop/) is built from a single-page web
// export, so its build sets ALMANAC_DESKTOP=1 to switch the web output to that.
module.exports = ({ config }) => (process.env.ALMANAC_DESKTOP === '1' ? { ...config, web: { ...config.web, output: 'single' } } : config);
