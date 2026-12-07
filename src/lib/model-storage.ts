"use client";

import {
  type AnyModelId,
  type AnyModelSpec,
  getAnyModelSpec,
} from "./models";
import { isTauriEnvironment } from "./tauri-bridge";

export interface ModelDownloadProgressEvent {
  modelId: AnyModelId;
  downloadedBytes: number;
  totalBytes: number | null;
  percent: number;
}

const IDB_NAME = "passport-photo-studio-models";
const IDB_STORE = "onnx_models";

function openModelsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(req.error ?? new Error("Failed to open local model IndexedDB."));
  });
}

async function idbGetModel(fileName: string): Promise<ArrayBuffer | null> {
  if (typeof indexedDB === "undefined") return null;
  const db = await openModelsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const store = tx.objectStore(IDB_STORE);
    const req = store.get(fileName);
    req.onsuccess = () => {
      db.close();
      resolve((req.result as ArrayBuffer | undefined) ?? null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error("Failed to read cached model."));
    };
  });
}

async function idbPutModel(fileName: string, buffer: ArrayBuffer): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openModelsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    const store = tx.objectStore(IDB_STORE);
    const req = store.put(buffer, fileName);
    req.onsuccess = () => {
      db.close();
      resolve();
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error("Failed to save model locally."));
    };
  });
}

async function idbDeleteModel(fileName: string): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openModelsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    const store = tx.objectStore(IDB_STORE);
    const req = store.delete(fileName);
    req.onsuccess = () => {
      db.close();
      resolve();
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error("Failed to delete cached model."));
    };
  });
}

export async function getOptionalModelSizes(): Promise<Record<string, number>> {
  if (isTauriEnvironment()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const list = await invoke<{ fileName: string; sizeBytes: number }[]>(
      "check_optional_models"
    );
    const map: Record<string, number> = {};
    for (const item of list) {
      map[item.fileName] = item.sizeBytes;
    }
    return map;
  }

  if (typeof indexedDB === "undefined") return {};
  const db = await openModelsDb();
  return new Promise((resolve) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const store = tx.objectStore(IDB_STORE);
    const req = store.getAllKeys();
    req.onsuccess = async () => {
      const keys = (req.result as string[]) || [];
      const map: Record<string, number> = {};
      for (const k of keys) {
        const buf = await idbGetModel(k);
        if (buf) map[k] = buf.byteLength;
      }
      db.close();
      resolve(map);
    };
    req.onerror = () => {
      db.close();
      resolve({});
    };
  });
}

export async function loadModelBuffer(spec: AnyModelSpec): Promise<ArrayBuffer> {
  if (spec.bundled) {
    const response = await fetch(spec.publicPath, { cache: "force-cache" });
    if (!response.ok) {
      throw new Error(
        `Bundled default model "${spec.fileName}" failed to load (HTTP ${response.status}).`
      );
    }
    const buf = await response.arrayBuffer();
    if (buf.byteLength < spec.minExpectedBytes) {
      throw new Error(
        `Bundled model "${spec.fileName}" is truncated (${buf.byteLength} bytes).`
      );
    }
    return buf;
  }

  if (isTauriEnvironment()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const buf = await invoke<ArrayBuffer>("read_optional_model", {
      fileName: spec.fileName,
    });
    if (buf.byteLength < spec.minExpectedBytes) {
      throw new Error(
        `Downloaded model "${spec.fileName}" appears incomplete. Please re-download it.`
      );
    }
    return buf;
  }

  const cached = await idbGetModel(spec.fileName);
  if (!cached || cached.byteLength < spec.minExpectedBytes) {
    throw new Error(
      `Model "${spec.name}" is not downloaded yet. Click "Download Model" first.`
    );
  }
  return cached;
}

export async function downloadOptionalModelToLocal(
  modelId: AnyModelId,
  onProgress?: (p: ModelDownloadProgressEvent) => void
): Promise<number> {
  const spec = getAnyModelSpec(modelId);
  if (spec.bundled || !spec.downloadUrl) {
    return spec.minExpectedBytes;
  }

  if (isTauriEnvironment()) {
    const { invoke } = await import("@tauri-apps/api/core");
    const { listen } = await import("@tauri-apps/api/event");

    const unlisten = await listen<ModelDownloadProgressEvent>(
      "model-download-progress",
      (event) => {
        if (event.payload.modelId === modelId) {
          onProgress?.(event.payload);
        }
      }
    );

    try {
      const sizeBytes = await invoke<number>("download_optional_model", {
        modelId,
        url: spec.downloadUrl,
        fileName: spec.fileName,
      });
      onProgress?.({
        modelId,
        downloadedBytes: sizeBytes,
        totalBytes: sizeBytes,
        percent: 100,
      });
      return sizeBytes;
    } finally {
      unlisten();
    }
  }

  // Browser preview fallback: stream fetch into IndexedDB
  const res = await fetch(spec.downloadUrl);
  if (!res.ok) {
    throw new Error(`Download failed (HTTP ${res.status}).`);
  }
  const totalHeader = res.headers.get("content-length");
  const totalBytes = totalHeader ? Number(totalHeader) : null;

  if (!res.body) {
    const buf = await res.arrayBuffer();
    await idbPutModel(spec.fileName, buf);
    onProgress?.({
      modelId,
      downloadedBytes: buf.byteLength,
      totalBytes: buf.byteLength,
      percent: 100,
    });
    return buf.byteLength;
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let downloadedBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      downloadedBytes += value.byteLength;
      const percent = totalBytes
        ? Math.min(100, Math.round((downloadedBytes / totalBytes) * 100))
        : 0;
      onProgress?.({ modelId, downloadedBytes, totalBytes, percent });
    }
  }

  const combined = new Uint8Array(downloadedBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  await idbPutModel(spec.fileName, combined.buffer);
  return downloadedBytes;
}

export async function removeOptionalModelFromLocal(
  modelId: AnyModelId
): Promise<void> {
  const spec = getAnyModelSpec(modelId);
  if (spec.bundled) return;

  if (isTauriEnvironment()) {
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("delete_optional_model", { fileName: spec.fileName });
    return;
  }

  await idbDeleteModel(spec.fileName);
}
