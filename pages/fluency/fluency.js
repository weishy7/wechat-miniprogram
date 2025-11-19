Page({
  data: {
    testStarted: false,
    testFinished: false,
    timeLeft: 60,
    timer: null,
    animalList: [],
    currentAnimal: '',
    showTypingTip: false,
    hasTypingTip: false,
    invalidAnimals: [] // 记录无效的动物名称
  },

  onLoad: function() {
    console.log('语义流畅性测试页面加载');
  },

  // 动物名称验证列表（扩充版）
  animalDictionary: [
    // 哺乳动物
    '狗', '猫', '猪', '牛', '羊', '马', '兔', '鼠', '虎', '狮', '熊', '狼', '猴', '鹿', '象',
    '熊猫', '狐狸', '豹', '长颈鹿', '河马', '犀牛', '骆驼', '袋鼠', '考拉', '海豚', '鲸鱼',
    '蝙蝠', '松鼠', '刺猬', '浣熊', '水獭', '穿山甲', '树懒', '犰狳', '臭鼬', '獾', '麝牛',
    '牦牛', '羚羊', '斑马', '角马', '野猪', '豪猪', '鼹鼠', '土拨鼠', '仓鼠', '龙猫',
    '蜜獾', '鬣狗', '猎豹', '猞猁', '雪豹', '云豹', '金丝猴', '叶猴', '狐猴', '眼镜猴',
    '树袋熊', '鸭嘴兽', '针鼹', '负鼠', '袋熊', '袋獾', '儒艮', '海牛', '海象', '海狮',
    '海豹', '海狗', '抹香鲸', '虎鲸', '蓝鲸', '座头鲸', '白鲸', '一角鲸',
    
    // 鸟类
    '鸡', '鸭', '鹅', '鸟', '鹰', '鸽子', '麻雀', '乌鸦', '鹦鹉', '孔雀', '鸵鸟', '企鹅',
    '天鹅', '鹤', '鹈鹕', '猫头鹰', '啄木鸟', '燕子', '喜鹊', '画眉', '黄鹂', '翠鸟',
    '火烈鸟', '鸸鹋', '几维鸟', '犀鸟', '巨嘴鸟', '蜂鸟', '信天翁', '军舰鸟', '海鸥',
    '鹳', '鹬', '秧鸡', '杜鹃', '布谷鸟', '夜莺', '百灵鸟', '金丝雀', '八哥', '鹩哥',
    '伯劳', '戴胜', '佛法僧', '极乐鸟', '琴鸟', '园丁鸟',
    
    // 鱼类
    '鱼', '金鱼', '鲤鱼', '鲨鱼', '鲸鱼', '海豚', '章鱼', '乌贼', '海星', '海马', '海龟',
    '鳄鱼', '青蛙', '蝌蚪', '螃蟹', '虾', '龙虾', '贝类', '海螺', '小丑鱼', '神仙鱼',
    '剑鱼', '旗鱼', '金枪鱼', '三文鱼', '鳕鱼', '鲈鱼', '鲶鱼', '鳗鱼', '电鳗', '食人鱼',
    '翻车鱼', '河豚', '比目鱼', '石斑鱼', '龙鱼', '锦鲤', '孔雀鱼', '斗鱼', '接吻鱼',
    
    // 爬行动物和两栖动物
    '蛇', '蟒蛇', '蜥蜴', '壁虎', '鳄鱼', '乌龟', '鳖', '青蛙', '蟾蜍', '蝾螈',
    '变色龙', '鬣蜥', '巨蜥', '科莫多龙', '眼镜蛇', '蝮蛇', '竹叶青', '银环蛇',
    '响尾蛇', '树蛙', '雨蛙', '牛蛙', '娃娃鱼', '洞螈', '蚓螈',
    
    // 昆虫
    '蚂蚁', '蜜蜂', '蝴蝶', '蚊子', '苍蝇', '蜘蛛', '蟑螂', '蜻蜓', '蝉', '螳螂', '蟋蟀',
    '蚱蜢', '甲虫', '瓢虫', '萤火虫', '蚕', '蝎子', '蜈蚣', '马陆', '潮虫', '跳蚤',
    '虱子', '臭虫', '天牛', '金龟子', '象鼻虫', '竹节虫', '枯叶蝶', ' monarch蝶',
    '蛾子', '蚕蛾', '蚕宝宝', '蛞蝓', '蜗牛', '水蛭', '蚯蚓',
    
    // 其他水生生物
    '水母', '珊瑚', '海葵', '海胆', '海参', '藤壶', '牡蛎', '蛤蜊', '扇贝', '贻贝',
    '鲍鱼', '海鞘', '文昌鱼', '七鳃鳗', '盲鳗',
    
    // 其他
    '恐龙', '霸王龙', '剑龙', '三角龙', '翼龙', '雷龙', '腕龙', '梁龙', '禽龙'
  ],

  // 开始测试
  startTest: function() {
    this.setData({
      testStarted: true,
      testFinished: false,
      timeLeft: 60,
      animalList: [],
      currentAnimal: '',
      showTypingTip: false,
      hasTypingTip: false,
      invalidAnimals: []
    });

    // 开始倒计时
    this.startTimer();
  },

  // 开始倒计时
  startTimer: function() {
    this.data.timer = setInterval(() => {
      let timeLeft = this.data.timeLeft - 1;
      this.setData({ timeLeft });

      if (timeLeft <= 0) {
        this.finishTest();
      }
    }, 1000);
  },

  // 完成测试
  finishTest: function() {
    clearInterval(this.data.timer);
    this.setData({
      testFinished: true,
      testStarted: false
    });

    // 保存结果
    this.saveResults();
  },

  // 处理文本输入
  onAnimalInput: function(e) {
    this.setData({ currentAnimal: e.detail.value });
  },

  // 验证动物名称
  isValidAnimal: function(animal) {
    const normalizedAnimal = animal.trim();
    
    // 检查是否包含形容词或定语
    if (this.containsAdjective(normalizedAnimal)) {
      return false;
    }
    
    // 检查是否在动物词典中
    return this.animalDictionary.some(validAnimal => 
      validAnimal === normalizedAnimal
    );
  },

  // 检查是否包含形容词或定语
  containsAdjective: function(animal) {
    const adjectives = ['大', '小', '老', '幼', '公', '母', '雄', '雌', '黑', '白', '红', '黄', '蓝', '绿', '花', '斑', '金', '银'];
    return adjectives.some(adj => animal.includes(adj));
  },

  // 添加动物名称
  addAnimal: function() {
    const animal = this.data.currentAnimal.trim();
    if (!animal) {
      wx.showToast({
        title: '请输入动物名称',
        icon: 'none'
      });
      return;
    }

    // 验证是否为有效的动物名称
    if (!this.isValidAnimal(animal)) {
      let errorMsg = '请输入有效的动物名称';
      if (this.containsAdjective(animal)) {
        errorMsg = '请不要加入形容词或定语，直接输入动物名称';
      }
      
      wx.showToast({
        title: errorMsg,
        icon: 'none'
      });
      
      // 记录无效的动物名称
      const invalidAnimals = [...this.data.invalidAnimals, animal];
      this.setData({ invalidAnimals });
      return;
    }

    if (this.data.animalList.includes(animal)) {
      wx.showToast({
        title: '该动物已添加',
        icon: 'none'
      });
      return;
    }

    const animalList = [...this.data.animalList, animal];
    this.setData({
      animalList,
      currentAnimal: ''
    });

    console.log('添加动物:', animal, '总数:', animalList.length);
  },

  // 删除动物
  removeAnimal: function(e) {
    const index = e.currentTarget.dataset.index;
    const animalList = [...this.data.animalList];
    animalList.splice(index, 1);
    this.setData({ animalList });
  },

  // 保存测试结果
  saveResults: function() {
    const testResults = wx.getStorageSync('testResults') || {};
    testResults.fluency = {
      count: this.data.animalList.length,
      words: this.data.animalList,
      invalidAnimals: this.data.invalidAnimals,
      time: new Date().toISOString()
    };
    
    wx.setStorageSync('testResults', testResults);
    
    console.log('语义流畅性测试结果:', testResults.fluency);
  },

  // 继续下一个测试
  goToNextTest: function() {
    wx.showToast({
      title: `完成 ${this.data.animalList.length} 个动物`,
      icon: 'success',
      duration: 1500
    });

    setTimeout(() => {
      wx.redirectTo({
        url: '/pages/digits/digits'
      });
    }, 1600);
  },

  onUnload: function() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
    }
  }
});