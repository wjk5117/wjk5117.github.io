// Both the site dialog and the optional Distill layout share this index.
const ninja = document.querySelector('ninja-keys');
const searchChinese = document.documentElement.lang === 'zh-Hans';
const editionPrefix = searchChinese ? "/zh" : "";

// add the home and posts menu items
const searchEntries = [{
    id: "nav-about",
    title: "About",
    description: "Research and publications by Jike Wang (王纪科), a postdoctoral researcher at Singapore Management University studying magnetic sensing and mobile robotics.",
    section: "Navigation",
    href: editionPrefix + "/",
    handler: () => {
      window.location.href = editionPrefix + "/";
    },
  },{id: "nav-publications",
          title: "Publications",
          description: "Papers by Jike Wang and collaborators on magnetic sensing, robotics and mobile systems, with abstracts, full text, code and citations.",
          section: "Navigation",href: editionPrefix + "/publications/",
          handler: () => {
            window.location.href = editionPrefix + "/publications/";
          },
        },{id: "nav-projects",
          title: "Projects",
          description: "Research on magnetic sensing for infrastructure, mobile systems, and robotics.",
          section: "Navigation",href: editionPrefix + "/projects/",
          handler: () => {
            window.location.href = editionPrefix + "/projects/";
          },
        },{id: "nav-news",
          title: "News",
          description: "Research updates, talks, awards and academic milestones from Jike Wang.",
          section: "Navigation",href: editionPrefix + "/news/",
          handler: () => {
            window.location.href = editionPrefix + "/news/";
          },
        },{id: "nav-cv",
          title: "CV",
          description: "Jike Wang’s academic CV, including his position at Singapore Management University, education, publications, presentations, awards and service.",
          section: "Navigation",
            
            resources: {pdf: "/assets/pdf/jikewang_cv_latest.pdf?v=1798531398"},href: editionPrefix + "/cv/",
          handler: () => {
            window.location.href = editionPrefix + "/cv/";
          },
        },{
    id: "nav-experiments",
    title: searchChinese ? "交互图表索引" : "Interactive figure index",
    description: "interactive demos experiments figure index 互动演示 互动实验 交互图表索引 演示合集",
    section: "Navigation",
    href: editionPrefix + "/projects/experiments/",
    handler() { window.location.href = this.href; },
  },
  {
    id: "nav-observatory",
    title: searchChinese ? "磁场观测站" : "Magnetic Observatory",
    description: "Magnetic Observatory magnetic sensing interactive tour 磁场观测站 磁感知 交互体验 互动导览",
    section: "Navigation",
    href: editionPrefix + "/projects/observatory/",
    handler() { window.location.href = this.href; },
  },
  {
    id: "nav-gallery",
    title: searchChinese ? "论文三维图览" : "3D publication gallery",
    description: "3D models 3D gallery gallery figures illustrations 三维图览 3D模型 三维模型 论文插图",
    section: "Navigation",
    href: editionPrefix + "/publications/?view=gallery",
    handler() { window.location.href = this.href; },
  },
  {
    id: "nav-background",
    title: searchChinese ? "个人简介" : "Background",
    description: "bio biography collaborators background experience 教育背景 个人简介 合作者 合作团队",
    section: "Navigation",
    href: editionPrefix + "/#background",
    handler() { window.location.href = this.href; },
  },{
      id: "project-maglens",
      title: "MagLens — Mobile Magnetic Imaging",
      href: editionPrefix + "/projects/maglens_project/",
      art: "maglens",
      venue: "SenSys 2026",
      description: "SenSys 2026 A handheld scanner traces the outline of steel bars and measures how deep they lie in concrete.",
      section: "Projects",
      handler: () => { window.location.href = editionPrefix + "/projects/maglens_project/"; },
    },{
        id: "demo-maglens-interactive",
        title: searchChinese ? "对照试验墙实景和钢筋重建图" : "Compare the wall with its magnetic image",
        description: "interactive Compare the wall with its magnetic image 对照试验墙实景和钢筋重建图 concrete wall nine scans rebar image 混凝土 墙体 九次扫描 成像 MagLens interactive demo experiment 互动演示",
        venue: "MagLens",
        
        preview: "/assets/research/previews/maglens-interactive.webp?48009b6d57408243a645486847d68661",
        featured: true,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/maglens_project/#interactive",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-maglens-overview",
        title: searchChinese ? "辨认弯折和交叉的钢筋" : "Find bends and crossings in rebar",
        description: "overview Find bends and crossings in rebar 辨认弯折和交叉的钢筋 shape scan overlap contours IoU 轮廓 交并比 重建 形状 拐角 MagLens interactive demo experiment 互动演示",
        venue: "MagLens",
        
        preview: "/assets/research/previews/maglens-overview.webp?4fdf482aa8a0b7d7d98472ace6f7320b",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/maglens_project/#overview",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-maglens-hardware",
        title: searchChinese ? "比较直线和旋转扫描的覆盖面积" : "Compare two scan paths",
        description: "hardware Compare two scan paths 比较直线和旋转扫描的覆盖面积 linear rotary coverage area sensors 传感器 阵列 旋转 扫描面积 扫描仪 MagLens interactive demo experiment 互动演示",
        venue: "MagLens",
        
        preview: "/assets/research/previews/maglens-hardware.webp?d07e2ba6f2e33b450f9bd218963e60a4",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/maglens_project/#hardware",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-maglens-corrosion",
        title: searchChinese ? "观察钢筋在 72 小时内的锈蚀变化" : "Track 72 hours of corrosion",
        description: "corrosion Track 72 hours of corrosion 观察钢筋在 72 小时内的锈蚀变化 caliper diameter corrosion rebar 生锈 锈蚀 腐蚀 直径 卡尺 钢筋 72 MagLens interactive demo experiment 互动演示",
        venue: "MagLens",
        
        preview: "/assets/research/previews/maglens-corrosion.webp?222f6bca850c1e14b43b3abda17ad6db",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/maglens_project/#corrosion",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-maglens-results",
        title: searchChinese ? "钢筋埋得越深，成像误差有多大？" : "How deep can MagLens see?",
        description: "results How deep can MagLens see? 钢筋埋得越深，成像误差有多大？ depth distance reconstruction contour error pre-magnetization 深度 测距 轮廓 预磁化 MagLens interactive demo experiment 互动演示",
        venue: "MagLens",
        
        preview: "/assets/research/previews/maglens-results.webp?5bd9af07f370c041467e97cd867d0c22",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/maglens_project/#results",
        handler() { window.location.href = this.href; },
      },{
      id: "project-dualstrike",
      title: "DualStrike — Magnetic Eavesdropping \u0026 Injection on Hall-effect Keyboards",
      href: editionPrefix + "/projects/dualstrike_project/",
      art: "dualstrike",
      venue: "NDSS 2026",
      description: "NDSS 2026 An electromagnet beneath a Hall-effect keyboard can trigger a keystroke without moving the key.",
      section: "Projects",
      handler: () => { window.location.href = editionPrefix + "/projects/dualstrike_project/"; },
    },{
        id: "demo-dualstrike-injection",
        title: searchChinese ? "键帽没动，屏幕上怎么出现了 K？" : "Trigger K without touching the key",
        description: "injection Trigger K without touching the key 键帽没动，屏幕上怎么出现了 K？ keystroke injection eavesdropping electromagnet hall keyboard 按键注入 窃听 电磁铁 磁轴 霍尔 键盘 DualStrike interactive demo experiment 互动演示",
        venue: "DualStrike",
        
        preview: "/assets/research/previews/dualstrike-injection.webp?8e2a2e69ef2d6e103defb642a3808031",
        featured: true,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/dualstrike_project/#injection",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-dualstrike-results",
        title: searchChinese ? "各项实验用了哪些键盘？" : "Which keyboards were tested?",
        description: "results Which keyboards were tested? 各项实验用了哪些键盘？ study test scope six keyboard models sample 实验范围 样本 六款键盘 DualStrike interactive demo experiment 互动演示",
        venue: "DualStrike",
        
        preview: "/assets/research/previews/dualstrike-results.webp?1fecd1476b7e6f36466aab842da7cf89",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/dualstrike_project/#results",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-dualstrike-interactive",
        title: searchChinese ? "按下磁轴键帽，观察传感器" : "Press a magnetic key",
        description: "interactive Press a magnetic key 按下磁轴键帽，观察传感器 hall keyboard keycap switch 键盘 按键 霍尔 开关 DualStrike interactive demo experiment 互动演示",
        venue: "DualStrike",
        
        preview: "/assets/research/previews/dualstrike-interactive.webp?2be532f847b5c8c1242e04b0910e1aeb",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/dualstrike_project/#interactive",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-dualstrike-defense",
        title: searchChinese ? "对比两种传感器屏蔽方案" : "Compare two shielding designs",
        description: "defense Compare two shielding designs 对比两种传感器屏蔽方案 shielding protection hardware 磁轴键盘 霍尔传感器 安全 防护 屏蔽 DualStrike interactive demo experiment 互动演示",
        venue: "DualStrike",
        
        preview: "/assets/research/previews/dualstrike-defense.webp?e75a329bbecdb0161490c002b00a7815",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/dualstrike_project/#defense",
        handler() { window.location.href = this.href; },
      },{
      id: "project-polaris",
      title: "Polaris — Vision-free Magnetic Fiducials",
      href: editionPrefix + "/projects/polaris_project/",
      art: "polaris",
      venue: "MobiCom 2024",
      description: "MobiCom 2024 A robot reads magnetic tags in the floor to correct its position and heading without a camera.",
      section: "Projects",
      handler: () => { window.location.href = editionPrefix + "/projects/polaris_project/"; },
    },{
        id: "demo-polaris-headings",
        title: searchChinese ? "从五个方向驶过磁标记" : "Approach a tag from five angles",
        description: "headings Approach a tag from five angles 从五个方向驶过磁标记 robot car heading angle error localization 定位 误差 航向 航向误差 定位误差 机器人 小车 磁标记 Polaris interactive demo experiment 互动演示",
        venue: "Polaris",
        
        preview: "/assets/research/previews/polaris-headings.webp?c4ce475b2a686a9be23cdf24747cb0f3",
        featured: true,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/polaris_project/#headings",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-polaris-interactive",
        title: searchChinese ? "转动磁铁，观察三位编码" : "Rotate a magnet to change the code",
        description: "interactive Rotate a magnet to change the code 转动磁铁，观察三位编码 orientation disc bits encoding MOSK 磁铁 角度 编码 Polaris interactive demo experiment 互动演示",
        venue: "Polaris",
        
        preview: "/assets/research/previews/polaris-interactive.webp?a2b6e33869cb91c423ff715267b63569",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/polaris_project/#interactive",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-polaris-recording",
        title: searchChinese ? "回放小车驶过标记时的信号" : "Replay the magnetic field readings",
        description: "recording Replay the magnetic field readings 回放小车驶过标记时的信号 samples magnetic field measurement sensor array 传感器 实验 信号 磁场 数据 阵列 Polaris interactive demo experiment 互动演示",
        venue: "Polaris",
        
        preview: "/assets/research/previews/polaris-recording.webp?f95f7812126b8ab48f39f6739c306428",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/polaris_project/#recording",
        handler() { window.location.href = this.href; },
      },{
      id: "project-metro",
      title: "METRO — Magnetic Road Markings for All-weather Perception",
      href: editionPrefix + "/projects/metro_project/",
      art: "metro",
      venue: "SenSys 2023",
      description: "SenSys 2023 A car reads magnetic road markings even when rain, snow or dust obscures the paint.",
      section: "Projects",
      handler: () => { window.location.href = editionPrefix + "/projects/metro_project/"; },
    },{
        id: "demo-metro-decoder",
        title: searchChinese ? "读出雪下的道路箭头" : "Decode an arrow under snow",
        description: "decoder Decode an arrow under snow 读出雪下的道路箭头 three magnets tag arrow left turn magnetic marking road 汽车 磁铁 道路 标线 雪地 雪地箭头 箭头 转弯 磁标记 METRO interactive demo experiment 互动演示",
        venue: "METRO",
        
        preview: "/assets/research/previews/metro-decoder.webp?38b70806b0385bd447e6a9cc243507e7",
        featured: true,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/metro_project/#decoder",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-metro-interactive",
        title: searchChinese ? "对比相机和磁传感器在雪地里的表现" : "Compare the camera and the magnetic reader",
        description: "interactive Compare the camera and the magnetic reader 对比相机和磁传感器在雪地里的表现 snow visibility weather detection 雪天 雨雪 道路 识别率 METRO interactive demo experiment 互动演示",
        venue: "METRO",
        
        preview: "/assets/research/previews/metro-interactive.webp?8925a89126a45e5a07f62b1cf865599e",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/metro_project/#interactive",
        handler() { window.location.href = this.href; },
      },{
        id: "demo-metro-results",
        title: searchChinese ? "调节车载传感器的离地高度" : "Adjust the car’s sensor height",
        description: "results Adjust the car’s sensor height 调节车载传感器的离地高度 clearance detection ground car road array 离地间隙 检出率 底盘高度 离地高度 车道线 METRO interactive demo experiment 互动演示",
        venue: "METRO",
        
        preview: "/assets/research/previews/metro-results.webp?3c494d6931f9cb7ee37a8ba40bdcf59e",
        featured: false,
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + "/projects/metro_project/#results",
        handler() { window.location.href = this.href; },
      },{
      id: "paper-chen2026oralsense",
      title: "OralSense: Versatile, Accurate Oral Sensing With Customizable Magnets · TMC 2026",
      href: editionPrefix + "/publications/#chen2026oralsense",
      venue: "TMC 2026",
      art: "oralsense",
      name: "OralSense",
      resources: {},
      description: "TMC 2026 Zhenyu Chen, Jike Wang, Ye Huang, Xiaomeng Chen, Xinbing Wang, Dongyao Chen IEEE Transactions on Mobile Computing 10.1109/TMC.2026.3688797",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#chen2026oralsense"; },
    },{
      id: "paper-wang2026mutouch",
      title: "μTouch: Enabling Accurate, Lightweight Self-Touch Sensing with Passive Magnets · PerCom 2026",
      href: editionPrefix + "/publications/#wang2026mutouch",
      venue: "PerCom 2026",
      art: "mutouch",
      name: "μTouch",
      resources: {"code":"https://github.com/Wangmerlyn/muTouch","pdf":"/assets/pdf/muTouch_PerCom26.pdf","preprint":true},
      description: "PerCom 2026 Siyuan Wang, Ke Li, Jingyuan Huang, Jike Wang, Cheng Zhang, Alanson Sample, Dongyao Chen 2026 IEEE International Conference on Pervasive Computing and Communications (PerCom) 10.1109/PerCom67906.2026.11524446",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2026mutouch"; },
    },{
      id: "paper-wang2026freeloop",
      title: "FreeLoop: Enhancing Traffic Safety and Efficiency by Replacing Left Turns with Right-turning Loops · TURC 2026",
      href: editionPrefix + "/publications/#wang2026freeloop",
      venue: "TURC 2026",
      art: "freeloop",
      name: "FreeLoop",
      resources: {"pdf":"https://dl.acm.org/doi/pdf/10.1145/3833142.3833146"},
      description: "TURC 2026 Jike Wang, Xinbing Wang, Dongyao Chen Proceedings of the ACM Turing Award Celebration Conference - China 2026 10.1145/3833142.3833146",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2026freeloop"; },
    },{
      id: "paper-wang2026maglens",
      title: "MagLens: Bringing Mobile, Fine-Grained Imaging to Ferrous Building Structures · SenSys 2026",
      href: editionPrefix + "/publications/#wang2026maglens",
      venue: "SenSys 2026",
      art: "maglens",
      name: "MagLens",
      resources: {"video":"https://www.youtube.com/watch?v=O8RVni54Cvo","pdf":"/assets/pdf/MagLens_SenSys26.pdf","demo":"https://www.youtube.com/watch?v=kVdnaYOYC8w"},
      description: "SenSys 2026 Jike Wang, Yasha Iravantchi, Mingke Wang, Alanson Sample, Kang Geun Shin, Xinbing Wang, Dongyao Chen Proceedings of the 2026 ACM/IEEE International Conference on Embedded Artificial Intelligence and Sensing Systems 10.1145/3774906.3802749",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2026maglens"; },
    },{
      id: "paper-chen2026dualstrike",
      title: "DualStrike: Accurate, Real-time Eavesdropping and Injection of Keystrokes on Commodity Keyboards · NDSS 2026",
      href: editionPrefix + "/publications/#chen2026dualstrike",
      venue: "NDSS 2026",
      art: "dualstrike",
      name: "DualStrike",
      resources: {"pdf":"/assets/pdf/DualStrike_NDSS26.pdf","code":"https://github.com/blankchenxm/DualStrike"},
      description: "NDSS 2026 Xiaomeng Chen, Jike Wang, Zhenyu Chen, Qi Alfred Chen, Xinbing Wang, Dongyao Chen Network and Distributed System Security Symposium (NDSS) 10.14722/ndss.2026.230046",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#chen2026dualstrike"; },
    },{
      id: "paper-wang2024polaris",
      title: "Polaris: Accurate, Vision-free Fiducials for Mobile Robots with Magnetic Constellation · MobiCom 2024",
      href: editionPrefix + "/publications/#wang2024polaris",
      venue: "MobiCom 2024",
      art: "polaris",
      name: "Polaris",
      resources: {"code":"https://github.com/wjk5117/Polaris","video":"https://www.youtube.com/watch?v=gdAEeNdMJk0","pdf":"/assets/pdf/Polaris_MobiCom24-compressed.pdf"},
      description: "MobiCom 2024 Jike Wang, Yasha Iravantchi, Alanson Sample, Kang G. Shin, Xinbing Wang, Dongyao Chen Proceedings of the 30th Annual International Conference on Mobile Computing and Networking 10.1145/3636534.3690711",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2024polaris"; },
    },{
      id: "paper-wang2024demo",
      title: "Demo: Implementation and Benchmark of Magnetic Tracking on Mobile Platforms · AdaAIoTSys 2024",
      href: editionPrefix + "/publications/#wang2024demo",
      venue: "AdaAIoTSys 2024",
      art: "demo",
      name: "Mobile tracking",
      resources: {"pdf":"/assets/pdf/Demo_AdaAIoTSys24.pdf"},
      description: "AdaAIoTSys 2024 Zhenyu Chen, Jike Wang, Dongyao Chen Proceedings of the 2024 Workshop on Adaptive AIoT Systems 10.1145/3662007.3663885",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2024demo"; },
    },{
      id: "paper-wang2023metro",
      title: "METRO: Magnetic Road Markings for All-weather, Smart Roads · SenSys 2023",
      href: editionPrefix + "/publications/#wang2023metro",
      venue: "SenSys 2023",
      art: "metro",
      name: "METRO",
      resources: {"code":"https://github.com/wjk5117/METRO","pdf":"/assets/pdf/METRO_SenSys23.pdf"},
      description: "SenSys 2023 Jike Wang, Shanmu Wang, Yasha Iravantchi, Mingke Wang, Alanson Sample, Kang G. Shin, Xinbing Wang, Chenghu Zhou, Dongyao Chen Proceedings of the 21st ACM Conference on Embedded Networked Sensor Systems 10.1145/3625687.3625809",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2023metro"; },
    },{
      id: "news-announcement_14",
      title: searchChinese ? "入职新加坡管理大学" : "Joining Singapore Management University",
      description: "Joining Singapore Management University 入职新加坡管理大学 work",
      venue: "2026.11",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_14",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_13",
      title: searchChinese ? "在上海交通大学获博士学位" : "Doctoral graduation from Shanghai Jiao Tong University",
      description: "Doctoral graduation from Shanghai Jiao Tong University 在上海交通大学获博士学位 degree",
      venue: "2026.06",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_13",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_12",
      title: searchChinese ? "获 ACM SIGBED 学生差旅奖" : "ACM SIGBED Student Travel Award",
      description: "ACM SIGBED Student Travel Award 获 ACM SIGBED 学生差旅奖 award",
      venue: "2026.03",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_12",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_11",
      title: searchChinese ? "MagLens 获 SenSys 2026 录用" : "MagLens accepted at SenSys 2026",
      description: "MagLens accepted at SenSys 2026 MagLens 获 SenSys 2026 录用 paper",
      venue: "2026.01",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_11",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_10",
      title: searchChinese ? "μTouch 获 PerCom 2026 录用" : "μTouch accepted at PerCom 2026",
      description: "μTouch accepted at PerCom 2026 μTouch 获 PerCom 2026 录用 paper",
      venue: "2025.12",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_10",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_9",
      title: searchChinese ? "获 AIoTSys 2025 最佳报告奖" : "Best Presentation Award at AIoTSys 2025",
      description: "Best Presentation Award at AIoTSys 2025 获 AIoTSys 2025 最佳报告奖 award",
      venue: "2025.08",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_9",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_8",
      title: searchChinese ? "DualStrike 获 NDSS 2026 录用" : "DualStrike accepted at NDSS 2026",
      description: "DualStrike accepted at NDSS 2026 DualStrike 获 NDSS 2026 录用 paper",
      venue: "2025.07",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_8",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_4",
      title: searchChinese ? "担任 MobiCom 2025 研究成果评审委员会委员" : "MobiCom 2025 Artifact Evaluation Committee",
      description: "MobiCom 2025 Artifact Evaluation Committee 担任 MobiCom 2025 研究成果评审委员会委员 service",
      venue: "2025.04",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_4",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_3",
      title: searchChinese ? "获国家奖学金" : "National Scholarship",
      description: "National Scholarship 获国家奖学金 award",
      venue: "2024.12",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_3",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_6",
      title: searchChinese ? "在 MobiCom 2024 介绍 Polaris" : "Polaris presentation at MobiCom 2024",
      description: "Polaris presentation at MobiCom 2024 在 MobiCom 2024 介绍 Polaris talk",
      venue: "2024.11",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_6",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_7",
      title: searchChinese ? "应邀在微软亚洲研究院作报告" : "Invited talk at Microsoft Research Asia",
      description: "Invited talk at Microsoft Research Asia 应邀在微软亚洲研究院作报告 talk",
      venue: "2024.11",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_7",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_1",
      title: searchChinese ? "Polaris 获 MobiCom 2024 录用" : "Polaris accepted at MobiCom 2024",
      description: "Polaris accepted at MobiCom 2024 Polaris 获 MobiCom 2024 录用 paper",
      venue: "2024.06",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_1",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_5",
      title: searchChinese ? "在 SenSys 2023 介绍 METRO" : "METRO presentation at SenSys 2023",
      description: "METRO presentation at SenSys 2023 在 SenSys 2023 介绍 METRO talk",
      venue: "2023.11",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_5",
      handler() { window.location.href = this.href; },
    },{
      id: "news-announcement_2",
      title: searchChinese ? "METRO 获 SenSys 2023 录用" : "METRO accepted at SenSys 2023",
      description: "METRO accepted at SenSys 2023 METRO 获 SenSys 2023 录用 paper",
      venue: "2023.09",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + "/news/#announcement_2",
      handler() { window.location.href = this.href; },
    },{
        id: 'social-email',
        title: 'email',
        section: 'Socials',
        href: "mailto:%6A%6B%77%61%6E%67@%73%6D%75.%65%64%75.%73%67",
        handler: () => {
          window.open("mailto:%6A%6B%77%61%6E%67@%73%6D%75.%65%64%75.%73%67", "_blank");
        },
      },{
        id: 'social-github',
        title: 'GitHub',
        section: 'Socials',
        href: "https://github.com/wjk5117",
        handler: () => {
          window.open("https://github.com/wjk5117", "_blank");
        },
      },{
        id: 'social-linkedin',
        title: 'LinkedIn',
        section: 'Socials',
        href: "https://www.linkedin.com/in/jike-wang-ba1815186",
        handler: () => {
          window.open("https://www.linkedin.com/in/jike-wang-ba1815186", "_blank");
        },
      },{
        id: 'social-orcid',
        title: 'ORCID',
        section: 'Socials',
        href: "https://orcid.org/0009-0003-7145-4608",
        handler: () => {
          window.open("https://orcid.org/0009-0003-7145-4608", "_blank");
        },
      },{
        id: 'social-scholar',
        title: 'Google Scholar',
        section: 'Socials',
        href: "https://scholar.google.com/citations?user=L90n6MUAAAAJ",
        handler: () => {
          window.open("https://scholar.google.com/citations?user=L90n6MUAAAAJ", "_blank");
        },
      },];

