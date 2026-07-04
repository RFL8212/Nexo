const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const { ACTIONS } = require('../src/constants/actions');
const {
  Company,
  User,
  Role,
  Permission,
  Pipeline,
  PipelineStage,
  ProposalItem,
  WhatsappAccount,
  WhatsappContact,
  AuditLog,
  entityDefinitions
} = require('../src/models');

async function createAdminContext() {
  const company = await Company.create({
    tradeName: 'NEXO Test',
    legalName: 'NEXO Test LTDA',
    email: 'admin@nexo.test'
  });

  const permissions = await Permission.insertMany(
    entityDefinitions.flatMap((definition) =>
      ACTIONS.map((action) => ({
        companyId: company._id,
        module: definition.module,
        action,
        scope: 'company'
      }))
    )
  );

  const role = await Role.create({
    companyId: company._id,
    name: 'admin',
    scope: 'company',
    permissionIds: permissions.map((permission) => permission._id)
  });

  const user = await User.create({
    companyId: company._id,
    name: 'Admin',
    email: 'admin@nexo.test',
    passwordHash: await bcrypt.hash('Nexo@123456', 4),
    roleIds: [role._id],
    isGlobalAdmin: true
  });

  const login = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'admin@nexo.test', password: 'Nexo@123456' });

  return {
    company,
    user,
    token: login.body.token,
    auth: { Authorization: `Bearer ${login.body.token}` }
  };
}

describe('NEXO database API', () => {
  test('creates a user and logs in', async () => {
    const { auth, company } = await createAdminContext();

    const response = await request(app)
      .post('/api/v1/users')
      .set(auth)
      .send({
        companyId: company._id,
        name: 'Sales User',
        email: 'sales@nexo.test',
        passwordHash: 'already-hashed'
      });

    expect(response.status).toBe(201);
    expect(response.body.email).toBe('sales@nexo.test');
  });

  test('blocks requests without permission token', async () => {
    const response = await request(app).get('/api/v1/clients/list');
    expect(response.status).toBe(401);
  });

  test('creates client and lead, then converts lead into client', async () => {
    const { auth } = await createAdminContext();

    const client = await request(app)
      .post('/api/v1/clients')
      .set(auth)
      .send({ name: 'Client One', email: 'client@nexo.test', phone: '+5511999999999' });

    const lead = await request(app)
      .post('/api/v1/leads')
      .set(auth)
      .send({ name: 'Lead One', email: 'lead@nexo.test', phone: '+5511888888888', source: 'website' });

    const conversion = await request(app)
      .post(`/api/v1/leads/${lead.body._id}/convert`)
      .set(auth)
      .send({});

    expect(client.status).toBe(201);
    expect(lead.status).toBe(201);
    expect(conversion.status).toBe(201);
    expect(conversion.body.lead.status).toBe('converted');
    expect(conversion.body.client.leadId).toBe(lead.body._id);
  });

  test('creates opportunity and moves it in Kanban', async () => {
    const { auth, company, user } = await createAdminContext();

    const pipeline = await Pipeline.create({ companyId: company._id, name: 'Sales', createdBy: user._id });
    const stageA = await PipelineStage.create({ companyId: company._id, pipelineId: pipeline._id, name: 'New', order: 1 });
    const stageB = await PipelineStage.create({ companyId: company._id, pipelineId: pipeline._id, name: 'Proposal', order: 2 });

    const client = await request(app).post('/api/v1/clients').set(auth).send({ name: 'Kanban Client' });
    const opportunity = await request(app)
      .post('/api/v1/opportunities')
      .set(auth)
      .send({ clientId: client.body._id, pipelineId: pipeline._id, stageId: stageA._id, title: 'Deal', amount: 1500 });

    const card = await request(app)
      .post('/api/v1/kanban_cards')
      .set(auth)
      .send({ opportunityId: opportunity.body._id, stageId: stageA._id, title: 'Deal card' });

    const moved = await request(app)
      .post(`/api/v1/kanban_cards/${card.body._id}/move`)
      .set(auth)
      .send({ stageId: stageB._id, position: 1 });

    expect(opportunity.status).toBe(201);
    expect(moved.status).toBe(200);
    expect(moved.body.stageId).toBe(String(stageB._id));
  });

  test('generates proposal, contract, receivable and audit log', async () => {
    const { auth, company } = await createAdminContext();
    const client = await request(app).post('/api/v1/clients').set(auth).send({ name: 'Contract Client' });

    const proposal = await request(app)
      .post('/api/v1/proposals')
      .set(auth)
      .send({ clientId: client.body._id, number: 'PR-001', total: 2500 });

    await ProposalItem.create({
      companyId: company._id,
      proposalId: proposal.body._id,
      description: 'Implementation',
      quantity: 1,
      unitPrice: 2500,
      total: 2500
    });

    const contract = await request(app)
      .post(`/api/v1/proposals/${proposal.body._id}/generate-contract`)
      .set(auth)
      .send({ number: 'CT-001' });

    const receivable = await request(app)
      .post(`/api/v1/contracts/${contract.body.contract._id}/generate-receivable`)
      .set(auth)
      .send({ dueDate: new Date().toISOString() });

    const audits = await AuditLog.find({ companyId: company._id });

    expect(proposal.status).toBe(201);
    expect(contract.status).toBe(201);
    expect(contract.body.contract.proposalId).toBe(proposal.body._id);
    expect(receivable.status).toBe(201);
    expect(receivable.body.contractId).toBe(contract.body.contract._id);
    expect(audits.length).toBeGreaterThan(0);
  });

  test('records WhatsApp conversation', async () => {
    const { auth, company } = await createAdminContext();
    const client = await request(app).post('/api/v1/clients').set(auth).send({ name: 'WhatsApp Client' });
    const account = await WhatsappAccount.create({ companyId: company._id, name: 'Main', phone: '+5511777777777' });
    const contact = await WhatsappContact.create({
      companyId: company._id,
      accountId: account._id,
      clientId: client.body._id,
      name: 'WhatsApp Client',
      phone: '+5511666666666'
    });

    const conversation = await request(app)
      .post('/api/v1/whatsapp_conversations')
      .set(auth)
      .send({ accountId: account._id, contactId: contact._id, clientId: client.body._id, status: 'open' });

    const message = await request(app)
      .post('/api/v1/whatsapp_messages')
      .set(auth)
      .send({ conversationId: conversation.body._id, direction: 'inbound', content: 'Hello' });

    expect(conversation.status).toBe(201);
    expect(message.status).toBe(201);
    expect(message.body.conversationId).toBe(conversation.body._id);
  });
});
