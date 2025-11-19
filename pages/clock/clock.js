Page({
  data: {
    drawing: false,
    lastX: 0,
    lastY: 0,
    score: 0,
    maxScore: 4,
    showScoringGuide: false,
    scoreDetails: {
      circle: 0,
      numbers: 0,
      order: 0,
      hands: 0
    },
    isCompleted: false
  },
  
  onLoad: function() {
    // 初始化canvas上下文
    this.ctx = wx.createCanvasContext('clockCanvas', this);
    this.ctx.setStrokeStyle('#000000');
    this.ctx.setLineWidth(4);
    this.ctx.setLineCap('round');
    this.ctx.setLineJoin('round');
    
    // 初始化评分
    this.initScoring();
  },
  
  onReady: function() {
    // 获取canvas信息
    const query = wx.createSelectorQuery();
    query.select('.clock-canvas').boundingClientRect((rect) => {
      this.canvasWidth = rect.width;
      this.canvasHeight = rect.height;
      this.canvasCenterX = this.canvasWidth / 2;
      this.canvasCenterY = this.canvasHeight / 2;
    }).exec();
  },
  
  // 初始化评分系统
  initScoring: function() {
    this.setData({
      score: 0,
      showScoringGuide: false,
      isCompleted: false,
      scoreDetails: {
        circle: 0,
        numbers: 0,
        order: 0,
        hands: 0
      }
    });
  },
  
  handleTouchStart: function(e) {
    this.setData({ 
      drawing: true,
      showScoringGuide: false
    });
    const touch = e.touches[0];
    const x = touch.x;
    const y = touch.y;
    
    this.data.lastX = x;
    this.data.lastY = y;
    
    this.ctx.moveTo(x, y);
    this.ctx.stroke();
    this.ctx.draw(true);
  },
  
  handleTouchMove: function(e) {
    if (!this.data.drawing) return;
    
    const touch = e.touches[0];
    const x = touch.x;
    const y = touch.y;
    
    this.ctx.moveTo(this.data.lastX, this.data.lastY);
    this.ctx.lineTo(x, y);
    this.ctx.stroke();
    this.ctx.draw(true);
    
    this.data.lastX = x;
    this.data.lastY = y;
  },
  
  handleTouchEnd: function() {
    this.setData({ drawing: false });
  },
  
  clearCanvas: function() {
    this.ctx.clearRect(0, 0, 600, 500);
    this.ctx.draw(true);
    this.initScoring();
  },
  
  // 手动评分函数
  manualScore: function() {
    const that = this;
    
    wx.showModal({
      title: '画钟测试评分',
      content: '请根据标准进行评分',
      confirmText: '开始评分',
      success: function(res) {
        if (res.confirm) {
          that.performDetailedScoring();
        }
      }
    });
  },
  
  // 详细的评分流程
  performDetailedScoring: function() {
    const that = this;
    const scoreDetails = { circle: 0, numbers: 0, order: 0, hands: 0 };
    
    // 第一步：评估圆形轮廓
    wx.showModal({
      title: '1. 圆形轮廓评估',
      content: '钟面是否基本完整、闭合？\n\n是：得1分\n否：得0分',
      confirmText: '是(1分)',
      cancelText: '否(0分)',
      success: function(res) {
        scoreDetails.circle = res.confirm ? 1 : 0;
        
        // 第二步：评估数字数量
        wx.showModal({
          title: '2. 数字数量评估',
          content: '是否标出了1-12所有数字？\n\n是：得1分\n否：得0分',
          confirmText: '是(1分)',
          cancelText: '否(0分)',
          success: function(res) {
            scoreDetails.numbers = res.confirm ? 1 : 0;
            
            // 第三步：评估数字顺序
            wx.showModal({
              title: '3. 数字顺序评估',
              content: '数字顺序是否正确？\n12个数字位置基本正确\n\n是：得1分\n否：得0分',
              confirmText: '是(1分)',
              cancelText: '否(0分)',
              success: function(res) {
                scoreDetails.order = res.confirm ? 1 : 0;
                
                // 第四步：评估指针
                wx.showModal({
                  title: '4. 指针评估',
                  content: '是否画出11点10分的位置？\n时针在11和12之间\n分针指向2\n\n是：得1分\n否：得0分',
                  confirmText: '是(1分)',
                  cancelText: '否(0分)',
                  success: function(res) {
                    scoreDetails.hands = res.confirm ? 1 : 0;
                    
                    // 计算总分
                    const totalScore = scoreDetails.circle + scoreDetails.numbers + scoreDetails.order + scoreDetails.hands;
                    
                    that.setData({
                      scoreDetails: scoreDetails,
                      score: totalScore,
                      isCompleted: true
                    });
                    
                    // 保存结果
                    that.saveResult(totalScore, scoreDetails);
                    
                    // 跳转到语义流畅性测试
                    wx.redirectTo({
                      url: '/pages/fluency/fluency'
                    });
                  }
                });
              }
            });
          }
        });
      }
    });
  },
  
  // 保存结果
  saveResult: function(score, scoreDetails) {
    const testResults = wx.getStorageSync('testResults') || {};
    testResults.clock = {
      score: score,
      total: 4,
      scoreDetails: scoreDetails,
      time: new Date().toISOString()
    };
    
    wx.setStorageSync('testResults', testResults);
  },
  
  // 重新绘制
  redraw: function() {
    this.clearCanvas();
    this.setData({ isCompleted: false });
  }
});