{
  const sections = { Navigation: "导航", Projects: "研究项目", Publications: "论文", Socials: "联系方式" };
  const pages = {
    "nav-about": {"title":"个人主页","description":"王纪科，新加坡管理大学博士后研究员，研究方向包括无线感知、移动机器人与智能物联网。"},"nav-cv": {"title":"简历","description":"王纪科的教育背景、工作经历、研究项目、论文、学术报告、获奖情况及学术服务。"},"nav-news": {"title":"动态","description":"王纪科的学术报告、论文录用、获奖消息和近况。"},"nav-projects": {"title":"项目","description":"王纪科与合作者在磁感知方面的研究，包括道路标线识别、机器人定位、混凝土内部成像和磁轴键盘安全。"},"nav-publications": {"title":"论文","description":"王纪科与合作者发表的论文。每篇附有中文导读、英文摘要和引用信息，可按年份、会议或期刊检索。"},"project-dualstrike": {"title":"DualStrike · 磁轴键盘的输入安全","description":"键帽没动，电脑为什么会收到输入？DualStrike 展示了磁轴键盘面临的按键注入和窃听风险。"},"project-maglens": {"title":"MagLens · 混凝土内部钢筋成像","description":"手持扫描仪在混凝土表面测量磁场，重建内部钢筋的轮廓，并估计钢筋的埋深。"},"project-metro": {"title":"METRO · 全天候磁性道路标线","description":"当积雪遮住车道线和转向箭头时，车辆仍可通过路面磁性标记读取这些信息。"},"project-polaris": {"title":"Polaris · 移动机器人的磁性定位标记","description":"机器人利用地面磁性标记校正位置和航向，即使标记被遮住也能定位。"},};
  const papers = {"paper-chen2026oralsense": {"title":"OralSense：用可定制的磁体感知口腔动作","summary":"刷牙时，怎样判断牙刷正在清洁哪个牙面？我们在刷头背面装了一枚小磁体，用固定在脸颊两侧的传感器跟踪它的运动。在 21 人参与的实验中，系统区分 16 个牙面的准确率为 93.8%。换用另一种磁性部件，同一套设备还能用于无声语音识别。在 6 人参与的实验中，系统识别 71 种词语和指令的准确率为 95.2%。"},"paper-wang2026mutouch": {"title":"μTouch：利用无源磁体识别触摸面部和抓挠等动作","summary":"μTouch 用眼镜上的磁力计感知指环的运动，判断手指碰到了脸上的哪个部位。换用皮肤贴片和指尖的磁性附件，还能检测抓挠。为新用户微调模型时，每个动作只需采集 3 秒的数据。触脸实验把七个面部区域和“未触碰”分成八类，平均识别准确率为 93.41%。抓挠检测的平均准确率为 94.63%。"},"paper-wang2026freeloop": {"title":"FreeLoop：以连续右转替代左转的路口通行方案","summary":"在拥堵的路口，绕街区连续右转有时比排队等候左转更快。FreeLoop 利用现有路网寻找绕行路线，再比较通行时间和油耗。我们用 SUMO 模拟了多条路线在拥堵时的通行情况，行程时间最多缩短了 50%，油耗最多降低了 30%。"},"paper-wang2026maglens": {"title":"MagLens：建筑物内铁磁结构的便携式精细成像","summary":"不凿开混凝土，能看出钢筋在哪里弯曲、哪里因锈蚀变细吗？我们设计了一台手持扫描仪，用九个磁传感器测量墙面各处的磁场，再据此重建钢筋轮廓、估计埋深。我们还测试了铁管、金属龙骨，以及园艺剪等训练时未见过的物体。"},"paper-chen2026dualstrike": {"title":"DualStrike：商用磁轴键盘的实时按键窃听与注入风险","summary":"磁轴键盘依靠磁场变化判断按键状态。我们的实验表明，这些变化可能泄露用户按下的键，外部干扰也可能让键盘在无人按键时产生输入。我们测试了六款市售键盘，并在其中两款上比较了整体屏蔽与独立屏蔽的防护效果。"},"paper-wang2024polaris": {"title":"Polaris：用磁性地标为移动机器人精确定位","summary":"地面的定位图案被灰尘遮住后，摄像头很难再辨认图案。我们用几枚小磁体记录地标编号和参考方向。机器人从上方驶过时，就能校正位置和航向。微型车实验中，平均位置误差为 0.58 毫米，平均航向误差为 0.997°，传感器阵列功耗为 25.08 毫瓦。"},"paper-wang2024demo": {"title":"系统演示：移动设备上的磁跟踪与性能评测","summary":"用磁场跟踪手指和关节的细微动作，通常要借助笔记本电脑完成计算。我们把磁跟踪算法移植到一部市售 Android 手机上，测试它在手机上的跟踪性能和能耗。"},"paper-wang2023metro": {"title":"METRO：适用于多种天气条件的磁性道路标线","summary":"积雪盖住路面箭头后，车辆仍能通过路面上的磁体辨认方向。METRO 用磁体的朝向和间距记录标线信息，由保险杠下方的传感器读取。道路实测中，标线识别的总体准确率超过 96%。连续使用一个月后，我们没有发现标记受损、退磁或传感器阵列性能下降。"},};
  for (const entry of searchEntries) {
    const page = pages[entry.id];
    const paper = papers[entry.id];
    if (entry.id === "nav-about") entry.description = "Jike Wang 王纪科 Singapore Management University SMU 新加坡管理大学 about me homepage 个人主页 关于我";
    if (entry.venue) entry.description += " " + entry.venue.replace(/\s+20(?=\d{2}$)/, "");
    if (entry.id === "nav-cv") entry.description += " resume curriculum vitae profile 简历 履历";
    if (entry.id === "social-email") {
      entry.description = "email e-mail contact 联系方式 电子邮箱 邮件";
      entry.title = decodeURIComponent(entry.href.slice(7));
    }
    if (!searchChinese) {
      if (page) entry.description += " " + page.title + " " + (entry.art ? page.description : "");
      if (paper) entry.description += " 王纪科 " + paper.title + " " + paper.summary;
      continue;
    }
    entry.section = sections[entry.section] || entry.section;
    if (page) {
      // A general navigation result should not outrank a topic-specific match.
      entry.description = entry.title + " " + entry.description + (entry.id.startsWith("project-") ? " " + page.description : "");
      entry.title = page.title;
    }
    if (paper) {
      entry.description = entry.title + " " + entry.description + " 王纪科 " + paper.summary;
      entry.title = paper.title + " · " + entry.title.split(" · ").pop();
    }
    if (entry.id === "nav-about") entry.title = "关于我";
  }
}
if (ninja) ninja.data = searchEntries;
const finder = document.getElementById("site-search");
if(finder) finder.entries = searchEntries;
