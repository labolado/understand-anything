// Pattern Library: 288 structured teaching patterns
// Source: /Users/yee/research/interactive-teaching-deep-study/docs/教学模式参考库_完整版.md

// ── Type Definitions ──

export type PatternCategory =
  | "assessment"
  | "fill_construct"
  | "drag_drop"
  | "sequence_match"
  | "dialogue"
  | "simulation"
  | "creation"
  | "static_graphic"
  | "animation"
  | "interactive_viz"
  | "data_viz"
  | "gamification";

export type BloomLevel = "remember" | "understand" | "apply" | "analyze" | "evaluate" | "create";

export type SubjectArea = "math" | "physics" | "chemistry" | "biology" | "language" | "programming" | "history" | "data_science" | "general";

export type SRTCCapability =
  | "fully_supported"
  | "partially_supported"
  | "not_supported";

export interface PatternEntry {
  id: string;
  nameEn: string;
  nameCn: string;
  category: PatternCategory;
  coreAction: string;
  subjects: SubjectArea[];
  bloomLevels: BloomLevel[];
  srtcCapability: SRTCCapability;
  srtcPatternName?: string;
  templateHint?: string;
}

export interface PatternRecommendation {
  subject: SubjectArea;
  interactionPatterns: string[];
  visualizationPatterns: string[];
  gamificationPatterns: string[];
}

// ── Helper ──

function p(
  id: string, nameEn: string, nameCn: string,
  category: PatternCategory, coreAction: string,
  subjects: SubjectArea[], bloomLevels: BloomLevel[],
  srtcCapability: SRTCCapability,
  srtcPatternName?: string, templateHint?: string
): PatternEntry {
  return { id, nameEn, nameCn, category, coreAction, subjects, bloomLevels, srtcCapability, srtcPatternName, templateHint };
}

// ── Part 1: Interactive Practice Patterns (108) ──

