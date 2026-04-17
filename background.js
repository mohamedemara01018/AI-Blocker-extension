const blockedSites = [
  "chatgpt.com",
  "openai.com",
  "copilot.microsoft.com",
  "gemini.google.com",
  "bard.google.com"
];

const studySites = [
  "codeforces.com",
  "leetcode.com",
  "hackerrank.com"
];

let timerInterval = null;

// ------------------ HELPERS ------------------

function isBlocked(url) {
  if (!url) return false;
  return blockedSites.some(site => url.includes(site));
}

function isStudySite(url) {
  if (!url) return false;
  return studySites.some(site => url.includes(site));
}

function redirect(tabId) {
  chrome.tabs.update(tabId, {
    url: chrome.runtime.getURL("blocked.html")
  });
}

// ------------------ TIMER ------------------

function startFocusTimer(minutes) {
  const endTime = Date.now() + minutes * 60 * 1000;

  chrome.storage.local.set({
    focusEndTime: endTime,
    enabled: true
  });

  if (timerInterval) clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    if (Date.now() >= endTime) {
      clearInterval(timerInterval);
      chrome.storage.local.set({ enabled: false });
    }
  }, 1000);
}

// ------------------ MAIN LOGIC ------------------

function checkAndBlock(tabId, url) {
  chrome.storage.local.get(["enabled"], (data) => {
    if (!data.enabled) return;

    // لو التاب موقع مذاكرة → سيبه
    if (isStudySite(url)) return;

    // لو موقع AI → امنعه
    if (isBlocked(url)) {
      redirect(tabId);
    }
  });
}

// ------------------ EVENTS ------------------

// لما ال URL يتغير (الأهم)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    checkAndBlock(tabId, changeInfo.url);
  }
});

// fallback بعد التحميل
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url) {
    checkAndBlock(tabId, tab.url);
  }
});

// لما تفتح tab جديد
chrome.tabs.onCreated.addListener((tab) => {
  if (tab.id && tab.url) {
    checkAndBlock(tab.id, tab.url);
  }
});

// استقبال الرسائل من popup
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "START_TIMER") {
    startFocusTimer(msg.minutes);
  }
});

// default
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ enabled: true });
});