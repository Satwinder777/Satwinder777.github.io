// ============================================================
//  admin/js/supabase.js
//  Configurable Cloud Media Uploader (Supabase Storage + GitHub Repo fallback)
// ============================================================

export const SUPABASE_CONFIG = {
  url: "https://ieusksnnaxhdyfqbzmdf.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlldXNrc25uYXhoZHlmcWJ6bWRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzOTk1NzcsImV4cCI6MjA5Mzk3NTU3N30.oG-l7LH9tyo9z-IeEjTWJohOnEN3Wik1l_hp0nOOmQY",
  buckets: {
    profileImages: "profile-images",
    projectImages: "project-images",
    resume: "resume"
  }
};

const KEYS = {
  sbUrl: "sx_supabase_url",
  sbKey: "sx_supabase_anon_key",
  ghToken: "sx_github_upload_token",
  ghRepo: "sx_github_upload_repo",
  ghBranch: "sx_github_upload_branch",
  provider: "sx_storage_provider" // 'auto' | 'github' | 'supabase'
};

export function getStorageConfig() {
  let sbUrl = SUPABASE_CONFIG.url;
  let sbKey = SUPABASE_CONFIG.anonKey;
  let ghToken = "";
  let ghRepo = "Satwinder777/Satwinder777.github.io";
  let ghBranch = "main";
  let provider = "auto";

  try {
    sbUrl = localStorage.getItem(KEYS.sbUrl)?.trim() || SUPABASE_CONFIG.url;
    const storedKey = localStorage.getItem(KEYS.sbKey)?.trim() || "";
    sbKey = storedKey.split(".").length === 3 ? storedKey : SUPABASE_CONFIG.anonKey;
    ghToken = localStorage.getItem(KEYS.ghToken)?.trim() || "";
    ghRepo = localStorage.getItem(KEYS.ghRepo)?.trim() || "Satwinder777/Satwinder777.github.io";
    ghBranch = localStorage.getItem(KEYS.ghBranch)?.trim() || "main";
    provider = localStorage.getItem(KEYS.provider)?.trim() || "auto";
  } catch {}

  return { sbUrl, sbKey, ghToken, ghRepo, ghBranch, provider };
}

export function saveSupabaseConfig({ url, anonKey }) {
  const cleanUrl = String(url || "").trim().replace(/\/+$/, "");
  const cleanKey = String(anonKey || "").trim();
  if (cleanUrl) localStorage.setItem(KEYS.sbUrl, cleanUrl);
  else localStorage.removeItem(KEYS.sbUrl);
  if (cleanKey) localStorage.setItem(KEYS.sbKey, cleanKey);
  else localStorage.removeItem(KEYS.sbKey);
}

export function saveGithubStorageConfig({ token, repo, branch }) {
  const cleanToken = String(token || "").trim();
  const cleanRepo = String(repo || "Satwinder777/Satwinder777.github.io").trim();
  const cleanBranch = String(branch || "main").trim() || "main";
  if (cleanToken) localStorage.setItem(KEYS.ghToken, cleanToken);
  else localStorage.removeItem(KEYS.ghToken);
  localStorage.setItem(KEYS.ghRepo, cleanRepo);
  localStorage.setItem(KEYS.ghBranch, cleanBranch);
}

export function setStorageProvider(provider) {
  if (["auto", "github", "supabase"].includes(provider)) {
    localStorage.setItem(KEYS.provider, provider);
  }
}

export function resetStorageConfig() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k));
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read file for upload."));
    reader.readAsDataURL(file);
  });
}

async function uploadToGithubRepo(file, bucket, cleanPath, cfg) {
  if (!cfg.ghToken) {
    throw new Error("GitHub upload token is not configured.");
  }
  const repoPath = `assets/uploads/${bucket}/${cleanPath}`;
  const apiUrl = `https://api.github.com/repos/${cfg.ghRepo}/contents/${repoPath}`;
  const contentBase64 = await fileToBase64(file);

  // Check if file already exists to get sha for overwrite
  let existingSha = undefined;
  try {
    const checkRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(cfg.ghBranch)}`, {
      headers: {
        "Authorization": `Bearer ${cfg.ghToken}`,
        "Accept": "application/vnd.github+json"
      }
    });
    if (checkRes.ok) {
      const existing = await checkRes.json();
      existingSha = existing.sha;
    }
  } catch {}

  const body = {
    message: `chore(admin): upload ${repoPath}`,
    content: contentBase64,
    branch: cfg.ghBranch
  };
  if (existingSha) body.sha = existingSha;

  const res = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      "Authorization": `Bearer ${cfg.ghToken}`,
      "Accept": "application/vnd.github+json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errJson = await res.json().catch(() => ({}));
    throw new Error(errJson.message || `GitHub upload failed (${res.status})`);
  }

  return `https://raw.githubusercontent.com/${cfg.ghRepo}/${cfg.ghBranch}/${repoPath}`;
}

