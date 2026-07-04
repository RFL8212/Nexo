const { connectDatabase, disconnectDatabase } = require('../../src/config/database');
const { models } = require('../../src/models');

async function reset() {
  await connectDatabase();

  for (const model of Object.values(models)) {
    await model.deleteMany({});
  }

  console.log('NEXO database reset completed');
  await disconnectDatabase();
}

reset().catch(async (error) => {
  console.error(error);
  await disconnectDatabase();
  process.exit(1);
});
