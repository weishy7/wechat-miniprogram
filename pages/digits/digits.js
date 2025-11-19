Page({
  data: {
    // 顺背测试序列
    forwardSequences: [
      [3, 7],
      [4, 2, 8],
      [5, 9, 1, 6],
      [7, 2, 8, 3, 5],
      [4, 1, 9, 6, 2, 8],
      [3, 8, 2, 7, 5, 1, 4]
    ],
    // 倒背测试序列
    backwardSequences: [
      [2, 5],
      [3, 8, 6],
      [4, 1, 7, 9],
      [5, 2, 9, 6, 3]
    ],
    currentTestType: 'forward', // 从顺背开始
    currentSequence: 0,
    currentAttempt: 1,
    showSequence: false,
    userInput: "",
    forwardScore: 0,
    backwardScore: 0,
    maxForwardDigits: 0,
    maxBackwardDigits: 0,
    isPlaying: false,
    isInputFocused: false,
    testCompleted: false,
    isChecking: false
  },

  onLoad: function() {
    console.log('数字广度测试页面加载');
  },

  startTest: function() {
    this.setData({
      currentTestType: 'forward',
      currentSequence: 0,
      currentAttempt: 1,
      forwardScore: 0,
      backwardScore: 0,
      maxForwardDigits: 0,
      maxBackwardDigits: 0,
      isPlaying: true,
      testCompleted: false,
      userInput: "",
      isChecking: false
    });
    this.showNextSequence();
  },

  showNextSequence: function() {
    const currentSequences = this.getCurrentSequences();
    
    // 确保当前序列索引有效
    if (this.data.currentSequence >= currentSequences.length) {
      this.completeCurrentTestType();
      return;
    }

    this.setData({
      showSequence: true,
      userInput: "",
      isInputFocused: false
    });

    // 显示序列2秒后隐藏
    setTimeout(() => {
      this.setData({ 
        showSequence: false,
        isInputFocused: true
      });
    }, 2000);
  },

  getCurrentSequences() {
    return this.data.currentTestType === 'forward' ? 
           this.data.forwardSequences : 
           this.data.backwardSequences;
  },

  onInputChange: function(e) {
    if (this.data.isChecking) return;
    
    // 只允许输入数字
    const value = e.detail.value.replace(/[^\d]/g, '');
    this.setData({ userInput: value });
  },

  onSubmit: function() {
    if (this.data.isChecking) return;
    
    if (!this.data.userInput) {
      wx.showToast({
        title: '请输入数字',
        icon: 'none'
      });
      return;
    }

    this.setData({ isChecking: true });

    // 将输入字符串转换为数字数组
    const userInputArray = this.data.userInput.split('').map(Number);
    this.checkAnswer(userInputArray);
  },

  checkAnswer: function(userInputArray) {
    const currentSequences = this.getCurrentSequences();
    const currentSeq = currentSequences[this.data.currentSequence];
    
    let isCorrect;
    if (this.data.currentTestType === 'forward') {
      // 顺背：按原顺序输入
      isCorrect = userInputArray.length === currentSeq.length && 
                 userInputArray.every((num, index) => num === currentSeq[index]);
    } else {
      // 倒背：按倒序输入
      const reversedSeq = [...currentSeq].reverse();
      isCorrect = userInputArray.length === reversedSeq.length && 
                 userInputArray.every((num, index) => num === reversedSeq[index]);
    }
    
    if (isCorrect) {
      // 回答正确
      if (this.data.currentTestType === 'forward') {
        this.setData({
          forwardScore: this.data.forwardScore + 1,
          maxForwardDigits: Math.max(this.data.maxForwardDigits, currentSeq.length)
        });
      } else {
        this.setData({
          backwardScore: this.data.backwardScore + 1,
          maxBackwardDigits: Math.max(this.data.maxBackwardDigits, currentSeq.length)
        });
      }
      
      this.setData({ 
        currentAttempt: 1,
        isChecking: false
      });
      
      // 检查是否还有下一个序列
      if (this.data.currentSequence < currentSequences.length - 1) {
        this.setData({ currentSequence: this.data.currentSequence + 1 });
        setTimeout(() => this.showNextSequence(), 1000);
      } else {
        // 当前测试类型完成
        this.completeCurrentTestType();
      }
    } else {
      // 回答错误
      if (this.data.currentAttempt === 1) {
        // 第一次尝试失败，给第二次机会
        this.setData({ 
          currentAttempt: 2,
          userInput: "",
          isChecking: false
        });
        
        // 重新显示序列
        setTimeout(() => {
          this.showNextSequence();
        }, 500);
      } else {
        // 第二次尝试也失败，当前测试类型结束
        this.setData({ isChecking: false });
        this.completeCurrentTestType();
      }
    }
  },

  completeCurrentTestType: function() {
    if (this.data.currentTestType === 'forward') {
      // 顺背测试完成，开始倒背测试
      wx.showToast({
        title: '顺背测试完成，开始倒背测试',
        icon: 'success',
        duration: 1500
      });
      
      setTimeout(() => {
        this.setData({
          currentTestType: 'backward',
          currentSequence: 0,
          currentAttempt: 1,
          userInput: "",
          isChecking: false
        });
        
        // 直接显示倒背第一个序列
        setTimeout(() => {
          this.showNextSequence();
        }, 500);
      }, 1600);
    } else {
      // 倒背测试完成，结束整个测试
      this.endTest();
    }
  },

  endTest: function() {
    this.setData({ 
      isPlaying: false,
      testCompleted: true
    });
    this.saveResult();
    
    // 显示完成提示
    wx.showToast({
      title: '数字广度测试完成',
      icon: 'success',
      duration: 1500
    });
    
    // 延时跳转到忽略测试
    setTimeout(() => {
      wx.redirectTo({
        url: '/pages/ignore/ignore'
      });
    }, 1600);
  },

  saveResult: function() {
    const totalScore = this.data.forwardScore + this.data.backwardScore;
    
    const testResults = wx.getStorageSync('testResults') || {};
    testResults.digits = {
      score: totalScore,
      forwardScore: this.data.forwardScore,
      backwardScore: this.data.backwardScore,
      maxForwardDigits: this.data.maxForwardDigits,
      maxBackwardDigits: this.data.maxBackwardDigits,
      totalForward: this.data.forwardSequences.length,
      totalBackward: this.data.backwardSequences.length,
      time: new Date().toISOString()
    };
    
    wx.setStorageSync('testResults', testResults);
  },

  // 清空输入
  clearInput: function() {
    if (this.data.isChecking) return;
    this.setData({ userInput: "" });
  },

  onInputFocus: function() {
    this.setData({ isInputFocused: true });
  },

  onInputBlur: function() {
    this.setData({ isInputFocused: false });
  }
})