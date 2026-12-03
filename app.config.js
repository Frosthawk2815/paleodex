// The app's settings are in app.json. This adds:
// - the code version (git commit) the app was built from, shown at the bottom of Settings, so a
//   build on a phone can be matched to the code. EAS sets EAS_BUILD_GIT_COMMIT_HASH on its build
//   servers; elsewhere it's read from git.
// - for the desktop version (desktop/), built from a single-page web export: its build sets
//   ALMANAC_DESKTOP=1 to switch the web output to that.
const { execSync } = require('child_process');

const commit = () => {
  if (process.env.EAS_BUILD_GIT_COMMIT_HASH) return process.env.EAS_BUILD_GIT_COMMIT_HASH.slice(0, 7);
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'unknown';
  }
};

module.exports = ({ config }) => {
  const withCommit = { ...config, extra: { ...config.extra, commit: commit() } };
  return process.env.ALMANAC_DESKTOP === '1' ? { ...withCommit, web: { ...withCommit.web, output: 'single' } } : withCommit;
};
