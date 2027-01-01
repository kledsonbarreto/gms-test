const { defineConfig } = require("cypress");
const iniciarServidores = require("./cypress/servidores");

module.exports = defineConfig({
  e2e: {
    async setupNodeEvents(on, config) {
      // Sobe o site (8080) e a API (3000) se ainda não estiverem no ar
      await iniciarServidores();
      // Confere de novo antes de cada spec, caso algum servidor tenha caído
      on('before:spec', () => iniciarServidores());
      return config;
    },
    baseUrl: 'http://127.0.0.1:8080/',
    video: true
  },
});
