Page({
  data: {
    defaultDate: '',
    gender: ''
  },
  
  onLoad: function() {
    // 设置默认日期为今天
    const today = new Date();
    const dateStr = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;
    this.setData({
      defaultDate: dateStr
    });
  },
  
  onGenderChange: function(e) {
    this.setData({
      gender: e.detail.value
    });
  },
  
  formSubmit: function(e) {
    const formData = e.detail.value;
    
    // 简单验证
    if (!formData.name || !formData.age) {
      wx.showToast({
        title: '请填写姓名和年龄',
        icon: 'none'
      });
      return;
    }
    
    // 存储到全局数据
    const app = getApp();
    app.globalData.patientInfo = {
      ...formData,
      gender: this.data.gender
    };
    app.globalData.testResults = {};
    
    console.log('患者信息:', app.globalData.patientInfo);
    
    // 跳转到第一个测试页面
    wx.navigateTo({
      url: '/pages/orientation/orientation'
    });
  }
});