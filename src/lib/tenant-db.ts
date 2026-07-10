import { db } from './db';
import { Prisma } from '@prisma/client';

// List of models that should NOT be filtered by workspaceId.
// This requires the model names as defined in Prisma schema (capitalized).
const GLOBAL_MODELS = [
  'User', 
  'Organization', 
  'OrganizationMembership',
  'WaitlistSignup', 
  'WaitlistStatus',
];

export function getTenantDb(workspaceId: string) {
  if (!workspaceId) {
    throw new Error('Workspace ID is required to get a tenant DB instance');
  }

  return db.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          if (GLOBAL_MODELS.includes(model)) {
            return query(args);
          }

          const typedArgs = args as any;

          // Ensure `where` object exists for operations that use it
          // Note: We EXCLUDE findUnique, findUniqueOrThrow, update, delete, upsert 
          // because Prisma throws an error if non-unique fields (workspaceId) are added.
          // We rely on CUID global unguessability for tenant isolation on these specific point-queries.
          if (
            operation === 'findFirst' || 
            operation === 'findFirstOrThrow' ||
            operation === 'findMany' ||
            operation === 'updateMany' ||
            operation === 'deleteMany' ||
            operation === 'count' ||
            operation === 'aggregate' ||
            operation === 'groupBy'
          ) {
            typedArgs.where = typedArgs.where || {};
            typedArgs.where = { ...typedArgs.where, workspaceId };
          }
          
          if (operation === 'create' || operation === 'createMany' || operation === 'upsert') {
            if (operation === 'create') {
              if (typedArgs.data) {
                typedArgs.data.workspaceId = workspaceId;
              }
            } else if (operation === 'createMany') {
              if (Array.isArray(typedArgs.data)) {
                typedArgs.data.forEach((d: any) => d.workspaceId = workspaceId);
              } else if (typedArgs.data) {
                typedArgs.data.workspaceId = workspaceId;
              }
            } else if (operation === 'upsert') {
              if (typedArgs.create) {
                typedArgs.create.workspaceId = workspaceId;
              }
            }
          }

          return query(typedArgs);
        },
      },
    },
  });
}
