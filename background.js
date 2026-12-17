chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({id: 'fill-tempmailr', title: 'Fill with my TempMailr address', contexts: ['editable']});
  chrome.contextMenus.create({id: 'open-panel', title: 'Open TempMailr inbox in side panel', contexts: ['page', 'editable']});
});
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab) return;
  if (info.menuItemId === 'open-panel') { chrome.sidePanel.open({windowId: tab.windowId}); return; }
  if (info.menuItemId === 'fill-tempmailr') {
    const {email} = await chrome.storage.local.get('email');
    if (!email) { chrome.sidePanel.open({windowId: tab.windowId}); return; }
    chrome.scripting.executeScript({
      target: {tabId: tab.id, frameIds: info.frameId ? [info.frameId] : [0]},
      args: [email],
      func: (addr) => {
        const el = document.activeElement;
        if (el && ('value' in el)) {
          el.focus(); el.value = addr;
          el.dispatchEvent(new Event('input', {bubbles: true}));
          el.dispatchEvent(new Event('change', {bubbles: true}));
        }
      }
    });
  }
});
