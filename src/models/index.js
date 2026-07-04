const mongoose = require('mongoose');
const basePlugin = require('./basePlugin');
const entityDefinitions = require('./entityDefinitions');

const models = {};
const entitiesByModule = {};
const entitiesByCollection = {};

for (const definition of entityDefinitions) {
  const schema = new mongoose.Schema(definition.fields);
  schema.plugin(basePlugin);

  if (definition.name === 'Permission') {
    schema.index({ companyId: 1, module: 1, action: 1, scope: 1 }, { unique: true });
  }

  if (definition.name === 'Role') {
    schema.index({ companyId: 1, name: 1 }, { unique: true });
  }

  const model = mongoose.models[definition.name] || mongoose.model(definition.name, schema, definition.collection);
  models[definition.name] = model;
  entitiesByModule[definition.module] = { ...definition, model };
  entitiesByCollection[definition.collection] = { ...definition, model };
}

function getEntity(moduleName) {
  return entitiesByModule[moduleName] || entitiesByCollection[moduleName];
}

function listModules() {
  return entityDefinitions.map((definition) => definition.module);
}

module.exports = {
  ...models,
  models,
  entityDefinitions,
  entitiesByModule,
  entitiesByCollection,
  getEntity,
  listModules
};
