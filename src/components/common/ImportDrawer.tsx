import React, { useState, useRef } from 'react';
import {
  Upload,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle,
  Loader2,
  X,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useToast } from '../../context/ToastContext';

interface ImportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'teachers' | 'students';
  title: string;
  onSuccess: () => void;
  defaultMeta?: {
    departmentId?: string;
    courseId?: string;
    semesterId?: string;
    sectionId?: string;
  };
}

interface PreviewRow {
  rowNumber: number;
  data: Record<string, any>;
  errors: string[];
  isDuplicateInFile: boolean;
  isDuplicateInDatabase: boolean;
}

interface PreviewData {
  targetType: 'teachers' | 'students';
  totalRows: number;
  validRows: number;
  invalidRows: number;
  duplicateRows: number;
  sampleRows: PreviewRow[];
  headers: string[];
  detectedMappings: Record<string, string>;
}

export const ImportDrawer: React.FC<ImportDrawerProps> = ({
  isOpen,
  onClose,
  targetType,
  title,
  onSuccess,
  defaultMeta,
}) => {
  const [step, setStep] = useState<'upload' | 'preview' | 'result'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [duplicateAction, setDuplicateAction] = useState<'skip' | 'update' | 'cancel'>('skip');
  const [importResult, setImportResult] = useState<{
    importedCount: number;
    updatedCount: number;
    skippedCount: number;
    failedCount: number;
    failedRows: any[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  if (!isOpen) return null;

  const resetState = () => {
    setStep('upload');
    setFile(null);
    setPreviewData(null);
    setDuplicateAction('skip');
    setImportResult(null);
    setIsLoading(false);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const downloadTemplate = async (format: 'csv' | 'xlsx') => {
    try {
      const res = await apiClient.get(`/import/template?type=${targetType}&format=${format}`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], {
        type:
          format === 'csv'
            ? 'text/csv;charset=utf-8;'
            : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${targetType}_template.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      showToast('error', 'Download Failed', 'Could not generate template.');
    }
  };

  const handleFileChange = async (selectedFile: File) => {
    setFile(selectedFile);
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('targetType', targetType);

      const res = await apiClient.post('/import/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setPreviewData(res.data.data);
      setStep('preview');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to parse spreadsheet file.';
      showToast('error', 'Upload Error', msg);
      setFile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!previewData || !previewData.sampleRows) return;
    setIsLoading(true);

    try {
      const rows = previewData.sampleRows.map((r) => r.data);
      const res = await apiClient.post('/import/confirm', {
        targetType,
        rows,
        duplicateAction,
        defaultMeta,
      });

      setImportResult(res.data.data);
      setStep('result');
      showToast('success', 'Import Finished', `Processed ${rows.length} rows.`);
      onSuccess();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Import execution failed.';
      showToast('error', 'Import Failed', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadErrorReport = async () => {
    if (!importResult || !importResult.failedRows) return;
    try {
      const res = await apiClient.post(
        '/import/error-report',
        { failedRows: importResult.failedRows },
        { responseType: 'blob' }
      );
      const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${targetType}_import_errors.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      showToast('error', 'Error', 'Failed to generate error report.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs flex justify-end animate-fade-in">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">
              Bulk import via CSV or Excel (.xlsx) with auto-column mapping
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {step === 'upload' && (
            <div className="space-y-6">
              {/* Template Download Section */}
              <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-indigo-600 rounded-lg text-white">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-slate-900">
                      Need a sample spreadsheet format?
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Download pre-configured templates with correct columns and dummy data.
                    </p>
                    <div className="flex items-center gap-2.5 mt-3">
                      <button
                        type="button"
                        onClick={() => downloadTemplate('csv')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-white border border-indigo-200 rounded-lg hover:bg-indigo-50 shadow-2xs transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download CSV Template
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadTemplate('xlsx')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-white border border-emerald-200 rounded-lg hover:bg-emerald-50 shadow-2xs transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download Excel (.xlsx) Template
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Drag & Drop Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl p-8 text-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-indigo-50/20"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileChange(f);
                  }}
                />
                <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
                </div>
                <h4 className="text-sm font-semibold text-slate-800">
                  {isLoading ? 'Reading spreadsheet…' : 'Click or drag spreadsheet file here'}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Supports CSV, XLSX or XLS files up to 5 MB
                </p>
              </div>
            </div>
          )}

          {step === 'preview' && previewData && (
            <div className="space-y-6">
              {/* Summary Stats */}
              <div className="grid grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
                  <span className="text-[11px] font-medium text-slate-500 uppercase block">Total</span>
                  <span className="text-lg font-bold text-slate-900">{previewData.totalRows}</span>
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                  <span className="text-[11px] font-medium text-emerald-600 uppercase block">Valid</span>
                  <span className="text-lg font-bold text-emerald-700">{previewData.validRows}</span>
                </div>
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-center">
                  <span className="text-[11px] font-medium text-amber-600 uppercase block">Duplicates</span>
                  <span className="text-lg font-bold text-amber-700">{previewData.duplicateRows}</span>
                </div>
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-center">
                  <span className="text-[11px] font-medium text-red-600 uppercase block">Errors</span>
                  <span className="text-lg font-bold text-red-700">{previewData.invalidRows}</span>
                </div>
              </div>

              {/* Duplicate Handling Policy */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Duplicate Conflict Resolution Policy:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setDuplicateAction('skip')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-all ${
                      duplicateAction === 'skip'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Skip Duplicates
                  </button>
                  <button
                    type="button"
                    onClick={() => setDuplicateAction('update')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-all ${
                      duplicateAction === 'update'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Update Existing
                  </button>
                  <button
                    type="button"
                    onClick={() => setDuplicateAction('cancel')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-all ${
                      duplicateAction === 'cancel'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Abort if Duplicate
                  </button>
                </div>
              </div>

              {/* Row Preview Table */}
              <div>
                <h4 className="text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wider">
                  Row Preview & Validation (Showing first 10 rows)
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-x-auto max-h-64">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold sticky top-0">
                      <tr>
                        <th className="px-3 py-2">#</th>
                        <th className="px-3 py-2">Identifier</th>
                        <th className="px-3 py-2">Name</th>
                        <th className="px-3 py-2">Email</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {previewData.sampleRows.slice(0, 10).map((r) => {
                        const hasErrors = r.errors.length > 0;
                        const isDup = r.isDuplicateInFile || r.isDuplicateInDatabase;
                        return (
                          <tr key={r.rowNumber} className={hasErrors ? 'bg-red-50/40' : isDup ? 'bg-amber-50/40' : ''}>
                            <td className="px-3 py-2 text-slate-500 font-mono">{r.rowNumber}</td>
                            <td className="px-3 py-2 font-mono font-medium">
                              {r.data.employeeId || r.data.studentNumber || '-'}
                            </td>
                            <td className="px-3 py-2 text-slate-800">{r.data.name || '-'}</td>
                            <td className="px-3 py-2 text-slate-600">{r.data.email || '-'}</td>
                            <td className="px-3 py-2">
                              {hasErrors ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                                  <AlertCircle className="w-3 h-3" />
                                  {r.errors[0]}
                                </span>
                              ) : isDup ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                                  Duplicate
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                                  <CheckCircle className="w-3 h-3" /> Valid
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {step === 'result' && importResult && (
            <div className="space-y-6 text-center py-6">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-900">Import Complete</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Database transaction committed successfully
                </p>
              </div>

              <div className="grid grid-cols-4 gap-3 text-center">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase block">Imported</span>
                  <span className="text-lg font-bold text-emerald-800">{importResult.importedCount}</span>
                </div>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
                  <span className="text-[10px] font-bold text-blue-600 uppercase block">Updated</span>
                  <span className="text-lg font-bold text-blue-800">{importResult.updatedCount}</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-[10px] font-bold text-slate-600 uppercase block">Skipped</span>
                  <span className="text-lg font-bold text-slate-800">{importResult.skippedCount}</span>
                </div>
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                  <span className="text-[10px] font-bold text-red-600 uppercase block">Failed</span>
                  <span className="text-lg font-bold text-red-800">{importResult.failedCount}</span>
                </div>
              </div>

              {importResult.failedCount > 0 && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={downloadErrorReport}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl hover:bg-red-100 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download Failed Rows Report (.csv)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50/50">
          {step === 'upload' && (
            <div className="flex justify-end w-full">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          {step === 'preview' && (
            <>
              <button
                type="button"
                onClick={resetState}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Upload Different File
              </button>
              <button
                type="button"
                disabled={isLoading || (previewData?.validRows === 0 && previewData?.duplicateRows === 0)}
                onClick={handleConfirmImport}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-2xs transition-colors disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                Confirm & Import Records
              </button>
            </>
          )}

          {step === 'result' && (
            <div className="flex justify-end w-full">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-2xs transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