const INTERACTIVE_PATTERNS: PatternEntry[] = [
  // Assessment (1-15)
  p("interactive_001", "Single Choice", "单选题", "assessment", "从多个选项中点选唯一答案", ["general"], ["remember", "understand"], "fully_supported", "single_choice", "SVG选项按钮+点击高亮"),
  p("interactive_002", "Multiple Choice", "多选题", "assessment", "勾选多个正确选项", ["general"], ["understand", "analyze"], "fully_supported", "single_choice", "多选变体，checkbox样式"),
  p("interactive_003", "True/False", "判断题", "assessment", "二元判断", ["general"], ["remember", "understand"], "fully_supported", "single_choice", "两选项变体"),
  p("interactive_004", "Multiple True/False", "复合判断题", "assessment", "对一组陈述逐条判断", ["general"], ["understand", "analyze"], "fully_supported", "single_choice", "多行判断列表"),
  p("interactive_005", "Image Hotspot Quiz", "图片热区题", "assessment", "点击图片特定区域作为答案", ["biology", "general"], ["remember", "apply"], "fully_supported", "single_choice", "SVG图片+热区点击"),
  p("interactive_006", "Find the Hotspot", "定位热区", "assessment", "在图上标记正确位置", ["biology", "general"], ["apply", "analyze"], "fully_supported", "sandbox", "SVG图+可拖标记"),
  p("interactive_007", "Questionnaire", "问卷调查", "assessment", "填写态度/意见题", ["general"], ["evaluate"], "partially_supported"),
  p("interactive_008", "Personality Quiz", "人格型测验", "assessment", "多轮选择触发个性化路径", ["general"], ["evaluate"], "partially_supported"),
  p("interactive_009", "Branching Scenario Quiz", "分支情境题", "assessment", "每题答案决定下一题情境", ["general"], ["apply", "evaluate"], "partially_supported", "step_gate", "分步揭示+条件跳转"),
  p("interactive_010", "Cloze Test", "完形填空（选项版）", "assessment", "从下拉菜单选词填入段落", ["language"], ["understand", "apply"], "fully_supported", "fill_blanks", "文本+下拉选择区"),
  p("interactive_011", "Image Sequencing Quiz", "图片序列题", "assessment", "看图后判断正确顺序", ["history", "biology"], ["understand", "analyze"], "fully_supported", "drag_sort", "图片卡拖拽排序"),
  p("interactive_012", "Arithmetic Quiz", "算术速算题", "assessment", "在限时内答数学运算题", ["math"], ["remember", "apply"], "fully_supported", "single_choice", "数字输入+计时器"),
  p("interactive_013", "Essay Question", "论述题（AI批阅）", "assessment", "自由文字输入AI评分", ["language", "general"], ["analyze", "evaluate", "create"], "not_supported"),
  p("interactive_014", "Poll", "即时投票", "assessment", "实时选择触发群体数据可视化", ["general"], ["understand", "evaluate"], "partially_supported"),
  p("interactive_015", "Confidence Meter Quiz", "置信度题", "assessment", "答题后标注自信程度", ["general"], ["evaluate"], "partially_supported", "comparative", "答题+置信度滑块"),

  // Fill-in & Construction (16-25)
  p("interactive_016", "Fill in the Blanks", "填空题", "fill_construct", "键入文字填入空格", ["general"], ["remember", "apply"], "fully_supported", "fill_blanks", "文本框+验证"),
  p("interactive_017", "Mark the Words", "词语标注", "fill_construct", "在段落中点击高亮目标词语", ["language"], ["understand", "analyze"], "fully_supported", "single_choice", "文本段落+可点击词"),
  p("interactive_018", "Find Multiple Hotspots", "多热区标注", "fill_construct", "在图文中标注所有目标元素", ["biology", "general"], ["apply", "analyze"], "fully_supported", "sandbox", "SVG多区域标注"),
  p("interactive_019", "Mathematical Expression Input", "数学式输入", "fill_construct", "用数学编辑器输入公式", ["math", "physics"], ["apply", "analyze"], "not_supported"),
  p("interactive_020", "Code Completion", "代码补全", "fill_construct", "在代码段中填写缺失行", ["programming"], ["apply", "analyze"], "not_supported"),
  p("interactive_021", "Concept Mapping Fill", "概念图填充", "fill_construct", "填入预设框架的概念节点", ["general"], ["understand", "analyze"], "partially_supported", "fill_blanks", "节点填空"),
  p("interactive_022", "Table Fill-in", "表格填写", "fill_construct", "填写结构化表格的空白单元格", ["data_science", "general"], ["understand", "apply"], "partially_supported"),
  p("interactive_023", "Sentence Construction", "句子构建", "fill_construct", "选词拖词拼成完整句子", ["language"], ["understand", "apply"], "fully_supported", "drag_sort", "词块拖拽组句"),
  p("interactive_024", "Chemical Equation Balancing", "方程式配平", "fill_construct", "填入系数使化学方程两端平衡", ["chemistry"], ["apply", "analyze"], "fully_supported", "fill_blanks", "系数输入+天平动画"),
  p("interactive_025", "Data Entry Simulation", "数据录入模拟", "fill_construct", "在模拟表单输入数据", ["data_science"], ["apply"], "not_supported"),

  // Drag & Drop (26-35)
  p("interactive_026", "Drag the Words", "词语拖拽填空", "drag_drop", "拖动词块到句中空格", ["language", "math"], ["remember", "understand"], "fully_supported", "drag_sort", "词块SVG+拖入空位"),
  p("interactive_027", "Drag and Drop", "拖放归类", "drag_drop", "将卡片拖入正确分类区", ["biology", "general"], ["understand", "analyze"], "fully_supported", "drag_sort", "卡片+分类区域"),
  p("interactive_028", "Image Pairing Drag", "图文配对拖拽", "drag_drop", "将图片拖到对应文字标签", ["language", "general"], ["remember", "understand"], "fully_supported", "matching", "图文配对拖拽"),
  p("interactive_029", "Process Builder", "流程构建拖拽", "drag_drop", "拖拽步骤卡片组装完整流程", ["programming", "general"], ["apply", "create"], "fully_supported", "drag_sort", "步骤卡片+流程线"),
  p("interactive_030", "Venn Diagram Drag", "韦恩图拖拽", "drag_drop", "将元素拖入韦恩图对应区域", ["math", "general"], ["analyze"], "fully_supported", "venn_drag", "韦恩图区域+元素卡片"),
  p("interactive_031", "Equation Assembly", "公式组装拖拽", "drag_drop", "拖拽数学符号变量组装公式", ["math", "physics"], ["understand", "apply"], "fully_supported", "drag_sort", "符号块+公式框架"),
  p("interactive_032", "Anatomy Label Drag", "解剖标注拖拽", "drag_drop", "将名称标签拖至结构图对应位置", ["biology"], ["remember", "apply"], "fully_supported", "anatomy_drag", "结构图+标签拖拽"),
  p("interactive_033", "Circuit Building Drag", "电路搭建拖拽", "drag_drop", "拖拽元件到电路图指定位置", ["physics"], ["apply", "create"], "partially_supported", "sandbox", "简化电路拖拽"),
  p("interactive_034", "Timeline Event Drag", "时间线拖拽", "drag_drop", "将事件卡片拖到时间轴正确位置", ["history"], ["understand", "analyze"], "fully_supported", "timeline_drag", "时间轴+事件卡"),
  p("interactive_035", "Map Pinning Drag", "地图标注拖拽", "drag_drop", "将地名事件拖到地图上", ["history", "general"], ["remember", "apply"], "fully_supported", "anatomy_drag", "地图SVG+标签"),

  // Sequencing & Matching (36-45)
  p("interactive_036", "Matching", "连线配对", "sequence_match", "用线段连接左右两列对应项", ["general"], ["remember", "understand"], "fully_supported", "matching", "左右列+连线"),
  p("interactive_037", "Image Matching", "图图配对", "sequence_match", "将图片与图片或文字配对", ["language", "general"], ["remember"], "fully_supported", "matching", "图片配对网格"),
  p("interactive_038", "Sequence Ordering", "步骤排序", "sequence_match", "将打乱步骤卡片排成正确顺序", ["programming", "general"], ["understand", "analyze"], "fully_supported", "sequence_ordering", "可拖拽排序列表"),
  p("interactive_039", "Argument Ranking", "论据排序", "sequence_match", "将论据按重要性排列", ["language", "general"], ["analyze", "evaluate"], "fully_supported", "sequence_ordering", "论据卡片排序"),
  p("interactive_040", "Priority Matrix", "优先级矩阵", "sequence_match", "将任务放入2x2矩阵", ["general"], ["analyze", "evaluate"], "fully_supported", "drag_sort", "四象限+卡片拖入"),
  p("interactive_041", "Likert Scale Sorting", "李克特量表排序", "sequence_match", "将陈述按同意程度定位", ["general"], ["evaluate"], "fully_supported", "comparative", "量尺滑块"),
  p("interactive_042", "Taxonomy Sort", "分类层次排序", "sequence_match", "将概念按上下位关系排入层级", ["biology", "general"], ["analyze"], "fully_supported", "drag_sort", "层级树+拖拽"),
  p("interactive_043", "Cause-Effect Chain", "因果链排序", "sequence_match", "将原因结果节点连成链条", ["history", "general"], ["analyze", "create"], "fully_supported", "sequence_ordering", "因果节点+连线"),
  p("interactive_044", "Story Sequencing", "故事排序", "sequence_match", "将故事段落排成叙事顺序", ["language"], ["understand", "analyze"], "fully_supported", "sequence_ordering", "段落卡片排序"),
  p("interactive_045", "Sorting by Property", "按属性分组", "sequence_match", "按给定属性排序", ["math", "general"], ["understand", "apply"], "fully_supported", "drag_sort", "属性分组拖拽"),

  // Dialogue (46-55)
  p("interactive_046", "AI Tutoring Dialogue", "AI辅导对话", "dialogue", "与AI导师自由问答", ["general"], ["understand", "apply", "analyze"], "not_supported"),
  p("interactive_047", "Socratic Dialogue", "苏格拉底问答", "dialogue", "AI持续追问学生论证立场", ["general"], ["analyze", "evaluate"], "not_supported"),
  p("interactive_048", "Role-play Conversation", "角色扮演对话", "dialogue", "扮演特定角色与AI对话", ["language", "history"], ["apply", "create"], "not_supported"),
  p("interactive_049", "Debate Practice", "辩论练习", "dialogue", "选方进行正反方论证对话", ["language", "general"], ["analyze", "evaluate"], "not_supported"),
  p("interactive_050", "Interview Simulation", "模拟面试", "dialogue", "回答AI提出的面试问题", ["general"], ["apply", "evaluate"], "not_supported"),
  p("interactive_051", "Customer Service Simulation", "客服模拟", "dialogue", "扮演客服处理AI模拟客户诉求", ["language"], ["apply"], "not_supported"),
  p("interactive_052", "Historical Figure Dialogue", "历史人物对话", "dialogue", "与AI扮演的历史人物对话", ["history"], ["understand", "analyze"], "not_supported"),
  p("interactive_053", "Peer Review Exchange", "同伴互评对话", "dialogue", "对他人作品提出结构化反馈", ["language", "general"], ["evaluate", "create"], "not_supported"),
  p("interactive_054", "Error Correction Dialogue", "纠错对话", "dialogue", "AI输出错误内容学生纠正", ["language", "math"], ["analyze", "evaluate"], "partially_supported", "debugging", "错误展示+修正点击"),
  p("interactive_055", "Negotiation Simulation", "谈判模拟", "dialogue", "在给定约束下与AI达成协议", ["language", "general"], ["apply", "evaluate"], "not_supported"),

  // Simulation & Exploration (56-68)
  p("interactive_056", "Parameter Sandbox", "参数沙盒", "simulation", "拖动滑块改变参数实时观察", ["math", "physics"], ["apply", "analyze"], "fully_supported", "sandbox", "滑块+实时图形更新"),
  p("interactive_057", "Virtual Lab", "虚拟实验室", "simulation", "按步骤操作虚拟实验设备", ["physics", "chemistry", "biology"], ["apply", "analyze"], "not_supported"),
  p("interactive_058", "Physics Sandbox", "物理沙箱", "simulation", "自由放置物体观察物理规律", ["physics"], ["apply", "analyze"], "fully_supported", "sandbox", "物体拖拽+物理模拟"),
  p("interactive_059", "Chemistry Reaction Explorer", "化学反应探索", "simulation", "选择试剂观察反应现象", ["chemistry"], ["apply", "analyze"], "partially_supported", "sandbox", "试剂选择+反应动画"),
  p("interactive_060", "Ecosystem Simulation", "生态系统模拟", "simulation", "调整种群参数观察生态平衡", ["biology"], ["analyze", "evaluate"], "partially_supported", "sandbox", "参数滑块+种群图"),
  p("interactive_061", "Geometry Construction", "几何构造", "simulation", "用几何工具作图探索性质", ["math"], ["apply", "analyze"], "fully_supported", "geometry_construction", "SVG线段+圆+角度标注+可拖顶点"),
  p("interactive_062", "Code Execution Sandbox", "代码执行沙箱", "simulation", "编写并运行代码观察输出", ["programming"], ["apply", "create"], "not_supported"),
  p("interactive_063", "Economic Model Simulator", "经济模型模拟", "simulation", "调整供需曲线参数", ["data_science"], ["analyze", "evaluate"], "partially_supported", "sandbox", "双曲线+滑块"),
  p("interactive_064", "Historical Counterfactual", "历史反事实探索", "simulation", "改变历史变量探索", ["history"], ["analyze", "create"], "not_supported"),
  p("interactive_065", "Data Exploration", "数据集探索", "simulation", "对真实数据集筛选排序可视化", ["data_science", "math"], ["apply", "analyze"], "partially_supported"),
  p("interactive_066", "Molecular 3D Explorer", "分子3D探索", "simulation", "旋转拆解分子结构模型", ["chemistry", "biology"], ["understand", "analyze"], "not_supported"),
  p("interactive_067", "Circuit Simulator", "电路模拟器", "simulation", "搭建电路测量电流电压", ["physics"], ["apply", "analyze"], "partially_supported", "sandbox", "简化电路+读数"),
  p("interactive_068", "Language Immersion Scenario", "语言沉浸情境", "simulation", "在虚拟场景完成交际任务", ["language"], ["apply"], "not_supported"),

  // Creation & Reflection (69-108)
  p("interactive_069", "Guided Essay Writing", "有脚手架写作", "creation", "在结构提示框架内撰写文章", ["language"], ["create"], "not_supported"),
  p("interactive_070", "Concept Map Creation", "概念图创作", "creation", "自由绘制节点和连线构建知识网络", ["general"], ["analyze", "create"], "partially_supported", "sandbox", "可拖节点+连线"),
  p("interactive_071", "Story Creation", "故事创作", "creation", "在设定情境中创作叙事内容", ["language"], ["create"], "not_supported"),
  p("interactive_072", "Design Challenge", "设计挑战", "creation", "提出方案解决开放性设计问题", ["general"], ["apply", "create"], "not_supported"),
  p("interactive_073", "Learning Journal", "学习日志", "creation", "定期记录学习过程与反思", ["general"], ["evaluate", "create"], "not_supported"),
  p("interactive_074", "Peer Teaching", "向AI教授知识", "creation", "向AI解释概念AI提问追问", ["general"], ["create", "evaluate"], "not_supported"),
  p("interactive_075", "Rubric Self-Assessment", "量规自评", "creation", "用评分量规给自己的作品打分", ["general"], ["evaluate"], "partially_supported", "comparative", "量规滑块评分"),
  p("interactive_076", "Mind Map Brainstorm", "思维导图头脑风暴", "creation", "从核心词发散添加分支", ["general"], ["understand", "create"], "partially_supported"),
  p("interactive_077", "Portfolio Curation", "学习档案整理", "creation", "选择标注展示最佳作品", ["general"], ["evaluate", "create"], "not_supported"),
  p("interactive_078", "Hypothesis Formation", "假设形成", "creation", "基于现象提出可验证假设", ["general"], ["analyze", "create"], "not_supported"),
  p("interactive_079", "Solution Presentation", "解题思路讲解", "creation", "录音文字说明解题过程", ["math", "physics"], ["apply", "create"], "not_supported"),
  p("interactive_080", "Analogy Generation", "类比生成", "creation", "为抽象概念创造具体类比", ["general"], ["understand", "create"], "not_supported"),
  p("interactive_081", "CPA Cascading Challenge", "CPA级联关卡练习", "creation", "同一概念经历具象→图形→抽象三个关卡", ["math"], ["understand", "apply"], "fully_supported", "step_gate", "三级关卡门控"),
  p("interactive_082", "Virtual Manipulative Workspace", "虚拟操作台练习", "creation", "自由拖拽积木分数条数轴等虚拟教具", ["math"], ["apply", "analyze"], "fully_supported", "sandbox", "虚拟教具拖拽"),
  p("interactive_083", "Socratic Questioning AI Tutor", "苏格拉底追问式AI讲题", "creation", "AI不直接给答案通过连续追问引导", ["math"], ["analyze", "evaluate"], "not_supported"),
  p("interactive_084", "Teach-Back", "反向讲题", "creation", "学生向AI讲解解题过程", ["math"], ["evaluate", "create"], "not_supported"),
  p("interactive_085", "Bar Model Problem Solving", "条形图建模练习", "creation", "用Bar Model将应用题数量关系可视化后求解", ["math"], ["apply", "analyze"], "fully_supported", "bar_model", "可拖拽条块表示数量关系"),
  p("interactive_086", "Visual Algebra Puzzle", "视觉代数谜题", "creation", "用图形糖果天平等视觉隐喻求解方程", ["math"], ["understand", "apply"], "fully_supported", "balance_equation", "天平+糖果隐喻求解"),
  p("interactive_087", "Constraint Satisfaction Puzzle", "约束满足数感谜题", "creation", "在给定约束条件下填入数字", ["math"], ["analyze", "evaluate"], "fully_supported", "fill_blanks", "数字网格+约束校验"),
  p("interactive_088", "Multi-Representation Matching", "多表征配对匹配", "creation", "将同一概念不同表征进行配对", ["math"], ["understand", "analyze"], "fully_supported", "multi_representation", "四种表征拖拽配对"),
  p("interactive_089", "Equivalence Discovery Manipulation", "等价发现操作", "creation", "通过操作分数条数轴面积模型发现等价分数", ["math"], ["apply", "analyze"], "fully_supported", "equivalence_discovery", "分数条/数轴操作"),
  p("interactive_090", "Video-Pause-Do", "视频-暂停-动手练习", "creation", "短视频讲解后暂停完成操作", ["general"], ["understand", "apply"], "not_supported"),
  p("interactive_091", "Strategy-Transparent Manipulative", "策略透明操作台", "creation", "系统分析学生操作路径检测解题策略", ["math"], ["apply", "analyze"], "partially_supported"),
  p("interactive_092", "Embodied-Digital Linked Practice", "实体-数字联动练习", "creation", "实体教具与App联动", ["math"], ["remember", "understand"], "not_supported"),
  p("interactive_093", "Oral Arithmetic Drill", "听算练习", "creation", "语音播报算式学生快速输入答案", ["math"], ["remember", "apply"], "not_supported"),
  p("interactive_094", "Vertical Calculation Recognition", "竖式逐行识别练习", "creation", "拍照竖式后系统逐行识别定位出错", ["math"], ["apply", "analyze"], "not_supported"),
  p("interactive_095", "Photo-Triggered Learning", "拍照触发学习", "creation", "拍摄题目照片触发解题讲解", ["general"], ["understand", "apply"], "not_supported"),
  p("interactive_096", "Combat-Gated Math", "战斗门控数学练习", "creation", "数学题嵌入RPG战斗系统", ["math"], ["apply"], "partially_supported", "step_gate", "关卡门控+答题"),
  p("interactive_097", "Fluency Sprint Race", "流利度冲刺竞速", "creation", "限时快速完成基础运算与同学竞速", ["math"], ["remember", "apply"], "partially_supported"),
  p("interactive_098", "Ratio Context Manipulation", "比率情境操作", "creation", "在真实情境中通过操作理解比率", ["math"], ["apply", "analyze"], "fully_supported", "sandbox", "比率滑块+情境图"),
  p("interactive_099", "Boost Decomposition Drill", "Boost拆解补救练习", "creation", "检测到知识断点后自动跳转基础前置技能", ["math"], ["understand", "apply"], "partially_supported"),
  p("interactive_100", "Adaptive Work Analysis", "自适应作品分析", "creation", "系统分析学生操作过程", ["math"], ["apply", "analyze"], "not_supported"),
  p("interactive_101", "Logic Puzzle Integration", "逻辑谜题嵌入练习", "creation", "嵌入非常规逻辑训练", ["math"], ["analyze", "evaluate"], "partially_supported", "step_gate", "逻辑关卡"),
  p("interactive_102", "Handwriting Recognition Practice", "手写识别练习", "creation", "在屏幕上描写数字公式", ["math"], ["remember", "apply"], "not_supported"),
  p("interactive_103", "Simulated Exam Environment", "模拟考场练习", "creation", "提供计时器答题卡视图等考场元素", ["general"], ["apply", "evaluate"], "not_supported"),
  p("interactive_104", "Five-Fold Error Cause Analysis", "五重错因诊断练习", "creation", "从五个维度分析错题原因", ["math"], ["analyze", "evaluate"], "not_supported"),
  p("interactive_105", "Stepwise Solution Concealment", "分步遮蔽式解题", "creation", "解题步骤逐步隐藏学生先自行思考", ["math"], ["apply", "analyze"], "fully_supported", "step_reveal", "逐步揭示+遮蔽"),
  p("interactive_106", "Interactive Bar Model Building", "交互式条形图建模", "creation", "拖拽调整条块长度构建Bar Model", ["math"], ["apply", "analyze", "create"], "fully_supported", "bar_model", "可拖条块+验证"),
  p("interactive_107", "Oral Calculation Listening", "听算练习", "creation", "语音播报算式学生作答", ["math"], ["remember", "apply"], "not_supported"),
  p("interactive_108", "Number-Object Correspondence", "数物对应操作序列", "creation", "将认识数分解为有序操作序列", ["math"], ["remember", "understand"], "fully_supported", "step_gate", "CPA四步操作序列"),
];

