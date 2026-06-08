const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    port: 8081,
  },
  publicPath: process.env.NODE_ENV === 'production'
      ? '/cfr-historic-delays/'
      : '/',
})
