// Background Service Worker for FantaCheck Extension

chrome.runtime.onInstalled.addListener(() => {
  console.log("FantaCheck Manager installato con successo.");
  // Inizializza lo storage se non esiste
  chrome.storage.local.get(["playersData", "widgetVisible", "widgetPosition"], (result) => {
    if (!result.playersData) {
      chrome.storage.local.set({
        playersData: [],
        lastUpdated: null,
        widgetVisible: true,
        widgetPosition: { top: 20, right: 20 }
      });
    }
  });
});

// Gestione dei messaggi inviati dal Popup o da Content Scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "GET_STATE") {
    chrome.storage.local.get(null, (data) => {
      sendResponse(data);
    });
    return true; // Risposta asincrona
  }

  if (message.action === "GET_MY_TAB_ID") {
    sendResponse({ tabId: sender.tab ? sender.tab.id : null });
    return true;
  }

  if (message.action === "NOTIFY_UPDATE") {
    // Invia un messaggio a tutti i tab attivi per aggiornare il widget
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach((tab) => {
        if (tab.id) {
          chrome.tabs.sendMessage(tab.id, { action: "RELOAD_WIDGET_DATA" }).catch(() => {
            // Ignora l'errore per tab su cui il content script non è attivo
          });
        }
      });
    });
    sendResponse({ status: "ok" });
    return true;
  }
});
