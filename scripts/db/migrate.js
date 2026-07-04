const { connectDatabase, disconnectDatabase } = require('../../src/config/database');
const { models } = require('../../src/models');

async function migrate() {
  await connectDatabase();

  for (const [name, model] of Object.entries(models)) {
    await model.syncIndexes();
    console.log(`Indexes synced: ${name}`);
  }

  await disconnectDatabase();
}

migrate().catch(async (error) => {
  console.error(error);
  await disconnectDatabase();
  process.exit(1);
});
