// services/index.js - export all service modules
module.exports = {
  config: require('./config'),
  records: require('./records'),
  parseFile: require('./parseFile'),
  analyze: require('./analyze'),
  verify: require('./verify'),
  build: require('./build'),
  pipeline: require('./pipeline'),
  util: require('./util'),
};
