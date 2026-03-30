"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { Archive, ChevronDown, Download, EllipsisVertical, FileText, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type UploadQueueStatus = "pending" | "uploaded" | "failed" | "skipped";
type QueueFilter = "all" | UploadQueueStatus;

type WorkspaceFile = {
  id: string;
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  version: string;
  mimeType: string;
  dataUrl: string;
};

type ActiveWorkspaceFile = WorkspaceFile & {
  uploadedAt: string;
};

type ArchivedWorkspaceFile = WorkspaceFile & {
  archivedAt: string;
  archiveReason: string;
};

type UploadQueueItem = {
  id: string;
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  sourceFile: File;
  status: UploadQueueStatus;
  error?: string;
};

type UploadResult =
  | {
      queueItemId: string;
      uploadedFile: ActiveWorkspaceFile;
      error?: never;
    }
  | {
      queueItemId: string;
      uploadedFile?: never;
      error: string;
    };

type PersistedFilesState = {
  activeFiles: ActiveWorkspaceFile[];
  archivedFiles: ArchivedWorkspaceFile[];
};

const acceptedExtensions = [
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "csv",
  "txt",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "tif",
  "tiff",
  "bmp",
  "zip",
  "msg",
  "eml",
] as const;

const acceptedExtensionSet = new Set<string>(acceptedExtensions);
const acceptedFileTypesLabel = acceptedExtensions.join(", ");
const acceptedFileTypesAttribute = acceptedExtensions.map((extension) => `.${extension}`).join(",");
const filesStorageKey = "supplier-portal-files-v2";
const legacyFilesStorageKeys = ["supplier-portal-files-v1"] as const;