// ── Part 2: Visualization Patterns (108) ──

const VISUALIZATION_PATTERNS: PatternEntry[] = [
  // Static Graphics (1-18)
  p("viz_001", "Diagram", "示意图", "static_graphic", "线条+标注的结构示意", ["general"], ["understand"], "fully_supported", "layered_diagram", "SVG线条+标注"),
  p("viz_002", "Infographic", "信息图", "static_graphic", "图标+数据+文字的综合排版", ["general"], ["understand"], "fully_supported", "layered_diagram", "SVG信息图排版"),
  p("viz_003", "Flowchart", "流程图", "static_graphic", "方框+箭头的决策步骤链", ["programming", "general"], ["understand"], "fully_supported", "step_gate", "方框+箭头SVG"),
  p("viz_004", "Concept Map", "概念图", "static_graphic", "节点+有标注的有向边", ["general"], ["understand", "analyze"], "fully_supported", "layered_diagram", "节点+边网络"),
  p("viz_005", "Mind Map", "思维导图", "static_graphic", "中心辐射式树状图", ["general"], ["understand", "create"], "fully_supported", "layered_diagram", "辐射树SVG"),
  p("viz_006", "Venn Diagram", "韦恩图", "static_graphic", "重叠圆形显示集合关系", ["math", "general"], ["analyze"], "fully_supported", "venn_drag", "圆形SVG集合"),
  p("viz_007", "Matrix", "矩阵图", "static_graphic", "行列交叉的对比表", ["general"], ["analyze"], "fully_supported", "layered_diagram", "网格矩阵"),
  p("viz_008", "Tree Diagram", "树状图", "static_graphic", "层级分支结构", ["biology", "general"], ["understand"], "fully_supported", "layered_diagram", "层级树SVG"),
  p("viz_009", "Cycle Diagram", "循环图", "static_graphic", "箭头连成闭环", ["biology", "general"], ["understand"], "fully_supported", "layered_diagram", "环形箭头SVG"),
  p("viz_010", "Cross-Section Diagram", "剖面图", "static_graphic", "切割内部结构展示", ["biology", "general"], ["understand"], "fully_supported", "layered_diagram", "剖面SVG"),
  p("viz_011", "Annotated Image", "标注图", "static_graphic", "图片叠加文字箭头标注", ["biology", "general"], ["understand"], "fully_supported", "anatomy_drag", "图片+标注"),
  p("viz_012", "Comparison Table", "对比表", "static_graphic", "竖列并排多个对象属性", ["general"], ["analyze"], "fully_supported", "comparative", "对比表格"),
  p("viz_013", "Spectrum Diagram", "光谱量尺图", "static_graphic", "线段上标注连续属性位置", ["physics", "general"], ["understand"], "fully_supported", "comparative", "数轴标注"),
  p("viz_014", "Pyramid Diagram", "金字塔图", "static_graphic", "三角形层次结构", ["general"], ["understand"], "fully_supported", "layered_diagram", "金字塔SVG"),
  p("viz_015", "Network Graph", "网络图", "static_graphic", "无规则节点+边", ["data_science", "general"], ["understand"], "fully_supported", "layered_diagram", "网络节点图"),
  p("viz_016", "Timeline Static", "静态时间轴", "static_graphic", "横竖轴标注时间节点", ["history"], ["understand"], "fully_supported", "timeline_drag", "时间轴SVG"),
  p("viz_017", "Formula Visualization", "公式可视化", "static_graphic", "公式各部分彩色分区标注", ["math", "physics"], ["understand"], "fully_supported", "formula_viz", "公式彩色标注+交互高亮"),
  p("viz_018", "Icon Array", "图标阵列", "static_graphic", "人物图标的规律排列", ["math", "general"], ["understand"], "fully_supported", "layered_diagram", "图标网格"),

  // Animation - Entry (19-26)
  p("viz_019", "Fade In", "淡入", "animation", "透明度从0到1渐变", ["general"], ["understand"], "fully_supported", "step_reveal", "CSS opacity动画"),
  p("viz_020", "Slide In", "滑入", "animation", "元素从画面边缘滑入", ["general"], ["understand"], "fully_supported", "step_reveal", "transform translate动画"),
  p("viz_021", "Scale Up", "放大进入", "animation", "元素从小到正常尺寸", ["general"], ["understand"], "fully_supported", "step_reveal", "scale变换"),
  p("viz_022", "Flip In", "翻转进入", "animation", "元素绕轴翻转出现", ["general"], ["understand"], "fully_supported", "step_reveal", "rotateY变换"),
  p("viz_023", "Typewriter", "打字机效果", "animation", "文字逐字符显示", ["general"], ["understand"], "fully_supported", "step_reveal", "逐字显示"),
  p("viz_024", "Draw On", "线条绘制进入", "animation", "线条路径从起点延伸", ["general"], ["understand"], "fully_supported", "3b1b_animation", "SVG path动画"),
  p("viz_025", "Bounce In", "弹跳进入", "animation", "元素带弹性动态进入", ["general"], ["understand"], "fully_supported", "step_reveal", "弹性缓动"),
  p("viz_026", "Morph In", "变形进入", "animation", "从基础形状变形为目标形状", ["general"], ["understand"], "fully_supported", "3b1b_animation", "SVG morph"),

  // Animation - Emphasis (27-33)
  p("viz_027", "Pulse", "脉冲闪烁", "animation", "元素反复放大缩小", ["general"], ["understand"], "fully_supported", "step_reveal", "脉冲CSS动画"),
  p("viz_028", "Shake", "抖动", "animation", "元素快速左右抖动", ["general"], ["understand"], "fully_supported", "step_reveal", "抖动CSS动画"),
  p("viz_029", "Highlight Sweep", "高亮扫过", "animation", "颜色或光效从左到右扫", ["general"], ["understand"], "fully_supported", "step_reveal", "渐变扫过"),
  p("viz_030", "Color Change", "颜色变化", "animation", "元素颜色突然切换", ["general"], ["understand"], "fully_supported", "step_reveal", "fill属性动画"),
  p("viz_031", "Path Tracing", "路径追踪", "animation", "沿预设路径移动的点粒子", ["physics", "general"], ["understand"], "fully_supported", "3b1b_animation", "SVG沿路径动画"),
  p("viz_032", "Zoom Focus", "缩放聚焦", "animation", "画面局部放大", ["general"], ["understand"], "fully_supported", "step_reveal", "viewBox缩放"),
  p("viz_033", "Outline Highlight", "描边高亮", "animation", "元素边框动态加粗变色", ["general"], ["understand"], "fully_supported", "step_reveal", "stroke动画"),

  // Animation - Transition (34-40)
  p("viz_034", "State Morphing", "状态变形", "animation", "A形状平滑变换为B形状", ["general"], ["understand"], "fully_supported", "3b1b_animation", "SVG形状插值"),
  p("viz_035", "Decompose & Recompose", "分解重组", "animation", "整体拆散后重新组合", ["chemistry", "general"], ["understand"], "fully_supported", "3b1b_animation", "元素分离+重组动画"),
  p("viz_036", "Split Screen Transition", "分屏过渡", "animation", "画面一分为二展示对比", ["general"], ["analyze"], "fully_supported", "comparative", "分屏对比"),
  p("viz_037", "Reveal", "逐步揭示", "animation", "遮罩从左到右移除", ["general"], ["understand"], "fully_supported", "step_reveal", "遮罩rect动画"),
  p("viz_038", "Zoom In/Out Transition", "缩放过渡", "animation", "从宏观切换到微观视角", ["general"], ["understand"], "fully_supported", "step_reveal", "viewBox过渡"),
  p("viz_039", "Page Turn", "翻页", "animation", "模拟纸质翻页效果", ["general"], ["understand"], "partially_supported"),
  p("viz_040", "Wipe Transition", "擦拭过渡", "animation", "新内容擦过旧内容", ["general"], ["understand"], "fully_supported", "step_reveal", "clipPath动画"),

  // Animation - Narrative (41-46)
  p("viz_041", "Step-by-Step Reveal", "分步揭示", "animation", "内容按逻辑步骤一步步出现", ["math", "programming"], ["understand", "analyze"], "fully_supported", "step_reveal", "逐步揭示+门控"),
  p("viz_042", "Timeline Unroll", "时间轴展开", "animation", "时间轴从左向右动态延伸", ["history"], ["understand"], "fully_supported", "timeline_drag", "时间轴动画展开"),
  p("viz_043", "3B1B-Style Math Animation", "3Blue1Brown风格数学动画", "animation", "数学对象动态变换公式图形联动", ["math"], ["understand", "analyze"], "fully_supported", "3b1b_animation", "数学对象动画变换+公式联动"),
  p("viz_044", "Story Scroll", "滚动叙事", "animation", "随滚动触发动画", ["general"], ["understand"], "partially_supported"),
  p("viz_045", "Character-Narrated Animation", "角色讲解动画", "animation", "卡通数字人旁白+动画同步", ["general"], ["understand"], "not_supported"),
  p("viz_046", "Before-After Animation", "前后对比动画", "animation", "同一对象前后状态切换", ["general"], ["analyze"], "fully_supported", "comparative", "前后状态动画切换"),

  // Animation - Simulation (47-54)
  p("viz_047", "Physics Simulation", "物理模拟动画", "animation", "粒子刚体按牛顿定律运动", ["physics"], ["understand", "apply"], "fully_supported", "physics_sim", "2D物理粒子模拟"),
  p("viz_048", "Chemical Reaction Animation", "化学反应动画", "animation", "分子原子碰撞键断裂重组", ["chemistry"], ["understand"], "partially_supported", "3b1b_animation", "简化分子动画"),
  p("viz_049", "Biological Process Animation", "生物过程动画", "animation", "细胞分裂蛋白质合成等过程", ["biology"], ["understand"], "partially_supported", "3b1b_animation", "简化生物过程"),
  p("viz_050", "Astronomical Motion", "天体运动动画", "animation", "行星轨道潮汐等天体物理", ["physics"], ["understand"], "fully_supported", "physics_sim", "轨道动画"),
  p("viz_051", "Fluid Dynamics Visualization", "流体动力学可视化", "animation", "流线速度场的动态表示", ["physics"], ["understand"], "partially_supported"),
  p("viz_052", "Population Dynamics Animation", "种群动力学动画", "animation", "数量变化的粒子图形动画", ["biology"], ["understand", "analyze"], "partially_supported", "3b1b_animation", "粒子数量变化"),
  p("viz_053", "Electrical Circuit Animation", "电路动画", "animation", "电子电荷流动方向可视化", ["physics"], ["understand"], "fully_supported", "3b1b_animation", "电子流动路径动画"),
  p("viz_054", "Signal Propagation Animation", "信号传播动画", "animation", "波信号沿路径传递", ["physics"], ["understand"], "fully_supported", "3b1b_animation", "波传播SVG动画"),

  // Interactive Visualization (55-64)
  p("viz_055", "Interactive Function Graph", "交互函数图像", "interactive_viz", "拖动参数滑块实时改变函数曲线", ["math"], ["apply", "analyze"], "fully_supported", "interactive_function", "SVG path函数曲线+滑块调参+可拖控制点"),
  p("viz_056", "3D Rotation Model", "3D旋转模型", "interactive_viz", "可拖拽旋转的三维物体", ["chemistry", "math"], ["understand"], "not_supported"),
  p("viz_057", "Zoomable Map", "可缩放地图", "interactive_viz", "多层级缩放地理概念地图", ["history", "general"], ["understand"], "partially_supported"),
  p("viz_058", "Controllable Timeline", "可控时间轴", "interactive_viz", "拖动时间轴播放暂停历史过程", ["history"], ["understand"], "fully_supported", "timeline_drag", "可拖时间轴"),
  p("viz_059", "Interactive Periodic Table", "交互元素周期表", "interactive_viz", "点击元素显示属性详情", ["chemistry"], ["understand"], "fully_supported", "layered_diagram", "周期表网格+详情弹出"),
  p("viz_060", "Layered Diagram", "图层叠加图", "interactive_viz", "点击切换显示隐藏不同层", ["biology", "general"], ["understand", "analyze"], "fully_supported", "layered_diagram", "可切换图层SVG"),
  p("viz_061", "Adjustable Simulation", "参数可调模拟", "interactive_viz", "设置初始参数运行模拟", ["physics", "general"], ["apply", "analyze"], "fully_supported", "sandbox", "参数+运行+动画"),
  p("viz_062", "Interactive Proof", "交互证明", "interactive_viz", "逐步点击展开数学证明步骤", ["math"], ["understand", "analyze"], "fully_supported", "interactive_proof", "证明步骤逐步展开"),
  p("viz_063", "Annotatable Document", "可标注文档", "interactive_viz", "在原文上高亮批注", ["language"], ["analyze"], "partially_supported"),
  p("viz_064", "Compare Slider", "对比滑块", "interactive_viz", "左右拖动滑块对比两种状态", ["general"], ["analyze"], "fully_supported", "compare_slider", "分割滑块+左右对比"),

  // Data Visualization (65-108)
  p("viz_065", "Bar Chart", "柱状图", "data_viz", "等宽矩形高度编码数值", ["math", "data_science"], ["understand"], "fully_supported", "bar_model", "SVG rect柱状"),
  p("viz_066", "Grouped Bar Chart", "分组柱状图", "data_viz", "多组并排柱子", ["data_science"], ["analyze"], "fully_supported", "bar_model", "分组rect"),
  p("viz_067", "Stacked Bar Chart", "堆叠柱状图", "data_viz", "柱子按分量堆叠", ["data_science"], ["analyze"], "fully_supported", "bar_model", "堆叠rect"),
  p("viz_068", "Line Chart", "折线图", "data_viz", "时间轴上连线数据点", ["math", "data_science"], ["understand"], "fully_supported", "interactive_function", "SVG polyline"),
  p("viz_069", "Area Chart", "面积图", "data_viz", "折线下方填充面积", ["data_science"], ["understand"], "fully_supported", "interactive_function", "填充path"),
  p("viz_070", "Scatter Plot", "散点图", "data_viz", "二维坐标系中分布点", ["data_science", "math"], ["analyze"], "fully_supported", "sandbox", "散点SVG"),
  p("viz_071", "Bubble Chart", "气泡图", "data_viz", "散点图+气泡大小表示第三维", ["data_science"], ["analyze"], "fully_supported", "sandbox", "圆形大小编码"),
  p("viz_072", "Pie Chart", "饼图", "data_viz", "圆形分扇区表示比例", ["math", "data_science"], ["understand"], "fully_supported", "layered_diagram", "SVG arc扇区"),
  p("viz_073", "Donut Chart", "环形图", "data_viz", "带空心的饼图", ["data_science"], ["understand"], "fully_supported", "layered_diagram", "环形arc"),
  p("viz_074", "Radar Chart", "雷达图", "data_viz", "多轴放射的多边形", ["general"], ["analyze"], "fully_supported", "layered_diagram", "多边形SVG"),
  p("viz_075", "Heatmap", "热力图", "data_viz", "矩阵中颜色编码数值密度", ["data_science", "math"], ["analyze"], "fully_supported", "heatmap", "rect矩阵颜色编码"),
  p("viz_076", "Sankey Diagram", "桑基图", "data_viz", "流量宽度表示量的流向", ["data_science"], ["understand"], "partially_supported"),
  p("viz_077", "Treemap", "树形图", "data_viz", "嵌套矩形表示层级比例", ["data_science"], ["understand"], "fully_supported", "layered_diagram", "嵌套rect"),
  p("viz_078", "Box Plot", "箱线图", "data_viz", "展示分布五数概括", ["data_science", "math"], ["understand"], "fully_supported", "layered_diagram", "箱线SVG"),
  p("viz_079", "Histogram", "频率直方图", "data_viz", "连续数据的分布频率", ["data_science", "math"], ["understand"], "fully_supported", "bar_model", "连续rect"),
  p("viz_080", "Network Diagram", "关系网络图", "data_viz", "节点边表示关系强弱", ["data_science", "general"], ["understand"], "fully_supported", "layered_diagram", "力导向图"),
  p("viz_081", "Informative Feedback Animation", "信息性反馈动画", "data_viz", "答错后动画展示错误答案的视觉后果", ["math"], ["understand", "analyze"], "fully_supported", "3b1b_animation", "错误后果动画"),
  p("viz_082", "Language-Free Visual Entry", "无语言视觉入门", "data_viz", "纯图形化关卡入口无需文字说明", ["math"], ["understand"], "fully_supported", "sandbox", "纯视觉指引"),
  p("viz_083", "Visual-to-Symbolic Progressive Bridge", "视觉到符号渐进桥接", "data_viz", "从纯视觉→半符号→纯符号三阶段渐进", ["math"], ["understand", "apply"], "fully_supported", "step_gate", "三阶段表征过渡"),
  p("viz_084", "Concept Personification", "概念人格化表征", "data_viz", "将抽象概念表现为有个性的角色", ["math"], ["understand"], "fully_supported", "metaphor", "角色化SVG"),
  p("viz_085", "Block Arrangement Transformation", "方块组合变形可视化", "data_viz", "数字角色方块排列随运算动态变化", ["math"], ["understand"], "fully_supported", "3b1b_animation", "方块重排动画"),
  p("viz_086", "Merge-Split Narrative Animation", "合体分裂叙事动画", "data_viz", "数字角色合体或分裂伴随叙事动画", ["math"], ["understand"], "fully_supported", "metaphor", "合并分裂动画"),
  p("viz_087", "Multi-Representation Dynamic Linking", "多表征动态联动", "data_viz", "操作一种表征时其他表征同步更新", ["math"], ["understand", "apply"], "fully_supported", "formula_linkage", "多表征联动"),
  p("viz_088", "Number Decomposition Visualization", "数的分解合成可视化", "data_viz", "用生活隐喻动画展示数的拆分与合成", ["math"], ["understand"], "fully_supported", "metaphor", "分解合成动画"),
  p("viz_089", "Contrastive Error Feedback Visualization", "对比式错误反馈可视化", "data_viz", "同时展示错误操作与正确结果的对比", ["math"], ["analyze"], "fully_supported", "comparative", "错误vs正确对比"),
  p("viz_090", "Board-Writing Simulation", "板书模拟动态生成", "data_viz", "AI生成仿手写板书的动态视频", ["math"], ["understand"], "not_supported"),
  p("viz_091", "Bar Model Visualization", "条形图建模可视化", "data_viz", "将应用题数量关系用可操作条形图表达", ["math"], ["understand", "apply"], "fully_supported", "bar_model", "条形图建模"),
  p("viz_092", "3D Knowledge Graph Bubble", "3D知识图谱气泡图", "data_viz", "知识点以3D气泡形式展示", ["general"], ["understand"], "not_supported"),
  p("viz_093", "Dynamic Auxiliary Line Drawing", "动态辅助线绘制", "data_viz", "AI实时绘制辅助线标注", ["math"], ["understand", "apply"], "fully_supported", "geometry_construction", "辅助线动画绘制"),
  p("viz_094", "Spatial-Temporal Reasoning Mapping", "空间-时序推理映射", "data_viz", "将时间序列问题映射为空间路径动画", ["math", "physics"], ["understand"], "fully_supported", "3b1b_animation", "时空映射动画"),
  p("viz_095", "G-CPA Five-Stage Visualization", "G-CPA五阶段表征可视化", "data_viz", "同一概念经五阶段对应视觉表征风格", ["math"], ["understand", "apply"], "fully_supported", "step_gate", "五阶段CPA"),
  p("viz_096", "Three-Layer Solution Architecture", "三层解题架构可视化", "data_viz", "解题过程分为分析层详解层点睛层", ["math"], ["understand", "analyze"], "fully_supported", "step_gate", "三层揭示"),
  p("viz_097", "Error Attribution Knowledge Graph", "错误归因知识图谱可视化", "data_viz", "将学生错误归因到具体知识点", ["math"], ["analyze"], "partially_supported"),
  p("viz_098", "Dual-Channel Concept Exploration", "双通道概念探索可视化", "data_viz", "屏幕左侧视频讲解右侧交互操作台", ["general"], ["understand"], "not_supported"),
  p("viz_099", "Perception-Action Cycle Animation", "知觉-动作循环动画", "data_viz", "动画展示观察预测操作反馈的完整循环", ["math"], ["understand"], "fully_supported", "3b1b_animation", "循环动画"),
  p("viz_100", "Progress Node Map", "进度节点可视化", "data_viz", "学习路径以节点地图形式呈现", ["general"], ["understand"], "fully_supported", "layered_diagram", "节点地图"),
  p("viz_101", "Math Song Animation Sync", "数学儿歌动画联动", "data_viz", "数学规律嵌入儿歌配以同步动画", ["math"], ["remember", "understand"], "not_supported"),
  p("viz_102", "Thinking Process Externalization", "思维过程外显可视化", "data_viz", "将解题步骤拆解为可视化思维链", ["math"], ["understand", "analyze"], "fully_supported", "step_reveal", "思维链逐步展示"),
  p("viz_103", "Comparative Error Visualization", "对比式解法可视化", "data_viz", "错误解法与正确解法并排展示", ["math"], ["analyze"], "fully_supported", "comparative", "双栏对比动画"),
  p("viz_104", "Counterfactual Error Animation", "反事实错误动画", "data_viz", "展示错误答案放入场景中的后果", ["math"], ["understand", "analyze"], "fully_supported", "3b1b_animation", "反事实可视化"),
  p("viz_105", "Vertical Calculation Step Animation", "竖式逐步展开动画", "data_viz", "竖式计算逐步展开动画", ["math"], ["understand", "apply"], "fully_supported", "step_reveal", "竖式逐步动画"),
  p("viz_106", "Life Scene Mapping Animation", "生活场景映射动画", "data_viz", "将抽象数学概念映射到生活场景", ["math"], ["understand"], "partially_supported"),
  p("viz_107", "Real-Life Video Transfer Segment", "真人生活场景迁移视频", "data_viz", "真人出镜段演示数学概念实际应用", ["math"], ["understand"], "not_supported"),
  p("viz_108", "Dynamic Auxiliary Line Generation", "AI动态辅助线生成", "data_viz", "AI根据几何题目实时生成辅助线动画", ["math"], ["understand", "apply"], "fully_supported", "geometry_construction", "辅助线生成动画"),
];

