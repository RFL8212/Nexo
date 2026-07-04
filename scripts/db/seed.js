const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const env = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/database');
const { ACTIONS } = require('../../src/constants/actions');
const {
  Company,
  User,
  Role,
  Permission,
  Pipeline,
  PipelineStage,
  Category,
  CostCenter,
  PaymentMethod,
  entityDefinitions
} = require('../../src/models');

const DEFAULT_MODULES = entityDefinitions.map((definition) => definition.module);

async function ensurePermissions(companyId) {
  const permissions = [];

  for (const module of DEFAULT_MODULES) {
    for (const action of ACTIONS) {
      permissions.push({
        companyId,
        module,
        action,
        scope: 'company',
        description: `${action} access for ${module}`
      });
    }
  }

  await Permission.bulkWrite(
    permissions.map((permission) => ({
      updateOne: {
        filter: {
          companyId: permission.companyId,
          module: permission.module,
          action: permission.action,
          scope: permission.scope
        },
        update: { $setOnInsert: permission },
        upsert: true
      }
    }))
  );

  return Permission.find({ companyId });
}

async function ensureRoles(companyId, permissions) {
  const byModule = (modules, scope = 'company') =>
    permissions
      .filter((permission) => modules === '*' || modules.includes(permission.module))
      .filter((permission) => permission.scope === scope)
      .map((permission) => permission._id);

  const rolePlans = [
    { name: 'super_admin', description: 'Global administrator', scope: 'global', permissionIds: permissions.map((item) => item._id) },
    { name: 'admin', description: 'Company administrator', scope: 'company', permissionIds: permissions.map((item) => item._id) },
    { name: 'manager', description: 'Manager access', scope: 'company', permissionIds: byModule('*') },
    { name: 'sales', description: 'Sales team access', scope: 'company', permissionIds: byModule(['leads', 'clients', 'contacts', 'opportunities', 'pipelines', 'pipeline_stages', 'kanban_cards', 'interactions', 'follow_ups', 'products', 'services', 'proposals', 'proposal_items', 'contracts', 'goals']) },
    { name: 'finance', description: 'Finance team access', scope: 'company', permissionIds: byModule(['accounts_payable', 'accounts_receivable', 'cash_flow', 'categories', 'cost_centers', 'payment_methods', 'installments', 'invoices', 'financial_reports', 'contracts']) },
    { name: 'support', description: 'Support team access', scope: 'company', permissionIds: byModule(['clients', 'contacts', 'whatsapp_accounts', 'whatsapp_contacts', 'whatsapp_conversations', 'whatsapp_messages', 'whatsapp_templates', 'chatbot_flows', 'chatbot_sessions', 'ai_summaries', 'tasks']) },
    { name: 'viewer', description: 'Read-only access', scope: 'company', permissionIds: permissions.filter((item) => ['read', 'list', 'export'].includes(item.action)).map((item) => item._id) }
  ];

  const roles = [];
  for (const role of rolePlans) {
    const saved = await Role.findOneAndUpdate(
      { companyId, name: role.name },
      { ...role, companyId },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    roles.push(saved);
  }

  return roles;
}

async function seedCommercial(companyId, adminId) {
  const pipeline = await Pipeline.findOneAndUpdate(
    { companyId, name: 'Pipeline Comercial Padrao' },
    { companyId, name: 'Pipeline Comercial Padrao', isDefault: true, status: 'active', createdBy: adminId, updatedBy: adminId },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const stages = [
    ['Novo', 1, 10],
    ['Qualificacao', 2, 25],
    ['Proposta', 3, 50],
    ['Negociacao', 4, 75],
    ['Ganho', 5, 100]
  ];

  for (const [name, order, probability] of stages) {
    await PipelineStage.findOneAndUpdate(
      { companyId, pipelineId: pipeline._id, name },
      { companyId, pipelineId: pipeline._id, name, order, probability, createdBy: adminId, updatedBy: adminId },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
}

async function seedFinance(companyId, adminId) {
  const categories = [
    ['Receita de vendas', 'income'],
    ['Receita de servicos', 'income'],
    ['Fornecedores', 'expense'],
    ['Marketing', 'expense'],
    ['Operacional', 'expense']
  ];

  for (const [name, type] of categories) {
    await Category.findOneAndUpdate(
      { companyId, name },
      { companyId, name, type, createdBy: adminId, updatedBy: adminId },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  await CostCenter.findOneAndUpdate(
    { companyId, name: 'Administrativo' },
    { companyId, name: 'Administrativo', code: 'ADM', createdBy: adminId, updatedBy: adminId },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const methods = [
    ['Dinheiro', 'cash'],
    ['PIX', 'pix'],
    ['Cartao de credito', 'credit_card'],
    ['Cartao de debito', 'debit_card'],
    ['Boleto', 'bank_slip'],
    ['Transferencia bancaria', 'bank_transfer']
  ];

  for (const [name, type] of methods) {
    await PaymentMethod.findOneAndUpdate(
      { companyId, name },
      { companyId, name, type, createdBy: adminId, updatedBy: adminId },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
}

async function seed() {
  await connectDatabase();

  const company = await Company.findOneAndUpdate(
    { tradeName: 'NEXO Default Company' },
    {
      tradeName: 'NEXO Default Company',
      legalName: 'NEXO Default Company LTDA',
      email: 'admin@nexo.local',
      phone: '+5500000000000',
      status: 'active'
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const permissions = await ensurePermissions(company._id);
  const roles = await ensureRoles(company._id, permissions);
  const superAdminRole = roles.find((role) => role.name === 'super_admin');

  const adminPassword = process.env.NEXO_ADMIN_PASSWORD || crypto.randomBytes(18).toString('base64url');
  const adminEmail = process.env.NEXO_ADMIN_EMAIL || 'admin@nexo.local';
  const passwordHash = await bcrypt.hash(adminPassword, env.bcryptSaltRounds);
  const admin = await User.findOneAndUpdate(
    { email: adminEmail },
    {
      companyId: company._id,
      name: 'NEXO Admin',
      email: adminEmail,
      passwordHash,
      roleIds: [superAdminRole._id],
      isGlobalAdmin: true,
      status: 'active'
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await seedCommercial(company._id, admin._id);
  await seedFinance(company._id, admin._id);

  console.log('NEXO seed completed');
  console.log(`Default admin email: ${adminEmail}`);
  if (!process.env.NEXO_ADMIN_PASSWORD) {
    console.log(`Generated admin password: ${adminPassword}`);
  }
  await disconnectDatabase();
}

seed().catch(async (error) => {
  console.error(error);
  await disconnectDatabase();
  process.exit(1);
});
