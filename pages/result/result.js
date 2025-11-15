Page({
  data: {
    patientInfo: {},
    results: [],
    riskLevel: 'low',
    riskTitle: '',
    riskDescription: '',
    recommendations: ''
  },
  
  onLoad: function() {
    this.calculateResults();
  },
  
  calculateResults: function() {
    const app = getApp();
    const patientInfo = app.globalData.patientInfo || {};
    const testResults = app.globalData.testResults || {};
    
    // 处理测试结果
    const results = [];
    let abnormalCount = 0;
    
    // 定向力测试
    if (testResults.orientation) {
      const score = testResults.orientation.score;
      const status = score >= 4 ? 'normal' : score >= 2 ? 'mild' : 'severe';
      if (score < 4) abnormalCount++;
      results.push({
        name: '定向力',
        score: score,
        total: 5,
        status: status,
        statusText: score >= 4 ? '正常' : score >= 2 ? '轻度受损' : '中重度受损'
      });
    }
    
    // 画钟测试
    if (testResults.clock) {
      const score = testResults.clock.score;
      const status = score >= 3 ? 'normal' : score >= 2 ? 'mild' : 'severe';
      if (score < 3) abnormalCount++;
      results.push({
        name: '画钟测试',
        score: score,
        total: 4,
        status: status,
        statusText: score >= 3 ? '正常' : score >= 2 ? '轻度受损' : '中重度受损'
      });
    }
    
    // 语义流畅性
    if (testResults.fluency) {
      const count = testResults.fluency.count;
      let status, statusText;
      if (count >= 15) {
        status = 'normal';
        statusText = '正常';
      } else if (count >= 10) {
        status = 'mild';
        statusText = '轻度受损';
      } else if (count >= 5) {
        status = 'mild';
        statusText = '中度受损';
      } else {
        status = 'severe';
        statusText = '重度受损';
      }
      if (count < 15) abnormalCount++;
      results.push({
        name: '语义流畅性',
        score: count,
        total: null,
        status: status,
        statusText: statusText
      });
    }
    
    // 数字广度
    if (testResults.digits) {
      const score = testResults.digits.totalScore;
      const status = score >= 7 ? 'normal' : score >= 5 ? 'mild' : 'severe';
      if (score < 7) abnormalCount++;
      results.push({
        name: '数字广度',
        score: score,
        total: 10,
        status: status,
        statusText: score >= 7 ? '正常' : score >= 5 ? '轻度受损' : '中重度受损'
      });
    }
    
    // 确定风险等级
    let riskLevel, riskTitle, riskDescription, recommendations;
    
    if (abnormalCount <= 1) {
      riskLevel = 'low';
      riskTitle = '低风险';
      riskDescription = '认知功能基本正常';
      recommendations = '建议常规随访，12个月后复查，保持健康生活方式。';
    } else if (abnormalCount <= 3) {
      riskLevel = 'medium';
      riskTitle = '中风险';
      riskDescription = '可能存在轻度认知障碍';
      recommendations = '建议进行详细神经心理评估，4周内专科门诊随访，开始基础认知训练。';
    } else {
      riskLevel = 'high';
      riskTitle = '高风险';
      riskDescription = '可能存在显著认知障碍';
      recommendations = '建议立即转诊神经内科/康复科，安排头颅影像学检查，启动综合认知康复计划，进行安全评估与家庭环境改造。';
    }
    
    this.setData({
      patientInfo: patientInfo,
      results: results,
      riskLevel: riskLevel,
      riskTitle: riskTitle,
      riskDescription: riskDescription,
      recommendations: recommendations
    });
  },
  
  saveReport: function() {
    wx.showToast({
      title: '报告已保存',
      icon: 'success'
    });
  },
  
  restartTest: function() {
    // 清空数据
    const app = getApp();
    app.globalData.patientInfo = null;
    app.globalData.testResults = {};
    
    wx.navigateTo({
      url: '/pages/index/index'
    });
  },
  
  backToHome: function() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
});