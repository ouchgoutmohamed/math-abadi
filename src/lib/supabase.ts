const supabaseEnv = {
  url: import.meta.env.VITE_SUPABASE_URL || '',
  publishableKey:
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    '',
  bucket: import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || 'admin-files',
};

export const hasSupabaseStorageConfig = Boolean(
  supabaseEnv.url && supabaseEnv.publishableKey && supabaseEnv.bucket
);

export const supabaseStorageRuntimeInfo = {
  url: supabaseEnv.url,
  bucket: supabaseEnv.bucket,
  hasConfig: hasSupabaseStorageConfig,
};

function encodeStoragePath(path: string) {
  return path
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

function buildPublicUrl(path: string) {
  const encodedPath = encodeStoragePath(path);
  return `${supabaseEnv.url}/storage/v1/object/public/${supabaseEnv.bucket}/${encodedPath}`;
}

async function readErrorMessage(response: Response) {
  try {
    const data = (await response.json()) as { error?: string; message?: string };
    return data.message || data.error || `HTTP ${response.status}`;
  } catch {
    return `HTTP ${response.status}`;
  }
}

export const supabaseStorageService = {
  async uploadFile(file: File, path: string) {
    if (!hasSupabaseStorageConfig) {
      throw new Error('Supabase Storage is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.');
    }

    const encodedPath = encodeStoragePath(path);
    const response = await fetch(
      `${supabaseEnv.url}/storage/v1/object/${supabaseEnv.bucket}/${encodedPath}`,
      {
        method: 'POST',
        headers: {
          apikey: supabaseEnv.publishableKey,
          Authorization: `Bearer ${supabaseEnv.publishableKey}`,
          'x-upsert': 'true',
          'Content-Type': file.type || 'application/octet-stream',
        },
        body: file,
      }
    );

    if (!response.ok) {
      const message = await readErrorMessage(response);
      throw new Error(`Supabase upload failed: ${message}`);
    }

    return {
      url: buildPublicUrl(path),
      storagePath: path,
      size: file.size,
      contentType: file.type || 'application/octet-stream',
      name: file.name,
    };
  },

  async deleteFile(path: string) {
    if (!hasSupabaseStorageConfig) {
      throw new Error('Supabase Storage is not configured.');
    }

    const encodedPath = encodeStoragePath(path);
    const response = await fetch(
      `${supabaseEnv.url}/storage/v1/object/${supabaseEnv.bucket}/${encodedPath}`,
      {
        method: 'DELETE',
        headers: {
          apikey: supabaseEnv.publishableKey,
          Authorization: `Bearer ${supabaseEnv.publishableKey}`,
        },
      }
    );

    if (!response.ok && response.status !== 404) {
      const message = await readErrorMessage(response);
      throw new Error(`Supabase delete failed: ${message}`);
    }
  },
};