function createLocalId(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 1_000_000)}`;
}

function formatFileSize(sizeBytes: number) {
  if (sizeBytes < 1024) {
    return `${sizeBytes} B`;
  }

  if (sizeBytes < 1024 * 1024) {
    return `${(sizeBytes / 1024).toFixed(1)} KB`;
  }

  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatShortDate(date: Date) {
  return new Intl.DateTimeFormat("en-US").format(date);
}

function getFileExtension(fileName: string) {
  const segments = fileName.split(".");

  if (segments.length <= 1) {
    return "";
  }

  return segments[segments.length - 1]?.toLowerCase() ?? "";
}

function createQueueItem(file: File): UploadQueueItem {
  const fileExtension = getFileExtension(file.name);
  const isAccepted = acceptedExtensionSet.has(fileExtension);

  return {
    id: createLocalId("queue"),
    name: file.name,
    sizeBytes: file.size,
    sizeLabel: formatFileSize(file.size),
    sourceFile: file,
    status: isAccepted ? "pending" : "failed",
    error: isAccepted
      ? undefined
      : `File type ".${fileExtension || "unknown"}" is not allowed. Accepted: ${acceptedFileTypesLabel}`,
  };
}

function readFileAsDataUrl(file: File) {
  return new Promise<{ dataUrl: string; mimeType: string }>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error(`Failed to read ${file.name}`));
        return;
      }

      resolve({
        dataUrl: reader.result,
        mimeType: file.type || "application/octet-stream",
      });
    };

    reader.onerror = () => {
      reject(new Error(`Failed to read ${file.name}`));
    };

    reader.readAsDataURL(file);
  });
}

function loadPersistedFilesState(): PersistedFilesState {
  if (typeof window === "undefined") {
    return {
      activeFiles: [],
      archivedFiles: [],
    };
  }

  try {
    legacyFilesStorageKeys.forEach((storageKey) => {
      window.localStorage.removeItem(storageKey);
    });

    const rawState = window.localStorage.getItem(filesStorageKey);

    if (!rawState) {
      return {
        activeFiles: [],
        archivedFiles: [],
      };
    }

    const parsedState = JSON.parse(rawState) as Partial<PersistedFilesState>;

    return {
      activeFiles: Array.isArray(parsedState.activeFiles) ? parsedState.activeFiles : [],
      archivedFiles: Array.isArray(parsedState.archivedFiles) ? parsedState.archivedFiles : [],
    };
  } catch {
    return {
      activeFiles: [],
      archivedFiles: [],
    };
  }
}

function downloadBrowserFile(file: WorkspaceFile) {
  const anchor = document.createElement("a");

  anchor.href = file.dataUrl;
  anchor.download = file.name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

function ToolbarButton({
  active = false,
  className,
  ...props
}: ComponentProps<typeof Button> & { active?: boolean }) {
  return (
    <Button
      variant={active ? "default" : "outline"}
      className={cn(
        "h-11 rounded-md border-slate-900 px-4 text-base shadow-none",
        active ? "bg-slate-900 text-white hover:bg-slate-800" : "text-slate-800 hover:bg-slate-50",
        className
      )}
      {...props}
    />
  );
}

function FileUploadModal({
  open,
  queueFilter,
  queueItems,
  dragActive,
  onCancel,
  onDone,
  onDragActiveChange,
  onFileSelection,
  onSkipQueueItem,
  onUploadAll,
  onQueueFilterChange,
  uploading,
}: {
  open: boolean;
  queueFilter: QueueFilter;
  queueItems: UploadQueueItem[];
  dragActive: boolean;
  onCancel: () => void;
  onDone: () => void;
  onDragActiveChange: (value: boolean) => void;
  onFileSelection: (files: File[]) => void;
  onSkipQueueItem: (itemId: string) => void;
  onUploadAll: () => void;
  onQueueFilterChange: (filter: QueueFilter) => void;
  uploading: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queueCounts = useMemo(
    () =>
      queueItems.reduce<Record<UploadQueueStatus, number>>(
        (counts, item) => {
          counts[item.status] += 1;
          return counts;
        },
        { pending: 0, uploaded: 0, failed: 0, skipped: 0 }
      ),
    [queueItems]
  );
  const visibleQueueItems = useMemo(() => {
    if (queueFilter === "all") {
      return queueItems;
    }

    return queueItems.filter((item) => item.status === queueFilter);
  }, [queueFilter, queueItems]);
  const hasPendingUploads = queueCounts.pending > 0;
  const canFinish = !hasPendingUploads && !uploading;

  const handleBrowse = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFileSelection(Array.from(event.target.files ?? []));
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    onDragActiveChange(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    onDragActiveChange(false);
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    onDragActiveChange(false);
    onFileSelection(Array.from(event.dataTransfer.files ?? []));
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => (!nextOpen && !uploading ? onCancel() : undefined)}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/75 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(94vw,780px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.35rem] bg-white shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
          <div className="border-b border-slate-200 px-7 py-6">
            <Dialog.Title className="text-[2rem] font-semibold tracking-tight text-slate-900">
              Bulk Upload Files
            </Dialog.Title>
          </div>

          <div className="space-y-6 px-7 py-6">
            <button
              type="button"
              disabled={uploading}
              onClick={handleBrowse}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                "flex min-h-[20rem] w-full flex-col items-center justify-center rounded-[1.35rem] border border-dashed px-6 text-center transition-colors",
                dragActive
                  ? "border-slate-500 bg-slate-50"
                  : "border-slate-300 bg-white hover:bg-slate-50",
                uploading && "cursor-not-allowed opacity-70"
              )}
            >
              <div className="relative flex h-20 w-24 items-center justify-center">
                <div className="absolute left-1 top-4 rotate-[-15deg] rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                  <FileText className="h-8 w-8 text-slate-700" />
                </div>
                <div className="absolute right-1 top-4 rotate-[15deg] rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                  <FileText className="h-8 w-8 text-slate-700" />
                </div>
                <div className="relative rounded-2xl border border-slate-200 bg-white p-3 shadow-md">
                  <FileText className="h-8 w-8 text-slate-900" />
                </div>
              </div>

              <h3 className="mt-5 text-[2rem] font-semibold text-slate-900">Upload files</h3>
              <p className="mt-2 text-xl text-slate-500">Drag & drop or click to browse.</p>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={acceptedFileTypesAttribute}
              className="hidden"
              onChange={handleFileInputChange}
            />

            {queueItems.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-base text-slate-600">Show:</span>
                    <div className="relative">
                      <select
                        value={queueFilter}
                        onChange={(event) => onQueueFilterChange(event.target.value as QueueFilter)}
                        className="h-12 appearance-none rounded-xl border border-slate-300 bg-white px-4 pr-11 text-base text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                      >
                        <option value="all">All ({queueItems.length})</option>
                        <option value="pending">Pending ({queueCounts.pending})</option>
                        <option value="uploaded">Uploaded ({queueCounts.uploaded})</option>
                        <option value="failed">Failed ({queueCounts.failed})</option>
                        <option value="skipped">Skipped ({queueCounts.skipped})</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    </div>
                  </div>

                  <p className="text-sm text-slate-500">
                    {queueCounts.uploaded} uploaded · {queueCounts.pending} pending ·{" "}
                    {queueCounts.failed} failed · {queueCounts.skipped} skipped
                  </p>
                </div>

                <div className="overflow-hidden rounded-[1rem] border border-slate-200">
                  <div className="grid grid-cols-[minmax(0,2.4fr)_120px_minmax(0,1.7fr)_110px] bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-600">
                    <span>Filename</span>
                    <span>Size</span>
                    <span>Status</span>
                    <span className="text-right">Action</span>
                  </div>
                  <div className="divide-y divide-slate-200 bg-white">
                    {visibleQueueItems.length === 0 ? (
                      <div className="px-5 py-8 text-center text-base text-slate-500">
                        No files in this view.
                      </div>
                    ) : (
                      visibleQueueItems.map((item) => (
                        <div
                          key={item.id}
                          className="grid grid-cols-[minmax(0,2.4fr)_120px_minmax(0,1.7fr)_110px] items-start gap-4 px-5 py-4 text-base"
                        >
                          <p className="break-words text-slate-800">{item.name}</p>
                          <span className="pt-0.5 text-slate-500">{item.sizeLabel}</span>
                          <div className="space-y-1.5">
                            <span
                              className={cn(
                                "inline-flex items-center gap-2 font-medium",
                                item.status === "failed" && "text-red-600",
                                item.status === "pending" && "text-slate-700",
                                item.status === "uploaded" && "text-emerald-700",
                                item.status === "skipped" && "text-slate-400"
                              )}
                            >
                              <span
                                className={cn(
                                  "h-2.5 w-2.5 rounded-full",
                                  item.status === "failed" && "bg-red-500",
                                  item.status === "pending" && "bg-amber-500",
                                  item.status === "uploaded" && "bg-emerald-500",
                                  item.status === "skipped" && "bg-slate-300"
                                )}
                              />
                              {item.status === "uploaded"
                                ? "Uploaded"
                                : item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                            </span>
                            {item.error && (
                              <p className="text-sm leading-6 text-slate-500">{item.error}</p>
                            )}
                          </div>
                          <div className="flex justify-end">
                            {(item.status === "pending" || item.status === "failed") && (
                              <Button
                                type="button"
                                variant="outline"
                                className="h-11 rounded-md border-slate-900 px-4 text-base text-slate-800 shadow-none hover:bg-slate-50"
                                onClick={() => onSkipQueueItem(item.id)}
                                disabled={uploading}
                              >
                                Skip
                              </Button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 px-7 pb-7 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-md border-slate-900 px-4 text-base text-slate-800 shadow-none hover:bg-slate-50"
              onClick={onCancel}
              disabled={uploading}
            >
              Cancel
            </Button>

            {queueItems.length > 0 && (
              <div className="flex items-center gap-3 self-end">
                <Button
                  type="button"
                  className="h-11 rounded-md bg-slate-900 px-4 text-base text-white hover:bg-slate-800"
                  onClick={onUploadAll}
                  disabled={!hasPendingUploads || uploading}
                >
                  {uploading ? "Uploading..." : "Upload All"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="h-11 rounded-md bg-slate-100 px-4 text-base text-slate-500 hover:bg-slate-100"
                  onClick={onDone}
                  disabled={!canFinish}
                >
                  Done
                </Button>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ArchiveFileModal({
  file,
  onCancel,
  onConfirm,
}: {
  file: ActiveWorkspaceFile | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog.Root
      open={Boolean(file)}
      onOpenChange={(nextOpen) => (!nextOpen ? onCancel() : undefined)}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/75 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(94vw,800px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.35rem] bg-white shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
          <div className="border-b border-slate-200 px-7 py-6">
            <Dialog.Title className="text-[2rem] font-semibold tracking-tight text-slate-900">
              Move to Archive?
            </Dialog.Title>
          </div>

          {file && (
            <div className="space-y-7 px-7 py-8">
              <Dialog.Description className="text-[1.05rem] leading-8 text-slate-700">
                <span className="font-semibold text-slate-900">{file.name}</span> will be moved to
                the archive. You can still access it from the archive view.
              </Dialog.Description>

              <div className="inline-flex items-center gap-2 text-base font-medium text-slate-500">
                <Archive className="h-4 w-4" />
                <span>Data Retention Policy</span>
              </div>

              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  className="h-12 rounded-md bg-slate-900 px-6 text-base text-white hover:bg-slate-800"
                  onClick={onCancel}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="h-12 rounded-md bg-slate-900 px-6 text-base text-white hover:bg-slate-800"
                  onClick={onConfirm}
                >
                  Archive File
                </Button>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function FilesPanel() {
  const [activeFiles, setActiveFiles] = useState<ActiveWorkspaceFile[]>([]);
  const [archivedFiles, setArchivedFiles] = useState<ArchivedWorkspaceFile[]>([]);
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [archiveView, setArchiveView] = useState(false);
  const [archiveCandidate, setArchiveCandidate] = useState<ActiveWorkspaceFile | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [queueFilter, setQueueFilter] = useState<QueueFilter>("all");
  const [uploading, setUploading] = useState(false);
  const [storageHydrated, setStorageHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    const persistedState = loadPersistedFilesState();

    setActiveFiles(persistedState.activeFiles);
    setArchivedFiles(persistedState.archivedFiles);
    setStorageHydrated(true);
  }, []);

  useEffect(() => {
    if (!storageHydrated || typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(
        filesStorageKey,
        JSON.stringify({
          activeFiles,
          archivedFiles,
        } satisfies PersistedFilesState)
      );
      setStorageError(null);
    } catch {
      setStorageError("Files could not be saved locally. Try fewer or smaller files.");
    }
  }, [activeFiles, archivedFiles, storageHydrated]);

  const sortedActiveFiles = useMemo(
    () => [...activeFiles].sort((left, right) => left.name.localeCompare(right.name)),
    [activeFiles]
  );
  const sortedArchivedFiles = useMemo(
    () => [...archivedFiles].sort((left, right) => left.name.localeCompare(right.name)),
    [archivedFiles]
  );

  const resetUploadDialogState = () => {
    if (uploading) {
      return;
    }

    setUploadDialogOpen(false);
    setUploadQueue([]);
    setQueueFilter("all");
    setDragActive(false);
  };

  const handleFileSelection = (files: File[]) => {
    if (files.length === 0) {
      return;
    }

    setUploadQueue((currentItems) => [...currentItems, ...files.map(createQueueItem)]);
  };

  const handleSkipQueueItem = (itemId: string) => {
    setUploadQueue((currentItems) =>
      currentItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              status: "skipped",
              error: undefined,
            }
          : item
      )
    );
  };

  const handleUploadAll = async () => {
    const queuedFiles = uploadQueue.filter((item) => item.status === "pending");

    if (queuedFiles.length === 0 || uploading) {
      return;
    }

    setUploading(true);

    try {
      const uploadResults: UploadResult[] = await Promise.all(
        queuedFiles.map(async (item) => {
          try {
            const fileData = await readFileAsDataUrl(item.sourceFile);

            return {
              queueItemId: item.id,
              uploadedFile: {
                id: createLocalId("file"),
                name: item.name,
                sizeBytes: item.sizeBytes,
                sizeLabel: item.sizeLabel,
                version: "v1",
                mimeType: fileData.mimeType,
                dataUrl: fileData.dataUrl,
                uploadedAt: formatShortDate(new Date()),
              } satisfies ActiveWorkspaceFile,
            };
          } catch {
            return {
              queueItemId: item.id,
              error: `Failed to upload ${item.name}.`,
            };
          }
        })
      );

      const successfulUploads: ActiveWorkspaceFile[] = [];
      const failedUploadIds = new Map<string, string>();

      uploadResults.forEach((result) => {
        if (result.uploadedFile) {
          successfulUploads.push(result.uploadedFile);
          return;
        }

        if (result.error) {
          failedUploadIds.set(result.queueItemId, result.error);
        }
      });

      if (successfulUploads.length > 0) {
        setActiveFiles((currentFiles) => [...successfulUploads, ...currentFiles]);
        setArchiveView(false);
      }

      setUploadQueue((currentItems) =>
        currentItems.map((item) => {
          if (failedUploadIds.has(item.id)) {
            return {
              ...item,
              status: "failed",
              error: failedUploadIds.get(item.id),
            };
          }

          if (queuedFiles.some((queuedItem) => queuedItem.id === item.id)) {
            return {
              ...item,
              status: "uploaded",
              error: undefined,
            };
          }

          return item;
        })
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadAll = () => {
    sortedActiveFiles.forEach((file, index) => {
      window.setTimeout(() => {
        downloadBrowserFile(file);
      }, index * 150);
    });
  };

  const handleArchiveFile = () => {
    if (!archiveCandidate) {
      return;
    }

    setActiveFiles((currentFiles) =>
      currentFiles.filter((file) => file.id !== archiveCandidate.id)
    );
    setArchivedFiles((currentFiles) => [
      {
        id: archiveCandidate.id,
        name: archiveCandidate.name,
        sizeBytes: archiveCandidate.sizeBytes,
        sizeLabel: archiveCandidate.sizeLabel,
        version: archiveCandidate.version,
        mimeType: archiveCandidate.mimeType,
        dataUrl: archiveCandidate.dataUrl,
        archivedAt: formatShortDate(new Date()),
        archiveReason: "Deleted",
      },
      ...currentFiles,
    ]);
    setArchiveCandidate(null);
  };

  const showEmptyState = storageHydrated && !archiveView && sortedActiveFiles.length === 0;
  const showArchiveEmptyState = storageHydrated && archiveView && sortedArchivedFiles.length === 0;

  return (
    <>
      <section className="space-y-6">
        {storageError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {storageError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          {!archiveView && sortedActiveFiles.length > 0 && (
            <ToolbarButton type="button" onClick={handleDownloadAll}>
              <Download className="h-4 w-4" />
              Download All ({sortedActiveFiles.length})
            </ToolbarButton>
          )}

          <ToolbarButton type="button" onClick={() => setUploadDialogOpen(true)}>
            <Upload className="h-4 w-4" />
            Bulk Upload
          </ToolbarButton>

          <ToolbarButton
            type="button"
            active={archiveView}
            onClick={() => setArchiveView((currentValue) => !currentValue)}
          >
            <Archive className="h-4 w-4" />
            {archiveView ? "Viewing Archive" : "See Archive"}
          </ToolbarButton>
        </div>

        {showEmptyState && (
          <section className="flex min-h-[28rem] items-center justify-center">
            <p className="text-xl text-slate-500">No files uploaded yet.</p>
          </section>
        )}

        {showArchiveEmptyState && (
          <section className="flex min-h-[28rem] items-center justify-center">
            <p className="text-xl text-slate-500">No archived files yet.</p>
          </section>
        )}

        {storageHydrated && !showEmptyState && !archiveView && sortedActiveFiles.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="bg-slate-100/80 text-left text-sm text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Filename ↑</th>
                  <th className="w-[140px] px-4 py-3 font-semibold">Size</th>
                  <th className="w-[160px] px-4 py-3 font-semibold">Uploaded</th>
                  <th className="w-[72px] px-4 py-3 font-semibold" />
                </tr>
              </thead>
              <tbody>
                {sortedActiveFiles.map((file) => (
                  <tr key={file.id} className="border-b border-slate-200 last:border-b-0">
                    <td className="px-4 py-5 text-[1.05rem] text-slate-800">{file.name}</td>
                    <td className="px-4 py-5 text-[1.05rem] text-slate-600">{file.sizeLabel}</td>
                    <td className="px-4 py-5 text-[1.05rem] text-slate-600">{file.uploadedAt}</td>
                    <td className="px-4 py-5 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={`File actions for ${file.name}`}
                            className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                          >
                            <EllipsisVertical className="h-4 w-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem onSelect={() => downloadBrowserFile(file)}>
                            <Download className="h-4 w-4" />
                            Download
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => setArchiveCandidate(file)}>
                            <Archive className="h-4 w-4" />
                            Move to Archive
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {storageHydrated && archiveView && sortedArchivedFiles.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead className="bg-slate-100/80 text-left text-sm text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Filename ↑</th>
                  <th className="w-[140px] px-4 py-3 font-semibold">Version</th>
                  <th className="w-[160px] px-4 py-3 font-semibold">Reason</th>
                  <th className="w-[120px] px-4 py-3 font-semibold">Size</th>
                  <th className="w-[160px] px-4 py-3 font-semibold">Archived</th>
                  <th className="w-[72px] px-4 py-3 font-semibold" />
                </tr>
              </thead>
              <tbody>
                {sortedArchivedFiles.map((file) => (
                  <tr key={file.id} className="border-b border-slate-200 last:border-b-0">
                    <td className="px-4 py-5 text-[1.05rem] text-slate-800">{file.name}</td>
                    <td className="px-4 py-5">
                      <div className="relative w-[88px]">
                        <select
                          defaultValue={file.version}
                          className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-9 text-base text-slate-700 outline-none"
                        >
                          <option value={file.version}>{file.version}</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      </div>
                    </td>
                    <td className="px-4 py-5">
                      <span className="inline-flex rounded-md border border-slate-300 px-4 py-2 text-base text-slate-600">
                        {file.archiveReason}
                      </span>
                    </td>
                    <td className="px-4 py-5 text-[1.05rem] text-slate-600">{file.sizeLabel}</td>
                    <td className="px-4 py-5 text-[1.05rem] text-slate-600">{file.archivedAt}</td>
                    <td className="px-4 py-5 text-right">
                      <button
                        type="button"
                        aria-label={`Download ${file.name}`}
                        className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                        onClick={() => downloadBrowserFile(file)}
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <FileUploadModal
        open={uploadDialogOpen}
        queueFilter={queueFilter}
        queueItems={uploadQueue}
        dragActive={dragActive}
        onCancel={resetUploadDialogState}
        onDone={resetUploadDialogState}
        onDragActiveChange={setDragActive}
        onFileSelection={handleFileSelection}
        onSkipQueueItem={handleSkipQueueItem}
        onUploadAll={handleUploadAll}
        onQueueFilterChange={setQueueFilter}
        uploading={uploading}
      />

      <ArchiveFileModal
        file={archiveCandidate}
        onCancel={() => setArchiveCandidate(null)}
        onConfirm={handleArchiveFile}
      />
    </>
  );
}
