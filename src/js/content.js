// 创建时钟元素
let clockWidget = null;
let isDragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;
let updateInterval = null;

// 初始化时钟
function initClock() {
  // 如果已经存在时钟，则不重复创建
  if (document.getElementById('clock-widget')) {
    return;
  }
  
  // 创建时钟容器
  clockWidget = document.createElement('div');
  clockWidget.id = 'clock-widget';
  
  // 创建日期和时间元素
  const dateElement = document.createElement('div');
  dateElement.className = 'date';
  
  const timeElement = document.createElement('div');
  timeElement.className = 'time';
  
  // 创建控制按钮
  const controls = document.createElement('div');
  controls.className = 'controls';
  
  const closeButton = document.createElement('button');
  closeButton.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
  closeButton.title = '隐藏时钟';
  closeButton.addEventListener('click', function() {
    chrome.storage.sync.set({visible: false});
    clockWidget.classList.add('hidden');
  });
  
  controls.appendChild(closeButton);
  
  // 组装时钟元素
  clockWidget.appendChild(dateElement);
  clockWidget.appendChild(timeElement);
  clockWidget.appendChild(controls);
  
  // 添加拖拽功能
  clockWidget.addEventListener('mousedown', startDrag);
  document.addEventListener('mousemove', drag);
  document.addEventListener('mouseup', endDrag);
  
  // 添加到页面
  document.body.appendChild(clockWidget);
  
  // 加载设置并更新时钟
  loadSettings();
}

// 开始拖拽
function startDrag(e) {
  // 忽略控制按钮的点击
  if (e.target.tagName === 'BUTTON') {
    return;
  }
  
  isDragging = true;
  dragOffsetX = e.clientX - clockWidget.getBoundingClientRect().left;
  dragOffsetY = e.clientY - clockWidget.getBoundingClientRect().top;
  clockWidget.style.cursor = 'grabbing';
  e.preventDefault();
}

// 拖拽中
function drag(e) {
  if (!isDragging) return;
  
  const x = e.clientX - dragOffsetX;
  const y = e.clientY - dragOffsetY;
  
  clockWidget.style.left = `${x}px`;
  clockWidget.style.top = `${y}px`;
  
  // 移除位置类
  clockWidget.classList.remove('top-left', 'top-right', 'bottom-left', 'bottom-right');
}

// 结束拖拽
function endDrag() {
  if (!isDragging) return;
  
  isDragging = false;
  clockWidget.style.cursor = 'move';
  
  // 保存自定义位置
  const left = clockWidget.style.left;
  const top = clockWidget.style.top;
  
  // 更新设置
  chrome.storage.sync.get(null, function(settings) {
    // 保存自定义位置
    settings.customPosition = {
      left: left,
      top: top
    };
    
    // 标记使用自定义位置
    settings.useCustomPosition = true;
    
    chrome.storage.sync.set(settings);
  });
}

// 加载设置
function loadSettings() {
  chrome.storage.sync.get({
    timezone: 'Asia/Shanghai',
    size: 2,
    position: 'bottom-right',
    format: '24',
    showSeconds: true,
    showDate: false,
    theme: 'light',
    visible: true,
    useCustomPosition: false,
    customPosition: { left: '', top: '' }
  }, function(settings) {
    // 应用自定义位置
    if (settings.useCustomPosition && settings.customPosition) {
      clockWidget.style.left = settings.customPosition.left;
      clockWidget.style.top = settings.customPosition.top;
      // 移除位置类
      clockWidget.classList.remove('top-left', 'top-right', 'bottom-left', 'bottom-right');
    } else {
      // 应用预设位置
      applyPositionClass(settings.position);
    }
    
    applySettings(settings);
    
    // 设置更新间隔
    if (updateInterval) {
      clearInterval(updateInterval);
    }
    updateInterval = setInterval(function() {
      updateClock(settings);
    }, 1000);
  });
}

// 应用位置类
function applyPositionClass(position) {
  if (!clockWidget) return;
  
  // 清除可能存在的内联样式
  clockWidget.style.left = '';
  clockWidget.style.top = '';
  
  // 应用位置类
  clockWidget.classList.remove('top-left', 'top-right', 'bottom-left', 'bottom-right');
  clockWidget.classList.add(position);
}

