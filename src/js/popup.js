document.addEventListener('DOMContentLoaded', function() {
  // 确保时钟在弹出窗口打开时显示
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, {
        action: 'updateClock'
      }, function(response) {
        // 消息发送成功，时钟应该已显示
        console.log('时钟初始化消息已发送');
      });
    }
  });
  
  const timezoneSelect = document.getElementById('timezone');
  const sizeInput = document.getElementById('size');
  const positionSelect = document.getElementById('position');
  const formatSelect = document.getElementById('format');
  const showSecondsCheckbox = document.getElementById('show-seconds');
  const showDateCheckbox = document.getElementById('show-date');
  const themeSelect = document.getElementById('theme');
  const saveButton = document.getElementById('save');
  const toggleButton = document.getElementById('toggle');
  const clockPreview = document.getElementById('clock-preview');
  
  // 加载保存的设置
  chrome.storage.sync.get({
    timezone: 'Asia/Shanghai',
    size: 2,
    position: 'bottom-right',
    format: '24',
    showSeconds: true,
    showDate: false,
    theme: 'light',
    visible: true
  }, function(items) {
    timezoneSelect.value = items.timezone;
    sizeInput.value = items.size;
    positionSelect.value = items.position;
    formatSelect.value = items.format;
    showSecondsCheckbox.checked = items.showSeconds;
    showDateCheckbox.checked = items.showDate;
    themeSelect.value = items.theme;
    
    updatePreview();
  });
  
  // 更新预览
  function updatePreview() {
    // 更新大小类
    clockPreview.className = '';
    const sizeClass = `size-${getSizeClass(parseInt(sizeInput.value))}`;
    const themeClass = `theme-${themeSelect.value}`;
    clockPreview.classList.add(sizeClass, themeClass);
    
    // 更新时间和日期
    updateClock();
  }
  
  // 获取大小类名
  function getSizeClass(sizeValue) {
    switch(sizeValue) {
      case 1: return 'small';
      case 2: return 'medium';
      case 3: return 'large';
      default: return 'medium';
    }
  }
  
  // 更新时钟显示
  function updateClock() {
    const now = new Date();
    const options = { timeZone: timezoneSelect.value };
    
    // 格式化时间
    let timeString;
    if (formatSelect.value === '12') {
      options.hour12 = true;
      options.hour = 'numeric';
      options.minute = '2-digit';
      if (showSecondsCheckbox.checked) {
        options.second = '2-digit';
      }
      timeString = now.toLocaleTimeString(undefined, options);
    } else {
      options.hour12 = false;
      options.hour = '2-digit';
      options.minute = '2-digit';
      if (showSecondsCheckbox.checked) {
        options.second = '2-digit';
      }
      timeString = now.toLocaleTimeString(undefined, options);
    }
    
    // 更新时间显示
    const timeElement = clockPreview.querySelector('.time');
    timeElement.textContent = timeString;
    
  // 更新日期显示
  const dateElement = clockPreview.querySelector('.date');
  if (showDateCheckbox.checked) {
    // 只显示日期，不显示时间
    const dateOptions = { 
      timeZone: timezoneSelect.value,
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
  
  // 设置变化时更新预览
  timezoneSelect.addEventListener('change', updatePreview);
  sizeInput.addEventListener('input', updatePreview);
  themeSelect.addEventListener('change', updatePreview);
  formatSelect.addEventListener('change', updatePreview);
  showSecondsCheckbox.addEventListener('change', updatePreview);
  showDateCheckbox.addEventListener('change', updatePreview);
  
  // 保存设置
  saveButton.addEventListener('click', function() {
    const settings = {
      timezone: timezoneSelect.value,
      size: parseInt(sizeInput.value),
      position: positionSelect.value,
      format: formatSelect.value,
      showSeconds: showSecondsCheckbox.checked,
      showDate: showDateCheckbox.checked,
      theme: themeSelect.value,
      visible: true,
      useCustomPosition: false // 重置自定义位置标记，使用预设位置
    };
    
    chrome.storage.sync.set(settings, function() {
      // 显示保存成功提示
      saveButton.textContent = '已保存!';
      setTimeout(function() {
        saveButton.textContent = '保存设置';
      }, 1500);
      
      // 通知内容脚本更新时钟
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'updateClock',
            settings: settings
          });
        }
      });
    });
  });
  
  // 切换时钟显示/隐藏
  toggleButton.addEventListener('click', function() {
    chrome.storage.sync.get('visible', function(data) {
      const newVisibility = !data.visible;
      chrome.storage.sync.set({visible: newVisibility});
      
      // 更新按钮文本，提供反馈
      if (newVisibility) {
        toggleButton.textContent = '已显示！点击隐藏';
      } else {
        toggleButton.textContent = '已隐藏！点击显示';
      }
      
      // 2秒后恢复原始文本
      setTimeout(function() {
        toggleButton.textContent = '显示/隐藏时钟';
      }, 2000);
      
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'toggleClock',
            visible: newVisibility
          });
        }
      });
    });
  });
  
  // 每秒更新一次时钟
  setInterval(updateClock, 1000);
});