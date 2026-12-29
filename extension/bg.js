// No page interception or private Google Maps requests.
chrome.runtime.onInstalled.addListener(()=>{ chrome.storage.local.setAccessLevel?.({accessLevel:"TRUSTED_CONTEXTS"}).catch(console.warn); });