// ── Part 3: Gamification Patterns (72) ──

const GAMIFICATION_PATTERNS: PatternEntry[] = [
  // Progress & Feedback (1-10)
  p("game_001", "Progress Bar", "进度条", "gamification", "完成内容单元后进度条填充", ["general"], ["understand"], "fully_supported", "step_gate", "进度条SVG"),
  p("game_002", "XP Points", "经验值", "gamification", "完成任务获得积分", ["general"], ["apply"], "fully_supported", "step_gate", "积分数字显示"),
  p("game_003", "Level Up", "等级升级", "gamification", "XP积累到阈值触发升级动画", ["general"], ["apply"], "fully_supported", "step_reveal", "升级动画"),
  p("game_004", "Streak", "连胜", "gamification", "连续正确答案或每日登录计数", ["general"], ["apply"], "fully_supported", "step_gate", "连击计数器"),
  p("game_005", "Energy / Lives", "生命值", "gamification", "答错消耗生命值归零需等待", ["general"], ["apply"], "fully_supported", "step_gate", "心形生命条"),
  p("game_006", "Skill Mastery Bar", "技能掌握条", "gamification", "单一技能精通度独立追踪", ["general"], ["apply"], "fully_supported", "comparative", "技能进度条"),
  p("game_007", "Immediate Feedback", "即时反馈", "gamification", "提交答案后即时显示对错", ["general"], ["understand"], "fully_supported", "step_reveal", "对错动画反馈"),
  p("game_008", "Spaced Repetition Indicator", "间隔复习提示", "gamification", "遗忘曲线算法提示复习时机", ["general"], ["remember"], "partially_supported"),
  p("game_009", "Mastery Threshold", "精通阈值", "gamification", "达到N次连续正确才解锁", ["general"], ["apply"], "fully_supported", "step_gate", "阈值门控"),
  p("game_010", "Accuracy Rate Display", "正确率显示", "gamification", "实时显示本次练习准确率", ["general"], ["evaluate"], "fully_supported", "comparative", "正确率数字"),

  // Achievement & Reward (11-20)
  p("game_011", "Badge", "徽章", "gamification", "完成特定任务解锁徽章", ["general"], ["apply"], "fully_supported", "step_reveal", "徽章SVG图标"),
  p("game_012", "Achievement", "成就系统", "gamification", "隐藏或公开的多条件成就列表", ["general"], ["apply"], "fully_supported", "step_gate", "成就列表"),
  p("game_013", "Certificate", "证书", "gamification", "课程完成后生成可分享证书", ["general"], ["evaluate"], "partially_supported"),
  p("game_014", "Virtual Currency", "虚拟货币", "gamification", "完成任务获得代币可兑换", ["general"], ["apply"], "fully_supported", "step_gate", "货币图标+数字"),
  p("game_015", "Collectible Items", "可收集道具", "gamification", "特定行为触发道具掉落", ["general"], ["apply"], "fully_supported", "step_reveal", "道具收集动画"),
  p("game_016", "Content Unlock", "内容解锁", "gamification", "达成目标解锁新章节工具角色", ["general"], ["apply"], "fully_supported", "step_gate", "锁→解锁动画"),
  p("game_017", "Title", "称号", "gamification", "根据行为赋予特殊称号", ["general"], ["evaluate"], "fully_supported", "step_reveal", "称号显示"),
  p("game_018", "Trophy Room", "成就展示间", "gamification", "展示所有解锁成就的个人主页", ["general"], ["evaluate"], "partially_supported"),
  p("game_019", "Surprise Reward", "随机惊喜奖励", "gamification", "随机触发意外奖励", ["general"], ["apply"], "fully_supported", "step_reveal", "随机奖励动画"),
  p("game_020", "Milestone Celebration", "里程碑庆祝", "gamification", "到达重大节点触发全屏动画庆祝", ["general"], ["evaluate"], "fully_supported", "step_reveal", "庆祝动画"),

  // Competition & Social (21-29)
  p("game_021", "Leaderboard", "排行榜", "gamification", "实时显示用户相对排名", ["general"], ["evaluate"], "partially_supported"),
  p("game_022", "Segmented Leaderboard", "分段排行榜", "gamification", "只显示当前段位附近排名", ["general"], ["evaluate"], "partially_supported"),
  p("game_023", "PvP Quiz Battle", "实时对战测验", "gamification", "两名学习者实时答题比速比准", ["general"], ["apply"], "not_supported"),
  p("game_024", "Team Challenge", "团队协作挑战", "gamification", "小组共同完成目标贡献汇总积分", ["general"], ["apply", "create"], "not_supported"),
  p("game_025", "Guild / Study Group", "学习公会", "gamification", "加入学习小组共享进度与成就", ["general"], ["apply"], "not_supported"),
  p("game_026", "Friend Challenge", "好友挑战", "gamification", "邀请好友完成相同任务比较结果", ["general"], ["apply"], "not_supported"),
  p("game_027", "Collaborative Problem", "协作问题", "gamification", "多人共同解决单人无法完成的问题", ["general"], ["apply", "create"], "not_supported"),
  p("game_028", "Peer Voting", "同伴投票", "gamification", "对他人作品投票优质作品获奖", ["general"], ["evaluate"], "not_supported"),
  p("game_029", "Knowledge Sharing Reward", "知识分享奖励", "gamification", "解答他人问题获得积分声誉", ["general"], ["apply"], "not_supported"),

  // Narrative & Immersion (30-37)
  p("game_030", "Character / Avatar", "角色扮演", "gamification", "学习者选择定制代表角色", ["general"], ["apply"], "partially_supported"),
  p("game_031", "Quest Line", "任务线", "gamification", "学习内容包装为主线支线任务", ["general"], ["apply"], "fully_supported", "step_gate", "任务线进度"),
  p("game_032", "Story Arc", "剧情弧", "gamification", "内容进度对应故事发展弧线", ["general"], ["understand"], "partially_supported"),
  p("game_033", "World Building", "世界观", "gamification", "构建完整虚拟学习世界", ["general"], ["understand"], "not_supported"),
  p("game_034", "Branching Narrative", "分支叙事", "gamification", "学习者选择推动不同故事走向", ["language", "history"], ["apply"], "partially_supported", "step_gate", "分支选择"),
  p("game_035", "NPC Mentor", "NPC导师", "gamification", "固定角色全程陪伴引导", ["general"], ["understand"], "partially_supported"),
  p("game_036", "Lore Discovery", "世界观解锁", "gamification", "完成任务解锁背景故事片段", ["general"], ["understand"], "fully_supported", "step_gate", "故事片段解锁"),
  p("game_037", "Villain/Obstacle", "对立角色", "gamification", "引入学习障碍角色制造叙事张力", ["general"], ["analyze"], "partially_supported"),

  // Pacing & Tension (38-72)
  p("game_038", "Countdown Timer", "倒计时", "gamification", "限时完成任务超时扣分", ["general"], ["apply"], "fully_supported", "step_gate", "倒计时SVG弧"),
  p("game_039", "Speed Bonus", "速度奖励", "gamification", "快速答题获得额外积分", ["general"], ["apply"], "fully_supported", "step_gate", "速度加分"),
  p("game_040", "Multiplier", "连击加成", "gamification", "连续正确答案触发倍率积分", ["general"], ["apply"], "fully_supported", "step_gate", "倍率显示"),
  p("game_041", "Boss Level", "Boss关卡", "gamification", "单元结束时综合性挑战关卡", ["general"], ["apply", "analyze"], "fully_supported", "step_gate", "Boss关卡UI"),
  p("game_042", "Random Event", "随机事件", "gamification", "学习过程中随机插入特殊挑战", ["general"], ["apply"], "partially_supported"),
  p("game_043", "Daily Challenge", "每日挑战", "gamification", "每日刷新一道特殊挑战题", ["general"], ["apply"], "partially_supported"),
  p("game_044", "Difficulty Surge", "难度突增", "gamification", "识别答对率后动态提升难度", ["general"], ["apply"], "partially_supported"),
  p("game_045", "Near-Miss Feedback", "险些正确反馈", "gamification", "答错但提示差一步就对了", ["general"], ["apply"], "fully_supported", "step_reveal", "差一步提示动画"),
  p("game_046", "Power-Up Activation", "道具激活", "gamification", "在关键时刻主动使用提示跳过道具", ["general"], ["apply"], "fully_supported", "step_gate", "道具使用UI"),
  p("game_047", "Sudden Death Mode", "突然死亡模式", "gamification", "答错一次直接失败需重头来过", ["general"], ["apply"], "fully_supported", "step_gate", "失败重置"),
  p("game_048", "Step-Gate Revelation", "步进门控揭示", "gamification", "完成当前互动操作后才揭示下一步", ["general"], ["understand", "apply"], "fully_supported", "step_gate", "逐步解锁"),
  p("game_049", "Semantic Lock", "语义锁模式", "gamification", "数学答案直接作为游戏机制输入", ["math"], ["apply"], "fully_supported", "sandbox", "答案→游戏输入"),
  p("game_050", "Error-as-Teaching-Asset", "错误设计为教学资产", "gamification", "角色故意犯错学生需要发现并纠正", ["general"], ["analyze", "evaluate"], "fully_supported", "debugging", "发现纠正错误"),
  p("game_051", "Productive Failure First", "生产性失败先行", "gamification", "先让学生无指导下尝试合理失败再讲解", ["general"], ["apply", "analyze"], "partially_supported"),
  p("game_052", "Stealth Assessment", "隐蔽评估", "gamification", "在正常活动中嵌入评估学生不感知", ["general"], ["apply"], "partially_supported"),
  p("game_053", "Peer Identity Modeling", "同伴身份榜样", "gamification", "以多元化虚拟同伴角色展示学习过程", ["general"], ["understand"], "not_supported"),
  p("game_054", "Three-Phase Conceptual Progression", "三阶段概念递进", "gamification", "具象探索→表征过渡→抽象练习三阶段", ["math"], ["understand", "apply"], "fully_supported", "step_gate", "三阶段递进"),
  p("game_055", "High-Frequency Short Session", "高频短时节奏", "gamification", "每次学习控制在10-15分钟内高密度互动", ["general"], ["apply"], "partially_supported"),
  p("game_056", "Narrative Drama Format", "叙事剧场格式", "gamification", "将知识点包装为完整动画剧集", ["general"], ["understand"], "not_supported"),
  p("game_057", "Progressive Scaffolding for Errors", "三级递进错误脚手架", "gamification", "错误后依次简要提示→详细线索→完整示范", ["general"], ["apply"], "fully_supported", "step_gate", "三级提示"),
  p("game_058", "Game-as-Concept-Wrapper", "游戏即概念容器", "gamification", "整个游戏机制本身就是概念具象化", ["math"], ["understand", "apply"], "fully_supported", "metaphor", "概念游戏化"),
  p("game_059", "Skill Tree Adaptive Engine", "技能树自适应引擎", "gamification", "基于知识图谱的技能树自动调整", ["general"], ["apply"], "partially_supported"),
  p("game_060", "Tolerant Error Feedback", "宽容错误反馈", "gamification", "首次错误不扣分给予鼓励性提示允许重试", ["general"], ["apply"], "fully_supported", "step_reveal", "宽容反馈"),
  p("game_061", "Multi-Sensory Synchronized Input", "多感官同步输入", "gamification", "视觉动画+音效+触觉反馈同步呈现", ["general"], ["understand"], "not_supported"),
  p("game_062", "6E Inquiry Pedagogy Loop", "6E探究教学循环", "gamification", "Engage→Explore→Explain→Elaborate→Evaluate→Extend", ["general"], ["apply", "analyze"], "partially_supported"),
  p("game_063", "Knowledge Graph Diagnosis Entry", "知识图谱诊断入口", "gamification", "学习前快速诊断测试定位知识图谱位置", ["general"], ["evaluate"], "partially_supported"),
  p("game_064", "Treasure Map Spatial Navigation", "宝藏地图空间导航", "gamification", "将学习进度具象为地图上的空间旅程", ["math"], ["apply"], "fully_supported", "layered_diagram", "地图节点导航"),
  p("game_065", "Dual-Track Learning Mode", "双轨学习路径模式", "gamification", "同时提供结构化路径和自由探索两条并行轨道", ["general"], ["apply"], "partially_supported"),
  p("game_066", "Geometry Character Implicit Teaching", "几何体角色隐性教育", "gamification", "故事主角本身是几何体持续形状暗示", ["math"], ["understand"], "fully_supported", "metaphor", "几何角色SVG"),
  p("game_067", "Rhyme Encoding for Math Rules", "儿歌编码数学规则", "gamification", "将数学规律嵌入朗朗上口的儿歌", ["math"], ["remember"], "not_supported"),
  p("game_068", "Concept Activation Pre-Game", "概念激活前导游戏", "gamification", "正式教学前低难度趣味游戏激活图式", ["general"], ["understand"], "fully_supported", "sandbox", "前导小游戏"),
  p("game_069", "Quest Narrative Chain", "情境任务链叙事", "gamification", "通过NPC对话任务目标世界事件构建持续叙事", ["math"], ["apply"], "partially_supported"),
  p("game_070", "Learn-Practice-Compete Triad", "学练赛三维学习层", "gamification", "理解练习轨+高阶思维轨+流畅度竞争轨", ["math"], ["apply", "analyze"], "partially_supported"),
  p("game_071", "Fog-of-War Knowledge Unlock", "迷雾解锁知识发现", "gamification", "学习地图被迷雾覆盖答题正确驱散迷雾", ["general"], ["apply"], "fully_supported", "layered_diagram", "迷雾SVG+解锁"),
  p("game_072", "Animated Explanation with Embedded Interaction", "动画讲解嵌入式互动", "gamification", "讲解动画每2-3分钟强制插入手动操作点", ["general"], ["apply"], "partially_supported"),
];

