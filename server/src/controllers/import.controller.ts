import { Response, NextFunction } from 'express';
import { importService } from '../services/import.service';
import { AuthenticatedRequest } from '../types';

export class ImportController {
  public async uploadAndPreview(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.file || !req.file.buffer) {
        return res.status(400).json({ success: false, message: 'Please provide a valid CSV or XLSX file.' });
      }

      const targetType = (req.body.targetType || req.query.targetType || 'teachers') as 'teachers' | 'students';
      let userMappings: Record<string, string> | undefined = undefined;
      if (req.body.mappings) {
        try {
          userMappings = typeof req.body.mappings === 'string'
            ? JSON.parse(req.body.mappings)
            : req.body.mappings;
        } catch {
          userMappings = undefined;
        }
      }

      const { headers, rows } = importService.parseBuffer(req.file.buffer);
      const preview = await importService.previewImport(
        req.instituteId!,
        targetType,
        headers,
        rows,
        userMappings
      );

      res.json({
        success: true,
        data: preview,
      });
    } catch (err) {
      next(err);
    }
  }

  public async confirmImport(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { targetType, rows, duplicateAction, defaultMeta } = req.body;
      const result = await importService.executeImport(req.instituteId!, {
        targetType,
        rows,
        duplicateAction: duplicateAction || 'skip',
        defaultMeta,
        performedByUserId: req.user?.userId,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  public async downloadTemplate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const targetType = (req.query.type === 'students' ? 'students' : 'teachers') as 'teachers' | 'students';
      const format = (req.query.format === 'csv' ? 'csv' : 'xlsx') as 'csv' | 'xlsx';

      const fileBuffer = importService.generateTemplate(targetType, format);

      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${targetType}_import_template.csv"`);
      } else {
        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader('Content-Disposition', `attachment; filename="${targetType}_import_template.xlsx"`);
      }

      res.send(fileBuffer);
    } catch (err) {
      next(err);
    }
  }

  public async downloadErrorReport(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { failedRows } = req.body;
      if (!failedRows || !Array.isArray(failedRows) || failedRows.length === 0) {
        return res.status(400).json({ success: false, message: 'No failed rows provided.' });
      }

      const csvContent = importService.generateErrorReport(failedRows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="import_error_report.csv"');
      res.send(csvContent);
    } catch (err) {
      next(err);
    }
  }
}

export const importController = new ImportController();
