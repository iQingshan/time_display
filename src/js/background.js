// 后台脚本，用于管理时钟的显示

// 监听标签页更新事件
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  // 当页面加载完成时
  if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith('http')) {
    // 获取当前设置
    chrome.storage.sync.get({
      visible: true
    }, function(settings) {
      // 如果时钟应该可见，则发送消息给内容脚本
      if (settings.visible) {
        chrome.tabs.sendMessage(tabId, {
          action: 'updateClock'
        }, function(response) {
          // 忽略可能的错误，因为内容脚本可能尚未加载
        });
      }
    });
  }
});

// 监听安装和更新事件
chrome.runtime.onInstalled.addListener(function(details) {
  // 设置默认配置
  chrome.storage.sync.get({
    timezone: 'Asia/Shanghai',
    size: 2,
    position: 'bottom-right',
    format: '24',
    showSeconds: true,
    showDate: false,
    theme: 'light',
    visible: true
  }, function(settings) {
    // 如果没有保存过设置，则保存默认设置
    chrome.storage.sync.set(settings);
  });
});