// pages/result/result.js
Page({
  data: {
    totalScore: 0,
    baseTestsCompleted: false
  },

  onLoad() {
    this.calculateTotalScore();
  },

  calculateTotalScore() {
    const testResults = wx.getStorageSync('testResults') || {};
    
    // 检查基础测试是否完成
    const requiredTests = ['orientation', 'clock', 'fluency', 'digits', 'ignore'];
    const baseTestsCompleted = requiredTests.every(test => testResults[test]);
    
    // 计算总分
    let totalScore = 0;
    
    if (testResults.orientation) {
      totalScore += testResults.orientation.score || 0;
    }
    if (testResults.clock) {
      totalScore += testResults.clock.score || 0;
    }
    if (testResults.fluency) {
      // 流畅性测试：最多20分
      totalScore += Math.min(testResults.fluency.count || 0, 20);
    }
    if (testResults.digits) {
      totalScore += testResults.digits.score || 0;
    }
    if (testResults.ignore) {
      totalScore += testResults.ignore.finalResult === '阴性' ? 1 : 0;
    }
    
    this.setData({
      totalScore,
      baseTestsCompleted
    });
  },

  // 跳转到连线测试A部分
  goToTrailMakingA() {
    wx.redirectTo({
      url: '/pages/trail-making-test/trail-making-test?type=A'
    });
  },

  // 跳转到连线测试B部分
  goToTrailMakingB() {
    wx.redirectTo({
      url: '/pages/trail-making-test/trail-making-test?type=B'
    });
  },

  // 返回首页
  backToHome() {
    wx.redirectTo({
      url: '/pages/index/index'
    });
  }
});