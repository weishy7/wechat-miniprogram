Page({
  data: {
    items: [
      { id: 1, type: 'fruit', category: 'food', image: '🍎', color: 'red' },
      { id: 2, type: 'animal', category: 'living', image: '🐶', color: 'brown' },
      { id: 3, type: 'vehicle', category: 'object', image: '🚗', color: 'blue' },
      { id: 4, type: 'fruit', category: 'food', image: '🍌', color: 'yellow' },
      { id: 5, type: 'animal', category: 'living', image: '🐱', color: 'orange' }
    ],
    categories: [
      { name: 'type', label: '按类型分类', options: ['水果', '动物', '交通工具'] },
      { name: 'category', label: '按类别分类', options: ['食物', '生物', '物品'] },
      { name: 'color', label: '按颜色分类', options: ['红色', '黄色', '蓝色', '棕色', '橙色'] }
    ],
    currentRule: 'type',
    currentOptions: [],
    score: 0,
    gameTime: 60,  // 改为60秒
    isPlaying: false,
    timer: null,
    currentItem: { image: '' },
    correctCount: 0,
    totalCount: 0,
    ruleChanges: 0
  },

  onLoad() {
    wx.setNavigationBarTitle({
      title: '执行功能测试'
    });
    this.updateCurrentOptions();
  },

  startGame() {
    this.setData({
      score: 0,
      gameTime: 60,
      isPlaying: true,
      currentRule: 'type',
      correctCount: 0,
      totalCount: 0,
      ruleChanges: 0
    });

    this.updateCurrentOptions();
    this.generateNewItem();
    this.startCountdown();
    this.scheduleRuleChange();
  },

  generateNewItem() {
    const randomIndex = Math.floor(Math.random() * this.data.items.length);
    this.setData({ currentItem: this.data.items[randomIndex] });
  },

  updateCurrentOptions() {
    const currentCategory = this.data.categories.find(cat => cat.name === this.data.currentRule);
    this.setData({
      currentOptions: currentCategory ? currentCategory.options : []
    });
  },

  onCategorySelect(e) {
    if (!this.data.isPlaying) return;

    const selectedCategory = e.currentTarget.dataset.category;
    const isCorrect = this.checkClassification(selectedCategory);
    
    this.setData({ totalCount: this.data.totalCount + 1 });
    
    if (isCorrect) {
      this.setData({ 
        score: this.data.score + 10,
        correctCount: this.data.correctCount + 1
      });
      wx.vibrateShort();
      wx.showToast({
        title: '正确！',
        icon: 'success',
        duration: 500
      });
    } else {
      wx.showToast({
        title: '错误',
        icon: 'none',
        duration: 500
      });
    }

    this.generateNewItem();
  },

  checkClassification(selectedCategory) {
    const item = this.data.currentItem;
    if (!item) return false;

    switch (this.data.currentRule) {
      case 'type':
        const typeMap = { 'fruit': '水果', 'animal': '动物', 'vehicle': '交通工具' };
        return typeMap[item.type] === selectedCategory;
      case 'category':
        const categoryMap = { 'food': '食物', 'living': '生物', 'object': '物品' };
        return categoryMap[item.category] === selectedCategory;
      case 'color':
        const colorMap = { 'red': '红色', 'yellow': '黄色', 'blue': '蓝色', 'brown': '棕色', 'orange': '橙色' };
        return colorMap[item.color] === selectedCategory;
      default:
        return false;
    }
  },

  changeRule() {
    const rules = ['type', 'category', 'color'];
    const currentIndex = rules.indexOf(this.data.currentRule);
    const nextRule = rules[(currentIndex + 1) % rules.length];
    
    this.setData({ 
      currentRule: nextRule,
      ruleChanges: this.data.ruleChanges + 1
    });
    
    this.updateCurrentOptions();
    
    wx.showModal({
      title: '规则改变！',
      content: `新的分类规则：${this.getRuleLabel(nextRule)}`,
      showCancel: false,
      confirmText: '明白了'
    });
  },

  scheduleRuleChange() {
    // 每20秒改变一次规则
    setTimeout(() => {
      if (this.data.isPlaying && this.data.gameTime > 20) {
        this.changeRule();
        this.scheduleRuleChange();
      }
    }, 20000);
  },

  getRuleLabel(rule) {
    const labelMap = {
      'type': '按类型分类',
      'category': '按类别分类', 
      'color': '按颜色分类'
    }
    return labelMap[rule];
  },

  startCountdown() {
    this.data.timer = setInterval(() => {
      let timeLeft = this.data.gameTime - 1;
      this.setData({ gameTime: timeLeft });
      
      if (timeLeft <= 0) {
        this.endGame();
      }
    }, 1000);
  },

  endGame() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
    }
    this.setData({ isPlaying: false });

    const accuracy = this.data.totalCount > 0 
      ? Math.round((this.data.correctCount / this.data.totalCount) * 100)
      : 0;

    this.saveScore(accuracy);

    // 直接跳转到记忆力测试，不显示弹窗
    wx.redirectTo({
      url: '/pages/memory-maze/memory-maze'
    });
  },

  saveScore(accuracy) {
    const testResults = wx.getStorageSync('testResults') || {};
    testResults.executiveVolcano = {
      score: this.data.score,
      total: 300,
      accuracy: accuracy,
      correctCount: this.data.correctCount,
      totalCount: this.data.totalCount,
      ruleChanges: this.data.ruleChanges,
      time: new Date().toISOString()
    };
    
    wx.setStorageSync('testResults', testResults);
  },

  onUnload() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
    }
  }
});