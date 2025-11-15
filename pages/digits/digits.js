Page({
  data: {
    tasks: [
      // 每个任务包含顺背和倒背使用相同的数字序列
      { digits: [6, 9, 4], instruction: '请记住这些数字' },
      { digits: [7, 2, 8, 6], instruction: '请记住这些数字' },
      { digits: [7, 5, 8, 3, 6], instruction: '请记住这些数字' },
      { digits: [3, 9, 2, 4, 8, 7], instruction: '请记住这些数字' },
      { digits: [5, 8, 1, 9, 3, 7, 4], instruction: '请记住这些数字' },
      { digits: [4, 7, 2, 9, 1, 6, 8, 3], instruction: '请记住这些数字' }
    ],
    currentTaskIndex: 0,
    currentPhase: 'forward', // 'forward' 或 'backward'
    currentAttempt: 1, // 当前尝试次数 (1或2)
    forwardScore: 0,
    backwardScore: 0,
    userInput: '',
    showInput: false,
    showResult: false,
    showStart: true,
    isCorrect: false,
    countdown: 3,
    countdownTimer: null,
    correctAnswerDisplay: '',
    autoNextTimer: null // 自动跳转定时器
  },
  
  onLoad: function() {
    console.log('数字广度测试页面加载');
  },
  
  startTest: function() {
    this.setData({
      showStart: false,
      showInput: false,
      showResult: false,
      currentAttempt: 1,
      currentPhase: 'forward'
    });
    this.showCurrentTask();
  },
  
  showCurrentTask: function() {
    const task = this.data.tasks[this.data.currentTaskIndex];
    this.setData({
      currentTask: task,
      showInput: false,
      showResult: false,
      userInput: '',
      countdown: 3
    });
    
    // 开始倒计时
    this.data.countdownTimer = setInterval(() => {
      const countdown = this.data.countdown - 1;
      this.setData({ countdown });
      
      if (countdown <= 0) {
        clearInterval(this.data.countdownTimer);
        this.showInputSection();
      }
    }, 1000);
  },
  
  showInputSection: function() {
    this.setData({
      showInput: true
    });
  },
  
  onInputChange: function(e) {
    // 只允许输入数字和空格
    const value = e.detail.value.replace(/[^\d\s]/g, '');
    this.setData({ userInput: value });
  },
  
  submitAnswer: function() {
    if (!this.data.userInput.trim()) {
      wx.showToast({
        title: '请输入答案',
        icon: 'none'
      });
      return;
    }
    
    const task = this.data.tasks[this.data.currentTaskIndex];
    const userAnswer = this.data.userInput.replace(/\s/g, '');
    let correctAnswer;
    
    // 根据当前阶段确定正确答案
    if (this.data.currentPhase === 'forward') {
      correctAnswer = task.digits.join('');
    } else {
      // 倒背阶段，正确答案是数字序列的反转
      correctAnswer = [...task.digits].reverse().join('');
    }
    
    const isCorrect = userAnswer === correctAnswer;
    
    // 更新分数
    if (isCorrect) {
      if (this.data.currentPhase === 'forward') {
        this.setData({ forwardScore: this.data.forwardScore + 1 });
      } else {
        this.setData({ backwardScore: this.data.backwardScore + 1 });
      }
    }
    
    // 显示正确答案
    let correctDisplay;
    if (this.data.currentPhase === 'forward') {
      correctDisplay = task.digits.join(' ');
    } else {
      correctDisplay = [...task.digits].reverse().join(' ');
    }
    
    this.setData({
      showInput: false,
      showResult: true,
      isCorrect: isCorrect,
      correctAnswerDisplay: correctDisplay
    });
    
    // 保存当前结果
    this.savePartialResult();
    
    // 根据情况设置自动跳转
    this.handleAutoNavigation(isCorrect);
  },
  
  handleAutoNavigation: function(isCorrect) {
    // 清除之前的定时器
    if (this.data.autoNextTimer) {
      clearTimeout(this.data.autoNextTimer);
    }
    
    if (this.data.currentPhase === 'forward') {
      // 顺背阶段
      if (isCorrect) {
        // 顺背正确，自动进入倒背测试
        this.setAutoNextTimer(() => {
          this.switchToBackwardPhase();
        });
      } else if (this.data.currentAttempt >= 2) {
        // 顺背第二次尝试错误，自动进入忽略测试
        this.setAutoNextTimer(() => {
          this.goToNextTest();
        });
      }
      // 顺背第一次尝试错误，不设置自动跳转，等待用户手动操作
    } else {
      // 倒背阶段，无论对错都自动进入忽略测试
      this.setAutoNextTimer(() => {
        this.goToNextTest();
      });
    }
  },
  
  setAutoNextTimer: function(callback) {
    const autoNextTimer = setTimeout(() => {
      callback();
    }, 2000);
    
    this.setData({ autoNextTimer });
  },
  
  switchToBackwardPhase: function() {
    this.setData({
      currentPhase: 'backward',
      currentAttempt: 1,
      showResult: false
    });
    this.showCurrentTask();
  },
  
  handleNextAction: function() {
    if (this.data.currentPhase === 'forward') {
      if (this.data.isCorrect) {
        // 顺背正确，切换到倒背阶段
        this.switchToBackwardPhase();
      } else {
        if (this.data.currentAttempt < 2) {
          // 顺背第一次尝试错误，进行第二次尝试
          this.setData({
            showResult: false,
            currentAttempt: this.data.currentAttempt + 1
          });
          this.showCurrentTask(); // 重新显示数字
        } else {
          // 顺背第二次尝试错误，进入忽略测试
          this.goToNextTest();
        }
      }
    } else {
      // 倒背阶段，无论对错都进入忽略测试
      this.goToNextTest();
    }
  },
  
  getNextButtonText: function() {
    if (this.data.currentPhase === 'forward') {
      if (this.data.isCorrect) {
        return '进入倒背测试';
      } else {
        if (this.data.currentAttempt < 2) {
          return '再次尝试';
        } else {
          return '进入忽略测试';
        }
      }
    } else {
      return '进入忽略测试';
    }
  },
  
  goToNextTest: function() {
    // 清除自动跳转定时器
    if (this.data.autoNextTimer) {
      clearTimeout(this.data.autoNextTimer);
      this.setData({ autoNextTimer: null });
    }
    
    // 保存最终结果
    const app = getApp();
    app.globalData.testResults.digits = {
      forwardScore: this.data.forwardScore,
      backwardScore: this.data.backwardScore,
      totalScore: this.data.forwardScore + this.data.backwardScore,
      completed: true
    };
    
    console.log('数字广度测试完成:', app.globalData.testResults.digits);
    
    // 跳转到忽略测试页面
    wx.navigateTo({
      url: '/pages/ignore/ignore' // 假设忽略测试页面的路径是 /pages/ignore/ignore
    });
  },
  
  savePartialResult: function() {
    const app = getApp();
    app.globalData.testResults.digits = {
      forwardScore: this.data.forwardScore,
      backwardScore: this.data.backwardScore,
      totalScore: this.data.forwardScore + this.data.backwardScore,
      currentTask: this.data.currentTaskIndex + 1,
      totalTasks: this.data.tasks.length,
      currentPhase: this.data.currentPhase
    };
  },
  
  onUnload: function() {
    // 清理定时器
    if (this.data.countdownTimer) {
      clearInterval(this.data.countdownTimer);
    }
    if (this.data.autoNextTimer) {
      clearTimeout(this.data.autoNextTimer);
    }
  },
  
  onReady: function() {
    console.log('数字广度测试页面准备完成');
  }
});