// ── Combined Registry ──

export const PATTERN_LIBRARY: PatternEntry[] = [
  ...INTERACTIVE_PATTERNS,
  ...VISUALIZATION_PATTERNS,
  ...GAMIFICATION_PATTERNS,
];

// ── Lookup helpers ──

export function getPatternById(id: string): PatternEntry | undefined {
  return PATTERN_LIBRARY.find(p => p.id === id);
}

export function getPatternsByCapability(cap: SRTCCapability): PatternEntry[] {
  return PATTERN_LIBRARY.filter(p => p.srtcCapability === cap);
}

export function getSRTCSupportedPatterns(): PatternEntry[] {
  return PATTERN_LIBRARY.filter(p => p.srtcCapability !== "not_supported");
}

export function getPatternsBySubject(subject: SubjectArea): PatternEntry[] {
  return PATTERN_LIBRARY.filter(p => p.subjects.includes(subject));
}

export function getPatternsByCategory(category: PatternCategory): PatternEntry[] {
  return PATTERN_LIBRARY.filter(p => p.category === category);
}

// ── Subject Recommendations Matrix ──

export const SUBJECT_RECOMMENDATIONS: PatternRecommendation[] = [
  {
    subject: "math",
    interactionPatterns: [
      "interactive_056", "interactive_019", "interactive_061",
      "interactive_106", "interactive_108", "interactive_102",
      "interactive_085", "interactive_086", "interactive_088",
      "interactive_089", "interactive_081", "interactive_082",
    ],
    visualizationPatterns: [
      "viz_055", "viz_043", "viz_105", "viz_102", "viz_101",
      "viz_017", "viz_087", "viz_093", "viz_108",
    ],
    gamificationPatterns: [
      "game_006", "game_040", "game_041",
      "game_068", "game_065", "game_071",
      "game_054", "game_058", "game_064",
    ],
  },
  {
    subject: "physics",
    interactionPatterns: [
      "interactive_057", "interactive_058", "interactive_056",
      "interactive_067", "interactive_033",
    ],
    visualizationPatterns: [
      "viz_047", "viz_031", "viz_061", "viz_053", "viz_054",
    ],
    gamificationPatterns: [
      "game_031", "game_024", "game_039",
    ],
  },
  {
    subject: "chemistry",
    interactionPatterns: [
      "interactive_059", "interactive_024", "interactive_027",
      "interactive_066",
    ],
    visualizationPatterns: [
      "viz_048", "viz_035", "viz_056",
    ],
    gamificationPatterns: [
      "game_015", "game_022",
    ],
  },
  {
    subject: "biology",
    interactionPatterns: [
      "interactive_032", "interactive_038", "interactive_057",
      "interactive_042",
    ],
    visualizationPatterns: [
      "viz_049", "viz_010", "viz_060", "viz_009",
    ],
    gamificationPatterns: [
      "game_033", "game_024",
    ],
  },
  {
    subject: "language",
    interactionPatterns: [
      "interactive_048", "interactive_016", "interactive_026",
      "interactive_044", "interactive_023",
    ],
    visualizationPatterns: [
      "viz_045", "viz_064", "viz_004",
    ],
    gamificationPatterns: [
      "game_004", "game_035", "game_034",
    ],
  },
  {
    subject: "programming",
    interactionPatterns: [
      "interactive_062", "interactive_020", "interactive_029",
      "interactive_038",
    ],
    visualizationPatterns: [
      "viz_034", "viz_041", "viz_003",
    ],
    gamificationPatterns: [
      "game_012", "game_025",
    ],
  },
  {
    subject: "history",
    interactionPatterns: [
      "interactive_052", "interactive_034", "interactive_009",
      "interactive_064",
    ],
    visualizationPatterns: [
      "viz_042", "viz_035", "viz_016",
    ],
    gamificationPatterns: [
      "game_030", "game_033", "game_032",
    ],
  },
  {
    subject: "data_science",
    interactionPatterns: [
      "interactive_065", "interactive_040", "interactive_022",
    ],
    visualizationPatterns: [
      "viz_070", "viz_075", "viz_076", "viz_057",
    ],
    gamificationPatterns: [
      "game_043", "game_029",
    ],
  },
  {
    subject: "general",
    interactionPatterns: [
      "interactive_001", "interactive_027", "interactive_036",
      "interactive_056",
    ],
    visualizationPatterns: [
      "viz_001", "viz_003", "viz_004", "viz_041",
    ],
    gamificationPatterns: [
      "game_001", "game_007", "game_011", "game_031",
    ],
  },
];