// 应用设置
function applySettings(settings) {
  if (!clockWidget) return;
  
  // 应用大小
  clockWidget.classList.remove('size-small', 'size-medium', 'size-large');
  const sizeClass = getSizeClass(settings.size);
  clockWidget.classList.add(sizeClass);
  
  // 应用主题
  clockWidget.classList.remove('theme-light', 'theme-dark');
  clockWidget.classList.add(`theme-${settings.theme}`);
  
  // 应用可见性
  if (settings.visible) {
    clockWidget.classList.remove('hidden');
  } else {
    clockWidget.classList.add('hidden');
  }
  
  // 更新时钟显示
  updateClock(settings);
}

// 获取大小类名
function getSizeClass(sizeValue) {
  switch(sizeValue) {
    case 1: return 'size-small';
    case 2: return 'size-medium';
    case 3: return 'size-large';
    default: return 'size-medium';
  }
}

// 更新时钟显示
function updateClock(settings) {
  if (!clockWidget) return;
  
  const now = new Date();
  const options = { timeZone: settings.timezone };
  
  // 格式化时间
  let timeString;
  if (settings.format === '12') {
    options.hour12 = true;
    options.hour = 'numeric';
    options.minute = '2-digit';
    if (settings.showSeconds) {
      options.second = '2-digit';
    }
    timeString = now.toLocaleTimeString(undefined, options);
  } else {
    options.hour12 = false;
    options.hour = '2-digit';
    options.minute = '2-digit';
    if (settings.showSeconds) {
      options.second = '2-digit';
    }
    timeString = now.toLocaleTimeString(undefined, options);
  }
  
  // 更新时间显示
  const timeElement = clockWidget.querySelector('.time');
  timeElement.textContent = timeString;
  
  // 更新日期显示
  const dateElement = clockWidget.querySelector('.date');
  if (settings.showDate) {
    // 只显示日期，不显示时间
    const dateOptions = { 
      timeZone: settings.timezone,
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    const dateString = now.toLocaleDateString(undefined, dateOptions);
    dateElement.textContent = dateString;
    dateElement.style.display = 'block';
  } else {
    dateElement.style.display = 'none';
  }
}

// 监听来自弹出窗口的消息
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'updateClock') {
    // 如果有设置，检查可见性
    if (request.settings) {
      // 如果设置为不可见，确保时钟隐藏
      if (request.settings.visible === false) {
        if (clockWidget) {
          clockWidget.classList.add('hidden');
        }
        // 返回响应，不继续初始化
        if (sendResponse) {
          sendResponse({success: true});
        }
        return true;
      }
      
      // 如果设置为可见，则初始化或更新时钟
      if (!clockWidget) {
        initClock();
      } else {
        // 如果是从设置面板发来的更新，需要检查是否重置位置
        if (request.settings.position && !request.settings.useCustomPosition) {
          // 用户选择了预设位置，重置自定义位置
          applyPositionClass(request.settings.position);
        }
        applySettings(request.settings);
      }
    } else {
      // 没有设置参数，检查存储中的可见性设置
      chrome.storage.sync.get('visible', function(data) {
        if (data.visible !== false) {
          if (!clockWidget) {
            initClock();
          }
        }
      });
    }
  } else if (request.action === 'toggleClock') {
    // 切换时钟显示/隐藏
    if (request.visible) {
      // 显示时钟
      if (!clockWidget) {
        initClock();
      } else {
        clockWidget.classList.remove('hidden');
      }
    } else {
      // 隐藏时钟
      if (clockWidget) {
        clockWidget.classList.add('hidden');
      }
    }
  }
  
  // 返回响应以确认消息已处理
  if (sendResponse) {
    sendResponse({success: true});
  }
  return true;
});

// 确保时钟在页面加载后根据设置显示
function ensureClockInitialized() {
  // 检查visible设置，只有当设置为可见时才初始化时钟
  chrome.storage.sync.get('visible', function(data) {
    if (data.visible !== false) { // 只有当visible不是false时才初始化
      if (!clockWidget) {
        initClock();
      }
    }
  });
}

// 在页面加载时根据设置初始化
document.addEventListener('DOMContentLoaded', ensureClockInitialized);

// 如果页面已加载完成，根据设置初始化
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  ensureClockInitialized();
}

// 在页面完全加载后再次检查，根据设置确保时钟显示
window.addEventListener('load', ensureClockInitialized);

// 定期检查时钟是否存在，如果不存在且应该显示，则重新初始化
setInterval(function() {
  if (!document.getElementById('clock-widget')) {
    chrome.storage.sync.get('visible', function(data) {
      if (data.visible !== false) { // 只有当visible不是false时才初始化
        initClock();
      }
    });
  }
}, 5000); // 每5秒检查一次
