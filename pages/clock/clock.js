Page({
  data: {
    drawing: false,
    lastX: 0,
    lastY: 0
  },
  
  onLoad: function() {
    // 初始化canvas上下文
    this.ctx = wx.createCanvasContext('clockCanvas', this);
    this.ctx.setStrokeStyle('#000000');
    this.ctx.setLineWidth(3);
    this.ctx.setLineCap('round');
  },
  
  onReady: function() {
    // 获取canvas信息
    wx.createSelectorQuery().select('.drawing-canvas').boundingClientRect((rect) => {
      this.canvasWidth = rect.width;
      this.canvasHeight = rect.height;
    }).exec();
  },
  
  handleTouchStart: function(e) {
    this.setData({ drawing: true });
    const { x, y } = e.touches[0];
    this.data.lastX = x;
    this.data.lastY = y;
    
    this.ctx.moveTo(x, y);
    this.ctx.stroke();
    this.ctx.draw(true);
  },
  
  handleTouchMove: function(e) {
    if (!this.data.drawing) return;
    
    const { x, y } = e.touches[0];
    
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
    this.ctx.clearRect(0, 0, 600, 600);
    this.ctx.draw(true);
  },
  
  saveDrawing: function() {
    // 保存画钟结果
    const app = getApp();
    app.globalData.testResults.clock = {
      score: 3, // 临时分数
      total: 4
    };
    
    console.log('画钟测试结果:', app.globalData.testResults.clock);
    
    // 跳转到下一个测试
    wx.navigateTo({
      url: '/pages/fluency/fluency'
    });
  }
});