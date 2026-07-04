const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { resolveEntity } = require('../middleware/entity');
const controller = require('../controllers/genericController');
const workflows = require('../controllers/workflowController');
const { objectId, payloadValidators } = require('../validators/commonValidators');

const router = express.Router();

router.use(requireAuth);

router.get('/dashboard/summary', authorize('dashboards', 'read'), workflows.dashboardSummary);

router.use('/:module', resolveEntity);

router.get('/:module/list', (req, res, next) => authorize(req.entity.module, 'list')(req, res, next), controller.list);
router.get('/:module/:id', objectId(), (req, res, next) => authorize(req.entity.module, 'read')(req, res, next), controller.read);
router.post('/:module', payloadValidators, (req, res, next) => authorize(req.entity.module, 'create')(req, res, next), controller.create);
router.put('/:module/:id', objectId(), payloadValidators, (req, res, next) => authorize(req.entity.module, 'update')(req, res, next), controller.update);
router.delete('/:module/:id', objectId(), (req, res, next) => authorize(req.entity.module, 'delete')(req, res, next), controller.softDelete);
router.post('/:module/:id/restore', objectId(), (req, res, next) => authorize(req.entity.module, 'restore')(req, res, next), controller.restore);
router.post('/:module/export', (req, res, next) => authorize(req.entity.module, 'export')(req, res, next), controller.exportData);
router.post('/:module/import', (req, res, next) => authorize(req.entity.module, 'import')(req, res, next), controller.importData);

router.post('/leads/:id/convert', objectId(), authorize('leads', 'approve'), workflows.convertLeadToClient);
router.post('/kanban_cards/:id/move', objectId(), authorize('kanban_cards', 'assign'), workflows.moveKanbanCard);
router.post('/proposals/:id/generate-contract', objectId(), authorize('proposals', 'approve'), workflows.generateContractFromProposal);
router.post('/contracts/:id/generate-receivable', objectId(), authorize('contracts', 'approve'), workflows.generateReceivableFromContract);

module.exports = router;
