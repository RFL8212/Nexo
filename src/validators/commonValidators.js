const { body, param } = require('express-validator');

const objectId = (field = 'id') => param(field).isMongoId().withMessage(`${field} must be a valid MongoDB ObjectId`);

const payloadValidators = [
  body('email').optional().isEmail().withMessage('email must be valid'),
  body('phone').optional().matches(/^\+?[0-9 ()-]{8,20}$/).withMessage('phone must be valid'),
  body('document').optional().matches(/^[0-9.\-/]{11,18}$/).withMessage('document must be a valid CPF/CNPJ'),
  body('amount').optional().isFloat({ min: 0 }).withMessage('amount must be positive'),
  body('total').optional().isFloat({ min: 0 }).withMessage('total must be positive'),
  body('price').optional().isFloat({ min: 0 }).withMessage('price must be positive'),
  body('dueDate').optional().isISO8601().withMessage('dueDate must be a valid date'),
  body('startsAt').optional().isISO8601().withMessage('startsAt must be a valid date'),
  body('endsAt').optional().isISO8601().withMessage('endsAt must be a valid date')
];

module.exports = {
  objectId,
  payloadValidators
};
