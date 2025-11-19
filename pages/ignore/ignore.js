Page({
  data: {
    lines: [
      { length: 500, id: 1 },
      { length: 450, id: 2 },
      { length: 400, id: 3 },
      { length: 350, id: 4 },
      { length: 300, id: 5 }
    ],
    currentLine: 0,
    userMarks: [],
    showResult: false,
    testCompleted: false,
    deviation: 0,
    behaviorObservation: {
      eatOneSide: false,
      readFromMiddle: false,
      ignoreBodySide: false,
      bumpIntoObjects: false
    },
    showBehaviorSection: false // 新增：控制行为观察显示
  },

  onLoad: function() {
    this.initCanvas();
  },

  initCanvas: function() {
    this.ctx = wx.createCanvasContext('lineCanvas', this);
    this.drawCurrentLine();
  },

  drawCurrentLine: function() {
    const line = this.data.lines[this.data.currentLine];
    const canvasWidth = 600;
    const canvasHeight = 400;
    
    // 计算直线起始位置，使其完全居中
    const startX = (canvasWidth - line.length) / 2;
    const centerY = canvasHeight / 2;
    
    // 清空画布
    this.ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // 绘制直线（黑色实线）- 水平居中，垂直居中
    this.ctx.setStrokeStyle('#000000');
    this.ctx.setLineWidth(3);
    this.ctx.beginPath();
    this.ctx.moveTo(startX, centerY);
    this.ctx.lineTo(startX + line.length, centerY);
    this.ctx.stroke();
    
    this.ctx.draw(true);
  },

  onCanvasTap: function(e) {
    if (this.data.testCompleted) return;
    
    const touch = e.touches[0];
    const x = touch.x;
    const y = touch.y;
    
    const line = this.data.lines[this.data.currentLine];
    const canvasWidth = 600;
    const canvasHeight = 400;
    const startX = (canvasWidth - line.length) / 2;
    const centerY = canvasHeight / 2;
    const trueCenterX = startX + line.length / 2;
    
    // 只处理在直线附近的点击（Y轴容差30px）
    if (Math.abs(y - centerY) > 30) {
      wx.showToast({
        title: '请在直线上点击',
        icon: 'none'
      });
      return;
    }
    
    // 计算偏离距离（像素）
    const deviation = x - trueCenterX;
    const absDeviation = Math.abs(deviation);
    
    // 重新绘制直线和用户标记
    this.ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // 绘制原始直线
    this.ctx.setStrokeStyle('#000000');
    this.ctx.setLineWidth(3);
    this.ctx.beginPath();
    this.ctx.moveTo(startX, centerY);
    this.ctx.lineTo(startX + line.length, centerY);
    this.ctx.stroke();
    
    // 绘制用户标记（红色垂直线）
    this.ctx.setStrokeStyle('#FF0000');
    this.ctx.setLineWidth(3);
    this.ctx.beginPath();
    this.ctx.moveTo(x, centerY - 25);
    this.ctx.lineTo(x, centerY + 25);
    this.ctx.stroke();
    
    // 绘制标记点
    this.ctx.setFillStyle('#FF0000');
    this.ctx.beginPath();
    this.ctx.arc(x, centerY, 6, 0, 2 * Math.PI);
    this.ctx.fill();
    
    this.ctx.draw(true);
    
    // 保存用户标记
    const userMarks = [...this.data.userMarks];
    userMarks[this.data.currentLine] = {
      x: x,
      deviation: deviation,
      absDeviation: absDeviation,
      deviationPercent: (absDeviation / (line.length / 2)) * 100,
      direction: deviation > 0 ? 'right' : 'left'
    };
    
    this.setData({
      userMarks: userMarks,
      deviation: absDeviation
    });
    
    // 自动进入下一题或结束测试
    setTimeout(() => {
      this.nextLine();
    }, 1500);
  },

  nextLine: function() {
    if (this.data.currentLine < this.data.lines.length - 1) {
      this.setData({
        currentLine: this.data.currentLine + 1
      });
      this.drawCurrentLine();
    } else {
      // 所有直线测试完成，显示行为观察部分
      this.setData({
        showBehaviorSection: true
      });
    }
  },

  onBehaviorChange: function(e) {
    const behavior = e.currentTarget.dataset.behavior;
    const behaviorObservation = {...this.data.behaviorObservation};
    behaviorObservation[behavior] = !behaviorObservation[behavior];
    
    this.setData({
      behaviorObservation: behaviorObservation
    });
  },

  // 完成测试（包括行为观察）
  completeTest: function() {
    // 计算平均偏离率
    const validMarks = this.data.userMarks.filter(mark => mark);
    const totalDeviation = validMarks.reduce((sum, mark) => {
      return sum + mark.deviationPercent;
    }, 0);
    const avgDeviation = totalDeviation / validMarks.length;
    
    // 判断结果（标准：偏离率 > 6.5% 视为异常）
    const finalResult = avgDeviation > 6.5 ? '阳性' : '阴性';
    
    this.setData({
      showResult: true,
      testCompleted: true,
      avgDeviation: avgDeviation.toFixed(1),
      finalResult: finalResult
    });
    
    this.saveResult(avgDeviation, finalResult);
    
    // 显示完成提示
    wx.showToast({
      title: '忽略测试完成',
      icon: 'success',
      duration: 1500
    });
    
    // 延时跳转到连线测试
    setTimeout(() => {
      wx.redirectTo({
        url: '/pages/trail-making-test/trail-making-test?type=A'
      });
    }, 1600);
  },

  saveResult: function(avgDeviation, finalResult) {
    const testResults = wx.getStorageSync('testResults') || {};
    testResults.ignore = {
      avgDeviation: avgDeviation,
      finalResult: finalResult,
      behaviorObservation: this.data.behaviorObservation,
      userMarks: this.data.userMarks,
      time: new Date().toISOString()
    };
    
    wx.setStorageSync('testResults', testResults);
  }
})