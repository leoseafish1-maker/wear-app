const DB_NAME = 'WearAppDB';
const DB_VERSION = 1;
const STORE_NAME = 'clothing';

let db = null;

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };
    
    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('created_at', 'created_at', { unique: false });
        store.createIndex('source_platform', 'source_platform', { unique: false });
      }
    };
  });
};

export const saveClothingList = async (clothings) => {
  try {
    if (!db) await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      
      clothings.forEach((item) => {
        store.put(item);
      });
      
      transaction.oncomplete = () => resolve(clothings.length);
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    console.error('Error saving clothing:', error);
    return 0;
  }
};

export const getClothingList = async () => {
  try {
    if (!db) await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      
      request.onsuccess = () => {
        const items = request.result || [];
        items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        resolve(items);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error getting clothing:', error);
    return [];
  }
};

export const getClothingById = async (id) => {
  try {
    if (!db) await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error getting clothing by id:', error);
    return null;
  }
};

export const clearCache = async () => {
  try {
    if (!db) await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error clearing cache:', error);
  }
};

export const getCacheCount = async () => {
  try {
    if (!db) await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.count();
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error getting cache count:', error);
    return 0;
  }
};

export const isOnline = () => {
  return navigator.onLine;
};

export const showOfflineWarning = () => {
  if (!navigator.onLine) {
    alert('当前处于离线状态，显示的是缓存内容。联网后可获取最新款式。');
  }
};