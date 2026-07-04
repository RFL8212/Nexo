const ACTIONS = [
  'create',
  'read',
  'update',
  'delete',
  'list',
  'export',
  'import',
  'assign',
  'approve',
  'reject',
  'archive',
  'restore'
];

const SCOPES = ['own', 'team', 'company', 'global'];

module.exports = {
  ACTIONS,
  SCOPES
};
