import { z } from 'zod';

export const confirmImportSchema = z.object({
  targetType: z.enum(['teachers', 'students']),
  rows: z.array(z.record(z.any())).min(1, 'At least one row must be supplied for import'),
  duplicateAction: z.enum(['skip', 'update', 'cancel']).default('skip'),
  defaultMeta: z
    .object({
      departmentId: z.string().optional(),
      courseId: z.string().optional(),
      semesterId: z.string().optional(),
      sectionId: z.string().optional(),
    })
    .optional(),
});
