Page({
  data: {
    questions: [
      { 
        question: '今天是星期几？', 
        answer: '',
        correctAnswers: ['1','一','星期一', '周一', '星期1', '周1'],
        userAnswer: '',
        score: 0,
        isCorrect: false
      },
      { 
        question: '现在是哪个月份？', 
        answer: '',
        correctAnswers: ['11月', '11','十一','十一月'],
        userAnswer: '',
        score: 0,
        isCorrect: false
      },
      { 
        question: '今年是哪一年？', 
        answer: '',
        correctAnswers: ['2025', '25','二五','二零二五'],
        userAnswer: '',
        score: 0,
        isCorrect: false
      },
      { 
        question: '你现在在什么地方？', 
        answer: '',
        correctAnswers: ['医院', '门诊', '诊室', '医疗中心'],
        userAnswer: '',
        score: 0,
        isCorrect: false
      },
      { 
        question: '我们在哪个城市？', 
        answer: '',
        correctAnswers: ['连州', '连州市'],
        userAnswer: '',
        score: 0,
        isCorrect: false
      }
    ],
    answeredCount: 0,
    totalScore: 0,
    showScoreResult: false
  },
  
  onLoad: function() {
    console.log('定向力测试页面加载');
    this.logCorrectAnswers();
  },
  
  // 记录正确答案用于调试
  logCorrectAnswers: function() {
    console.log('预设正确答案:');
    this.data.questions.forEach((q, index) => {
      console.log(`问题${index + 1}: ${q.question}`);
      console.log(`正确答案: ${q.correctAnswers.join(', ')}`);
    });
  },
  
  onAnswerInput: function(e) {
    const index = e.currentTarget.dataset.index;
    const value = e.detail.value;
    
    const questions = this.data.questions.map((q, i) => {
      if (i === index) {
        return { 
          ...q, 
          answer: value,
          userAnswer: value // 保存用户原始答案
        };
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
    const scoreResult = this.calculateScore();
    const totalQuestions = this.data.questions.length;
    
    // 检查是否所有问题都已回答
    if (this.data.answeredCount < totalQuestions) {
      wx.showModal({
        title: '提示',
        content: `您还有 ${totalQuestions - this.data.answeredCount} 个问题未回答，确定要继续吗？`,
        confirmText: '继续',
        cancelText: '继续答题',
        success: (res) => {
          if (res.confirm) {
            this.showScoreResult(scoreResult);
          }
        }
      });
    } else {
      this.showScoreResult(scoreResult);
    }
  },
  
  calculateScore: function() {
    let totalScore = 0;
    const questions = this.data.questions.map(q => {
      let isCorrect = false;
      let score = 0;
      
      if (q.answer && q.answer.trim() !== '') {
        const userAnswer = this.normalizeAnswer(q.answer);
        const correctAnswers = q.correctAnswers.map(ca => this.normalizeAnswer(ca));
        
        // 检查用户答案是否匹配任一正确答案
        isCorrect = correctAnswers.some(correctAnswer => 
          this.isAnswerMatch(userAnswer, correctAnswer)
        );
        
        if (isCorrect) {
          score = 1;
          totalScore += 1;
        }
      }
      
      return {
        ...q,
        isCorrect: isCorrect,
        score: score
      };
    });
    
    return {
      questions: questions,
      totalScore: totalScore,
      totalQuestions: this.data.questions.length
    };
  },
  
  // 答案标准化处理
  normalizeAnswer: function(answer) {
    return answer
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '') // 移除所有空格
      .replace(/[。，,\.]/g, ''); // 移除标点符号
  },
  
  // 答案匹配逻辑
  isAnswerMatch: function(userAnswer, correctAnswer) {
    // 完全匹配
    if (userAnswer === correctAnswer) {
      return true;
    }
    
    // 包含匹配（对于较长的答案）
    if (userAnswer.includes(correctAnswer) || correctAnswer.includes(userAnswer)) {
      return true;
    }
    
    // 特殊处理：数字和中文数字的匹配
    const numberMap = {
      '1': '一', '2': '二', '3': '三', '4': '四', '5': '五', '6': '六', '7': '七', '8': '八', '9': '九', '0': '零',
      '一': '1', '二': '2', '三': '3', '四': '4', '五': '5', '六': '6', '七': '7', '八': '8', '九': '9', '零': '0'
    };
    
    let normalizedUser = userAnswer;
    let normalizedCorrect = correctAnswer;
    
    // 尝试转换数字格式
    Object.keys(numberMap).forEach(key => {
      normalizedUser = normalizedUser.replace(new RegExp(key, 'g'), numberMap[key]);
      normalizedCorrect = normalizedCorrect.replace(new RegExp(key, 'g'), numberMap[key]);
    });
    
    return normalizedUser === normalizedCorrect || 
           normalizedUser.includes(normalizedCorrect) || 
           normalizedCorrect.includes(normalizedUser);
  },
  
  showScoreResult: function(scoreResult) {
    this.setData({
      questions: scoreResult.questions,
      totalScore: scoreResult.totalScore,
      showScoreResult: true
    });
    
    // 保存结果
    this.saveResults(scoreResult);
  },
  
  saveResults: function(scoreResult) {
    const app = getApp();
    if (!app.globalData.testResults) {
      app.globalData.testResults = {};
    }
    
    app.globalData.testResults.orientation = {
      score: scoreResult.totalScore,
      total: scoreResult.totalQuestions,
      answeredCount: this.data.answeredCount,
      details: scoreResult.questions.map(q => ({
        question: q.question,
        userAnswer: q.userAnswer,
        correctAnswers: q.correctAnswers,
        isCorrect: q.isCorrect,
        score: q.score
      })),
      completed: true,
      timestamp: new Date().toISOString()
    };
    
    console.log('定向力测试结果:', app.globalData.testResults.orientation);
  },
  
  confirmAndContinue: function() {
    // 显示完成提示
    wx.showToast({
      title: `定向力测试完成`,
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
    console.log('定向力测试页面加载完成');
  }
});