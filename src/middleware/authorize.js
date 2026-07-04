function hasPermission(user, moduleName, action) {
  if (user?.isGlobalAdmin) return true;
  return user?.permissions?.some((permission) => {
    const moduleMatches = permission.module === '*' || permission.module === moduleName;
    const actionMatches = permission.action === '*' || permission.action === action;
    return moduleMatches && actionMatches;
  });
}

function authorize(moduleName, action) {
  return function authorizationMiddleware(req, res, next) {
    if (!hasPermission(req.user, moduleName, action)) {
      return res.status(403).json({ message: 'Forbidden', module: moduleName, action });
    }
    return next();
  };
}

module.exports = {
  authorize,
  hasPermission
};
