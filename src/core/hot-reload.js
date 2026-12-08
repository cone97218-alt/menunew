// Stale-proof remote hot-reload (SHA-pinned multi-CDN race + IndexedDB cache sync)

let _reloadInFlight = false;

function firstFulfilled(promises) {
  return new Promise((resolve, reject) => {
    const errors = [];
    let pending = promises.length;
    if (!pending) {
      reject(new Error('empty'));
      return;
    }
    promises.forEach((p, idx) => {
      Promise.resolve(p).then(resolve, (err) => {
        errors[idx] = err;
        pending -= 1;
        if (pending === 0) reject(errors[0] || new Error('all failed'));
      });
    });
  });
}

async function resolveLatestCommitSha() {
  try {
    const text = await fetchTextWithTimeout(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/commits/${REPO_BRANCH}`,
      4000
    );
    const data = JSON.parse(text);
    if (data && typeof data.sha === 'string' && data.sha.length >= 7) {
      return data.sha;
    }
  } catch {}
  return null;
}

function buildAssetUrls(relPath, sha) {
  const ref = sha || REPO_BRANCH;
  const bust = sha ? '' : `?t=${Date.now()}`;
  const urls = [
    `https://fastly.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://gcore.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://testingcf.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://cdn.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${ref}/${relPath}${bust}`,
  ];
  return urls;
}

async function fetchRemoteFile(relPath, sha) {
  if (sha) {
    const urls = buildAssetUrls(relPath, sha);
    return firstFulfilled(urls.map((u) => fetchTextWithTimeout(u, 6500)));
  }
  // Without SHA: try raw first (short timeout), then purge + race jsDelivr mirrors
  try {
    return await fetchTextWithTimeout(
      `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${REPO_BRANCH}/${relPath}?t=${Date.now()}`,
      4500
    );
  } catch {
    host.fetch(`https://purge.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${REPO_BRANCH}/${relPath}`).catch(() => {});
    const mirrors = buildAssetUrls(relPath, null).slice(0, 4);
    return firstFulfilled(mirrors.map((u) => fetchTextWithTimeout(u, 6500)));
  }
}

async function writeLoaderCache(code, hash) {
  try {
    await idbSet('loader_bundle_code', code);
    await idbSet('loader_bundle_hash', hash || '');
  } catch {}
}

// The bundle's first line is `// ST-Catalog Bundle | build <hash> | <iso>`. Matching
// it against version.json turns a weak "contains STCatalog" check into a real
// integrity check: a truncated or tampered file cannot claim the advertised hash.
function bundleBuildHash(code) {
  const head = String(code || '').slice(0, 240);
  const m = /ST-Catalog Bundle[^|]*\|\s*build\s+([0-9a-f]{6,40})/i.exec(head);
  return m ? m[1].toLowerCase() : '';
}

async function checkAndHotReload({ silent = true, onAfterCheck = null } = {}) {
  if (_reloadInFlight) return false;
  _reloadInFlight = true;

  try {
    const sha = await resolveLatestCommitSha();
    const verRaw = await fetchRemoteFile(VERSION_PATH, sha);
    const ver = JSON.parse(verRaw);
    const remoteHash = String(ver?.buildHash || '');

    if (!remoteHash || remoteHash === BUILD_HASH) {
      if (!silent) notify('info', `已是最新 · ${BUILD_HASH}`);
      if (typeof onAfterCheck === 'function') onAfterCheck(false);
      return false;
    }

    const code = await fetchRemoteFile(BUNDLE_PATH, sha);
    if (!code || code.length < 200 || !code.includes('STCatalog')) {
      throw new Error('远端脚本校验失败');
    }
    if (bundleBuildHash(code) !== remoteHash.toLowerCase()) {
      throw new Error('远端脚本与版本号不匹配，已拒绝更新');
    }

    const wasOpen = Boolean(doc.getElementById(ROOT_ID)?.classList.contains('is-open'));

    // The new bundle disposes the previous runtime itself during bootstrap, so we
    // no longer tear down first. The cache is written only after the new build has
    // started successfully: if it throws, the next load still has the last good one.
    const runner = new Function(code);
    runner();

    await writeLoaderCache(code, remoteHash);

    if (wasOpen && host.STCatalog && typeof host.STCatalog.open === 'function') {
      host.STCatalog.open();
    }
    notify('success', `已更新 · ${remoteHash}`);
    return true;
  } catch (e) {
    if (!silent) notify('warning', '检查更新失败');
    console.warn('[ST-Catalog] Hot-reload check failed:', e);
    if (typeof onAfterCheck === 'function') onAfterCheck(false);
    return false;
  } finally {
    _reloadInFlight = false;
  }
}
