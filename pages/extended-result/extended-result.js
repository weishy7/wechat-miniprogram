Page({
  data: {
    patientInfo: {},
    baseResults: [],
    extendedResults: [],
    totalScore: 0,
    riskLevel: 'low',
    riskTitle: '',
    riskDescription: '',
    showDetails: false,
    showExtendedTests: false  // 新增：是否显示扩展测试入口
  },

  onLoad() {
    this.calculateResults();
  },

  calculateResults() {
    const patientInfo = wx.getStorageSync('patientInfo') || {};
    const testResults = wx.getStorageSync('testResults') || {};
    
    console.log('所有测试结果:', testResults); // 调试日志
    
    // 基础测试结果
    const baseResults = this.processBaseResults(testResults);
    
    // 扩展测试结果
    const extendedResults = this.processExtendedResults(testResults);
    
    // 检查是否完成了基础测试
    const baseTestsCompleted = baseResults.length === 4;
    
    // 计算总分和风险等级
    const totalScore = this.calculateTotalScore(baseResults, extendedResults);
    const riskData = this.assessRiskLevel(baseResults, extendedResults);
    
    this.setData({
      patientInfo,
      baseResults,
      extendedResults,
      totalScore,
      showExtendedTests: baseTestsCompleted && extendedResults.length === 0,
      ...riskData
    });
  },

  processBaseResults(testResults) {
    const results = [];
    
    if (testResults.orientation) {
      results.push({
        name: '定向力',
        score: testResults.orientation.score,
        total: testResults.orientation.total,
        status: this.getScoreStatus(testResults.orientation.score, testResults.orientation.total)
      });
    }
    
    if (testResults.clock) {
      results.push({
        name: '画钟测试', 
        score: testResults.clock.score,
        total: testResults.clock.total,
        status: this.getScoreStatus(testResults.clock.score, testResults.clock.total)
      });
    }
    
    if (testResults.digits) {
      const score = testResults.digits.score || 0;
      results.push({
        name: '数字广度',
        score: score,
        total: testResults.digits.totalForward + testResults.digits.totalBackward || 10,
        status: this.getScoreStatus(score, 10)
      });
    }
    
    if (testResults.ignore) {
      results.push({
        name: '忽略测试',
        score: testResults.ignore.finalResult === '阴性' ? 1 : 0,
        total: 1,
        status: testResults.ignore.finalResult === '阴性' ? 'normal' : 'severe'
      });
    }
    
    return results;
  },

  processExtendedResults(testResults) {
    const results = [];
    
    if (testResults.attentionOasis) {
      results.push({
        name: '注意力测试',
        score: testResults.attentionOasis.score,
        total: testResults.attentionOasis.total,
        status: this.getScoreStatus(testResults.attentionOasis.score, testResults.attentionOasis.total),
        details: `正确: ${testResults.attentionOasis.correctCount}, 错误: ${testResults.attentionOasis.wrongCount}`
      });
    }
    
    if (testResults.memoryMaze) {
      results.push({
        name: '记忆力测试',
        score: testResults.memoryMaze.score,
        total: testResults.memoryMaze.total,
        status: this.getScoreStatus(testResults.memoryMaze.score, testResults.memoryMaze.total),
        details: `最高关卡: ${testResults.memoryMaze.maxLevel}`
      });
    }
    
    if (testResults.executiveVolcano) {
      results.push({
        name: '执行功能测试', 
        score: testResults.executiveVolcano.score,
        total: testResults.executiveVolcano.total,
        status: this.getScoreStatus(testResults.executiveVolcano.score, testResults.executiveVolcano.total),
        details: `正确率: ${testResults.executiveVolcano.accuracy}%`
      });
    }
    
    return results;
  },

  getScoreStatus(score, total) {
    if (!total) return 'normal';
    const percentage = score / total;
    if (percentage >= 0.8) return 'normal';
    if (percentage >= 0.6) return 'mild';
    return 'severe';
  },

  calculateTotalScore(baseResults, extendedResults) {
    let total = 0;
    
    // 基础测试总分（最多20分）
    baseResults.forEach(item => {
      if (item.name === '忽略测试') {
        total += item.score; // 0或1分
      } else {
        total += item.score;
      }
    });
    
    // 扩展测试总分（按比例折算）
    extendedResults.forEach(item => {
      // 扩展测试分数按比例折算，避免总分过高
      const scaledScore = Math.round((item.score / item.total) * 10);
      total += scaledScore;
    });
    
    return total;
  },

  assessRiskLevel(baseResults, extendedResults) {
    const allResults = [...baseResults, ...extendedResults];
    const abnormalCount = allResults.filter(item => item.status !== 'normal').length;
    
    let riskLevel, riskTitle, riskDescription;
    
    if (abnormalCount <= 2) {
      riskLevel = 'low';
      riskTitle = '低风险';
      riskDescription = '认知功能基本正常';
    } else if (abnormalCount <= 4) {
      riskLevel = 'medium'; 
      riskTitle = '中风险';
      riskDescription = '存在轻度认知障碍';
    } else {
      riskLevel = 'high';
      riskTitle = '高风险';
      riskDescription = '存在显著认知障碍';
    }
    
    return { riskLevel, riskTitle, riskDescription };
  },

  getStatusText(status) {
    const statusMap = {
      'normal': '正常',
      'mild': '轻度受损', 
      'severe': '中重度受损'
    };
    return statusMap[status] || '未知';
  },

  // 扩展测试入口方法
  startAttentionTest() {
    wx.redirectTo({
      url: '/pages/attention-oasis/attention-oasis'
    });
  },

  startMemoryTest() {
    wx.redirectTo({
      url: '/pages/memory-maze/memory-maze'
    });
  },

  startExecutiveTest() {
    wx.redirectTo({
      url: '/pages/executive-volcano/executive-volcano'
    });
  },

  toggleDetails() {
    this.setData({
      showDetails: !this.data.showDetails
    });
  },

  saveReport() {
    wx.showToast({
      title: '报告已保存',
      icon: 'success'
    });
  },

  restartTest() {
    wx.showModal({
      title: '重新测试',
      content: '确定要重新开始所有测试吗？',
      success: (res) => {
        if (res.confirm) {
          wx.setStorageSync('testResults', {
            orientation: null,
            clock: null,
            fluency: null,
            digits: null,
            ignore: null,
            attentionOasis: null,
            memoryMaze: null,
            executiveVolcano: null
          });
          wx.redirectTo({
            url: '/pages/index/index'
          });
        }
      }
    });
  },

  backToHome() {
    wx.redirectTo({
      url: '/pages/index/index'
    });
  }
});