Page({
  data: {
    questions: [
      { 
        question: '今天是星期几？', 
        answer: '',
        correctAnswer: '' // 可以根据实际日期动态计算
      },
      { 
        question: '现在是哪个月份？', 
        answer: '',
        correctAnswer: ''
      },
      { 
        question: '今年是哪一年？', 
        answer: '',
        correctAnswer: ''
      },
      { 
        question: '你现在在什么地方？', 
        answer: '',
        correctAnswer: '医院' // 可以根据实际情况设置
      },
      { 
        question: '我们在哪个城市？', 
        answer: '',
        correctAnswer: ''
      }
    ],
    answeredCount: 0
  },
  
  onLoad: function() {
    // 设置当前日期信息作为正确答案参考
    this.setCurrentDateInfo();
  },
  
  setCurrentDateInfo: function() {
    const now = new Date();
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    
    const questions = this.data.questions.map((q, index) => {
      let correctAnswer = '';
      switch(index) {
        case 0:
          correctAnswer = weekdays[now.getDay()];
          break;
        case 1:
          correctAnswer = months[now.getMonth()];
          break;
        case 2:
          correctAnswer = now.getFullYear().toString();
          break;
        case 3:
          correctAnswer = '医院'; // 可根据实际情况调整
          break;
        case 4:
          correctAnswer = '城市名称'; // 可根据实际情况调整
          break;
      }
      return { ...q, correctAnswer };
    });
    
    this.setData({ questions });
  },
  
  onAnswerInput: function(e) {
    const index = e.currentTarget.dataset.index;
    const value = e.detail.value;
    
    const questions = this.data.questions.map((q, i) => {
      if (i === index) {
        return { ...q, answer: value };
      }
      return q;
    });
    
    // 计算已回答的问题数量
    const answeredCount = questions.filter(q => q.answer.trim() !== '').length;
    
    this.setData({ 
      questions,
      answeredCount 
    });
  },
  
  goToNextTest: function() {
    // 计算得分
    const score = this.calculateScore();
    const totalQuestions = this.data.questions.length;
    
    // 检查是否所有问题都已回答
    if (this.data.answeredCount < totalQuestions) {
      wx.showModal({
        title: '提示',
        content: `您还有 ${totalQuestions - this.data.answeredCount} 个问题未回答，确定要继续吗？`,
        confirmText: '继续',
        cancelText: '再检查一下',
        success: (res) => {
          if (res.confirm) {
            this.navigateToNextPage(score);
          }
        }
      });
    } else {
      this.navigateToNextPage(score);
    }
  },
  
  calculateScore: function() {
    // 简化的评分逻辑：有回答就给1分
    // 实际应用中可以根据正确答案进行更精确的评分
    let score = 0;
    this.data.questions.forEach(q => {
      if (q.answer && q.answer.trim() !== '') {
        score += 1;
      }
    });
    return score;
  },
  
  navigateToNextPage: function(score) {
    // 保存结果
    const app = getApp();
    app.globalData.testResults.orientation = {
      score: score,
      total: this.data.questions.length,
      answers: this.data.questions,
      answeredCount: this.data.answeredCount
    };
    
    console.log('定向力测试结果:', app.globalData.testResults.orientation);
    
    // 显示完成提示
    wx.showToast({
      title: `已完成 ${this.data.answeredCount}/${this.data.questions.length}`,
      icon: 'success',
      duration: 1500
    });
    
    // 跳转到画钟测试
    setTimeout(() => {
      wx.navigateTo({
        url: '/pages/clock/clock'
      });
    }, 1600);
  },
  
  onReady: function() {
    // 页面渲染完成
    console.log('定向力测试页面加载完成');
  },
  
  onShow: function() {
    // 页面显示
    console.log('定向力测试页面显示');
  }
});