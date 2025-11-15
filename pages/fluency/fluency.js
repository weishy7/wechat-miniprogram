Page({
  data: {
    timeLeft: 60,
    isTesting: false,
    testCompleted: false,
    animals: [],
    currentAnimal: '',
    timer: null
  },
  
  startTest: function() {
    this.setData({
      isTesting: true,
      timeLeft: 60,
      animals: [],
      testCompleted: false,
      currentAnimal: ''
    });
    
    // 开始倒计时
    this.data.timer = setInterval(() => {
      const timeLeft = this.data.timeLeft - 1;
      this.setData({ timeLeft });
      
      if (timeLeft <= 0) {
        this.endTest();
      }
    }, 1000);
  },
  
  onAnimalInput: function(e) {
    this.setData({
      currentAnimal: e.detail.value
    });
  },
  
  addAnimal: function(e) {
    if (!this.data.isTesting) return;
    
    let animal = this.data.currentAnimal.trim();
    if (!animal) return;
    
    // 检查是否重复
    if (this.data.animals.includes(animal)) {
      wx.showToast({
        title: '不能重复',
        icon: 'none'
      });
      return;
    }
    
    const animals = [...this.data.animals, animal];
    this.setData({ 
      animals,
      currentAnimal: ''
    });
  },
  
  endTest: function() {
    clearInterval(this.data.timer);
    this.setData({
      isTesting: false,
      testCompleted: true
    });
    
    // 保存结果
    const app = getApp();
    app.globalData.testResults.fluency = {
      count: this.data.animals.length,
      animals: this.data.animals
    };
    
    console.log('语义流畅性测试结果:', app.globalData.testResults.fluency);
  },
  
  goToNextTest: function() {
    if (!this.data.testCompleted) return;
    
    wx.navigateTo({
      url: '/pages/digits/digits'
    });
  },
  
  onUnload: function() {
    // 清理定时器
    if (this.data.timer) {
      clearInterval(this.data.timer);
    }
  }
});