// ── Combination Rules (5 principles) ──

export interface CombinationRule {
  id: string;
  name: string;
  description: string;
  check: (patterns: PatternEntry[]) => { pass: boolean; message: string };
}

export const COMBINATION_RULES: CombinationRule[] = [
  {
    id: "cognitive_load_symmetry",
    name: "认知负荷对称原则",
    description: "若讲授阶段使用高复杂度模拟动画，练习阶段应从低负荷模式起步",
    check: (patterns) => {
      const hasHighComplexSim = patterns.some(
        p => p.category === "simulation" || (p.category === "animation" && p.id.startsWith("viz_04"))
      );
      const hasLowLoadPractice = patterns.some(
        p => p.category === "assessment" && ["remember", "understand"].some(l => p.bloomLevels.includes(l))
      );
      if (hasHighComplexSim && !hasLowLoadPractice) {
        return { pass: false, message: "高复杂度模拟后缺少低负荷练习模式" };
      }
      return { pass: true, message: "认知负荷配置合理" };
    },
  },
  {
    id: "motivation_balance",
    name: "内外动机平衡原则",
    description: "内在动机驱动与外在动机驱动的比例建议为6:4",
    check: (patterns) => {
      const gamePatterns = patterns.filter(p => p.category === "gamification");
      if (gamePatterns.length === 0) return { pass: true, message: "无游戏化模式" };
      const intrinsicIds = new Set([
        "game_006", "game_007", "game_009", "game_016", "game_031",
        "game_032", "game_041", "game_045", "game_048", "game_050",
      ]);
      const intrinsicCount = gamePatterns.filter(p => intrinsicIds.has(p.id)).length;
      const ratio = intrinsicCount / gamePatterns.length;
      if (ratio < 0.4) {
        return { pass: false, message: `内在动机占比过低 (${(ratio * 100).toFixed(0)}%)，建议≥60%` };
      }
      return { pass: true, message: "内外动机比例合理" };
    },
  },
  {
    id: "static_dynamic_alternation",
    name: "动静交替原则",
    description: "连续两个可视化模式不应同为静态或同为高刺激模拟动画",
    check: (patterns) => {
      const vizPatterns = patterns.filter(p =>
        ["static_graphic", "animation", "interactive_viz", "data_viz"].includes(p.category)
      );
      for (let i = 1; i < vizPatterns.length; i++) {
        if (vizPatterns[i].category === vizPatterns[i - 1].category &&
            vizPatterns[i].category === "static_graphic") {
          return { pass: false, message: "连续两个静态图形模式，建议插入动态模式" };
        }
      }
      return { pass: true, message: "动静交替合理" };
    },
  },
  {
    id: "higher_order_ending",
    name: "高阶收尾原则",
    description: "课程最后一个互动模式应对应布鲁姆分析/评价/创造层次",
    check: (patterns) => {
      const interactivePatterns = patterns.filter(p =>
        ["assessment", "fill_construct", "drag_drop", "sequence_match", "dialogue", "simulation", "creation"].includes(p.category)
      );
      if (interactivePatterns.length === 0) return { pass: true, message: "无互动模式" };
      const last = interactivePatterns[interactivePatterns.length - 1];
      const hasHighOrder = last.bloomLevels.some(l => ["analyze", "evaluate", "create"].includes(l));
      if (!hasHighOrder) {
        return { pass: false, message: `最后的互动模式 "${last.nameCn}" 缺少高阶认知层次` };
      }
      return { pass: true, message: "高阶收尾合理" };
    },
  },
  {
    id: "ghost_effect_protection",
    name: "幽灵效应防护原则",
    description: "使用高幽灵效应风险机制时必须配套内在动机机制",
    check: (patterns) => {
      const highRiskIds = new Set([
        "game_038", "game_019", "game_047", "game_004", "game_005",
      ]);
      const intrinsicIds = new Set([
        "game_031", "game_006", "game_007", "game_041", "game_048",
      ]);
      const hasHighRisk = patterns.some(p => highRiskIds.has(p.id));
      const hasIntrinsic = patterns.some(p => intrinsicIds.has(p.id));
      if (hasHighRisk && !hasIntrinsic) {
        return { pass: false, message: "高幽灵效应风险机制缺少内在动机机制对冲" };
      }
      return { pass: true, message: "幽灵效应防护合理" };
    },
  },
];