function inferContentType(file) {
  if (file?.type) return file.type;
  const ext = (file?.name || "").split(".").pop().toLowerCase();
  const map = {
    pdf: "application/pdf",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    svg: "image/svg+xml"
  };
  return map[ext] || "application/octet-stream";
}

async function uploadToSupabaseHost(file, bucket, cleanPath, cfg) {
  const uploadUrl = `${cfg.sbUrl}/storage/v1/object/${bucket}/${cleanPath}`;
  const contentType = inferContentType(file);
  let res;
  try {
    res = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        "apikey": cfg.sbKey,
        "Authorization": `Bearer ${cfg.sbKey}`,
        "Content-Type": contentType,
        "x-upsert": "true"
      },
      body: file
    });
  } catch (netErr) {
    console.error("[Supabase Storage] Network/DNS error:", netErr);
    let host = cfg.sbUrl;
    try { host = new URL(cfg.sbUrl).hostname; } catch {}
    const err = new Error(`Supabase host (${host}) is unreachable or paused. Configure GitHub Upload or update Supabase URL in Settings.`);
    err.code = "storage-unreachable";
    throw err;
  }

  if (!res.ok) {
    const errText = await res.text();
    let detail = res.statusText || "";
    try {
      const parsed = JSON.parse(errText);
      detail = parsed.message || parsed.error || detail || errText;
    } catch {
      detail = errText || detail;
    }
    console.error("[Supabase Storage] Upload error:", res.status, errText);
    if (/row-level security/i.test(detail)) {
      detail = `${detail} — Enable INSERT/UPDATE policy on storage.objects for bucket "${bucket}" in Supabase, or configure GitHub Upload in Settings.`;
    }
    throw new Error(`Supabase upload failed (${res.status}): ${detail}`);
  }

  return `${cfg.sbUrl}/storage/v1/object/public/${bucket}/${cleanPath}`;
}

/**
 * Upload a File object to configured storage (GitHub Repo or Supabase Storage)
 * @param {File} file
 * @param {string} bucket
 * @param {string} path
 * @returns {Promise<string>} Public URL of the uploaded asset
 */
export async function uploadToSupabase(file, bucket = "profile-images", path = null) {
  if (!file) throw new Error("No file provided for upload.");

  const cfg = getStorageConfig();
  const ext = file.name.split(".").pop().toLowerCase() || "bin";
  const cleanPath = path || `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;

  if (cfg.provider === "github" || (cfg.provider === "auto" && cfg.ghToken)) {
    return await uploadToGithubRepo(file, bucket, cleanPath, cfg);
  }

  try {
    return await uploadToSupabaseHost(file, bucket, cleanPath, cfg);
  } catch (err) {
    if (cfg.ghToken) {
      return await uploadToGithubRepo(file, bucket, cleanPath, cfg);
    }
    throw err;
  }
}

export async function testStorageConnectivity() {
  const cfg = getStorageConfig();
  const result = { supabaseOk: false, githubOk: false, activeProvider: cfg.ghToken ? "github" : "supabase" };

  try {
    const sbRes = await fetch(`${cfg.sbUrl}/storage/v1/bucket`, {
      headers: {
        "apikey": cfg.sbKey,
        "Authorization": `Bearer ${cfg.sbKey}`
      }
    });
    result.supabaseOk = sbRes.status < 500;
  } catch {
    result.supabaseOk = false;
  }

  if (cfg.ghToken) {
    try {
      const ghRes = await fetch(`https://api.github.com/repos/${cfg.ghRepo}`, {
        headers: {
          "Authorization": `Bearer ${cfg.ghToken}`,
          "Accept": "application/vnd.github+json"
        }
      });
      if (ghRes.ok) {
        const repoData = await ghRes.json();
        result.githubOk = Boolean(repoData?.permissions?.push || repoData?.id);
      }
    } catch {
      result.githubOk = false;
    }
  }

  return result;
}
