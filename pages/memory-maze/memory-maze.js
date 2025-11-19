Page({
  data: {
    patterns: ['🔺', '🔵', '⭐', '❤️', '♦️', '♣️'],
    currentLevel: 1,
    sequence: [],
    userInput: [],
    showPatterns: false,
    isPlaying: false,
    score: 0,
    maxLevel: 1
  },

  onLoad() {
    wx.setNavigationBarTitle({
      title: '记忆迷宫'
    });
  },

  startGame() {
    this.setData({
      currentLevel: 1,
      score: 0,
      maxLevel: 1,
      isPlaying: true
    });
    this.startLevel();
  },

  startLevel() {
    const sequenceLength = this.data.currentLevel + 2;
    const sequence = [];
    
    for (let i = 0; i < sequenceLength; i++) {
      const randomIndex = Math.floor(Math.random() * this.data.patterns.length);
      sequence.push(this.data.patterns[randomIndex]);
    }
    
    this.setData({
      sequence,
      userInput: [],
      showPatterns: true
    });
    
    setTimeout(() => {
      this.setData({ showPatterns: false });
    }, sequenceLength * 1000);
  },

  onPatternSelect(e) {
    if (!this.data.isPlaying || this.data.showPatterns) return;
    
    const pattern = e.currentTarget.dataset.pattern;
    const userInput = this.data.userInput.concat([pattern]);
    
    this.setData({ userInput });
    
    if (userInput.length === this.data.sequence.length) {
      this.checkAnswer();
    }
  },

  checkAnswer() {
    const isCorrect = this.data.sequence.every((pattern, index) => 
      pattern === this.data.userInput[index]
    );
    
    if (isCorrect) {
      const levelScore = this.data.currentLevel * 20;
      this.setData({
        score: this.data.score + levelScore,
        maxLevel: Math.max(this.data.maxLevel, this.data.currentLevel)
      });
      
      if (this.data.currentLevel < 3) {
        wx.showToast({
          title: `第${this.data.currentLevel}关通过`,
          icon: 'success'
        });
        
        setTimeout(() => {
          this.setData({ currentLevel: this.data.currentLevel + 1 });
          this.startLevel();
        }, 1000);
      } else {
        this.endGame(true);
      }
    } else {
      this.endGame(false);
    }
  },

  endGame(success) {
    this.setData({ isPlaying: false });
    
    if (success) {
      wx.showModal({
        title: '恭喜！',
        content: `你成功通过了所有关卡！\n最终得分：${this.data.score}`,
        confirmText: '查看结果',
        showCancel: false,
        success: (res) => {
          if (res.confirm) {
            this.saveScore();
            // 跳转到结局页面
            wx.redirectTo({
              url: '/pages/extended-result/extended-result'
            });
          }
        }
      });
    } else {
      wx.showModal({
        title: '挑战结束',
        content: `很遗憾，记忆错误。\n最终得分：${this.data.score}`,
        confirmText: '查看结果',
        showCancel: false,
        success: (res) => {
          if (res.confirm) {
            this.saveScore();
            // 跳转到结局页面
            wx.redirectTo({
              url: '/pages/extended-result/extended-result'
            });
          }
        }
      });
    }
  },
  saveScore() {
    const testResults = wx.getStorageSync('testResults') || {};
    testResults.memoryMaze = {
      score: this.data.score,
      total: 180,
      maxLevel: this.data.maxLevel,
      time: new Date().toISOString()
    };
    
    wx.setStorageSync('testResults', testResults);
  }
});