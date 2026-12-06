import axios from 'axios';

const CACHE_TTL_MS = 20 * 1000;
const referenceCache = new Map();

const isCacheableReadUrl = (url = '') => {
  if (/\/(fees|auth|unread-count|next-)/.test(url)) return false;
  if (/\/attendance\/subject\/[^/]+\/date\//.test(url)) return false;
  return (
    /\/(departments|semesters|events|notifications|syllabus|assignments)(\/|\?|$)/.test(url) ||
    /\/student\/attendance(\/|\?|$)/.test(url) ||
    /\/professor\/(attendance|assignment|syllabus)\/subjects(\/|\?|$)/.test(url)
  );
};

export const clearApiReferenceCache = () => {
  referenceCache.clear();
};

export const setupAxiosFastCache = () => {
  if (axios.__fastCacheWrapped) return;
  axios.__fastCacheWrapped = true;

  const origGet = axios.get.bind(axios);
  axios.get = async (url, config = {}) => {
    if (isCacheableReadUrl(url) && !config?.bypassCache) {
      const tokenKey =
        config?.headers?.Authorization ||
        sessionStorage.getItem('authToken') ||
        localStorage.getItem('authToken') ||
        'anon';
      const key = `${url}::${JSON.stringify(config?.params || {})}::${tokenKey}`;
      const hit = referenceCache.get(key);
      if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
        return { ...hit.response, data: hit.response.data };
      }
      const response = await origGet(url, config);
      if (response?.status === 200) {
        referenceCache.set(key, { ts: Date.now(), response });
      }
      return response;
    }
    return origGet(url, config);
  };

  ['post', 'put', 'patch', 'delete'].forEach((method) => {
    const origMethod = axios[method].bind(axios);
    axios[method] = async (...args) => {
      try {
        return await origMethod(...args);
      } finally {
        clearApiReferenceCache();
      }
    };
  });
};
