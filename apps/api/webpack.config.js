const nodeExternals = require('webpack-node-externals');
const { resolve } = require('path');

module.exports = (options) => ({
  ...options,
  externals: [
    nodeExternals({
      allowlist: [/^@dap-barber\//],
    }),
  ],
  resolve: {
    ...options.resolve,
    alias: {
      '@dap-barber/domain': resolve(__dirname, '../../packages/domain/src'),
      '@dap-barber/database': resolve(__dirname, '../../packages/database/src'),
      '@dap-barber/shared-types': resolve(__dirname, '../../packages/shared-types/src'),
    },
  },
});
