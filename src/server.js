const app = require('./app');
const env = require('./config/env');
const { connectDatabase } = require('./config/database');

connectDatabase()
  .then(() => {
    app.listen(env.port, () => {
      console.log(`NEXO API running on port ${env.port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to start NEXO API', error);
    process.exit(1);
  });