// ── Recommendation Query ──

export function recommendForSubject(subject: SubjectArea): PatternRecommendation | undefined {
  return SUBJECT_RECOMMENDATIONS.find(r => r.subject === subject);
}

export function recommendForTopic(topic: string): PatternRecommendation {
  if (/加法|减法|乘法|除法|算术|分数|小数|百分比|几何|代数|函数|方程|勾股|三角/.test(topic)) {
    return SUBJECT_RECOMMENDATIONS.find(r => r.subject === "math")!;
  }
  if (/光|声|电|力|重力|热|温度|磁|能量|物理/.test(topic)) {
    return SUBJECT_RECOMMENDATIONS.find(r => r.subject === "physics")!;
  }
  if (/化学|元素|反应|分子|原子/.test(topic)) {
    return SUBJECT_RECOMMENDATIONS.find(r => r.subject === "chemistry")!;
  }
  if (/细胞|器官|生态|植物|动物|遗传|进化|生物/.test(topic)) {
    return SUBJECT_RECOMMENDATIONS.find(r => r.subject === "biology")!;
  }
  if (/语文|英语|阅读|写作|语法|词汇/.test(topic)) {
    return SUBJECT_RECOMMENDATIONS.find(r => r.subject === "language")!;
  }
  if (/算法|排序|编程|代码|计算机|数据结构|递归/.test(topic)) {
    return SUBJECT_RECOMMENDATIONS.find(r => r.subject === "programming")!;
  }
  if (/历史|朝代|战争|革命|文明/.test(topic)) {
    return SUBJECT_RECOMMENDATIONS.find(r => r.subject === "history")!;
  }
  if (/数据|统计|概率|回归|机器学习/.test(topic)) {
    return SUBJECT_RECOMMENDATIONS.find(r => r.subject === "data_science")!;
  }
  return SUBJECT_RECOMMENDATIONS.find(r => r.subject === "general")!;
}
