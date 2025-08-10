import libConfig from './lib.config.js';

export default {
  ...libConfig,
  output: {
    ...libConfig.output,
    filename: 'umap-js.min.js',
  },
  optimization: { minimize: true },
};
