App({
  onLaunch() {
    // 初始化全局数据
    this.initStorage();
  },
  
  initStorage() {
    if (!wx.getStorageSync('patientInfo')) {
      wx.setStorageSync('patientInfo', {});
    }
    if (!wx.getStorageSync('testResults')) {
      wx.setStorageSync('testResults', {
        // 基础测试
        orientation: null,
        clock: null,
        fluency: null,
        digits: null,
        ignore: null,
        // 扩展测试
        attentionOasis: null,
        memoryMaze: null,
        executiveVolcano: null
      });
    }
  },
  
  // 获取测试进度
  getTestProgress() {
    const results = wx.getStorageSync('testResults') || {};
    const baseTests = ['orientation', 'clock', 'fluency', 'digits', 'ignore'];
    const extendedTests = ['attentionOasis', 'memoryMaze', 'executiveVolcano'];
    
    const baseCompleted = baseTests.filter(test => results[test]).length;
    const extendedCompleted = extendedTests.filter(test => results[test]).length;
    
    return {
      base: {
        completed: baseCompleted,
        total: baseTests.length,
        percent: Math.round((baseCompleted / baseTests.length) * 100)
      },
      extended: {
        completed: extendedCompleted,
        total: extendedTests.length,
        percent: Math.round((extendedCompleted / extendedTests.length) * 100)
      }
    };
  },
  
  // 计算认知风险等级
  calculateRiskLevel(results) {
    const baseTests = ['orientation', 'clock', 'fluency', 'digits', 'ignore'];
    let abnormalCount = 0;
    
    baseTests.forEach(test => {
      if (results[test]) {
        if (test === 'fluency') {
          if (results[test].count < 15) abnormalCount++;
        } else if (test === 'ignore') {
          if (results[test].finalResult === '阳性') abnormalCount++;
        } else {
          if (results[test].score < results[test].total * 0.7) abnormalCount++;
        }
      }
    });
    
    if (abnormalCount <= 1) return 'low';
    if (abnormalCount <= 3) return 'medium';
    return 'high';
  },
  
  globalData: {
    userInfo: null
  }
});