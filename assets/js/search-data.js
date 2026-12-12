// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');
const searchChinese = document.documentElement.lang === 'zh-Hans';
const editionPrefix = searchChinese ? "/zh" : "";

// add the home and posts menu items
const searchEntries = [{
    id: "nav-about",
    title: "About",
    description: "Research and publications by Jike Wang (王纪科), a postdoctoral researcher at Singapore Management University studying magnetic sensing and mobile robotics.",
    section: "Navigation",
    handler: () => {
      window.location.href = editionPrefix + "/";
    },
  },{id: "nav-publications",
          title: "Publications",
          description: "Papers by Jike Wang and collaborators on magnetic sensing, robotics and mobile systems, with abstracts, full text, code and citations.",
          section: "Navigation",
          handler: () => {
            window.location.href = editionPrefix + "/publications/";
          },
        },{id: "nav-projects",
          title: "Projects",
          description: "Research on magnetic sensing for infrastructure, mobile systems, and robotics.",
          section: "Navigation",
          handler: () => {
            window.location.href = editionPrefix + "/projects/";
          },
        },{id: "nav-news",
          title: "News",
          description: "Research updates, talks, awards and academic milestones from Jike Wang.",
          section: "Navigation",
          handler: () => {
            window.location.href = editionPrefix + "/news/";
          },
        },{id: "nav-cv",
          title: "CV",
          description: "Jike Wang’s academic CV, including his position at Singapore Management University, education, publications, presentations, awards and service.",
          section: "Navigation",
          handler: () => {
            window.location.href = editionPrefix + "/cv/";
          },
        },{
      id: "project-maglens",
      title: "MagLens — Mobile Magnetic Imaging",
      description: "SenSys 2026 A handheld scanner maps the shape and depth of steel hidden in concrete.",
      section: "Projects",
      handler: () => { window.location.href = editionPrefix + "/projects/maglens_project/"; },
    },{
      id: "project-dualstrike",
      title: "DualStrike — Magnetic Eavesdropping \u0026amp; Injection on Hall-effect Keyboards",
      description: "NDSS 2026 A study of the security risks of magnetic sensing in Hall-effect keyboards.",
      section: "Projects",
      handler: () => { window.location.href = editionPrefix + "/projects/dualstrike_project/"; },
    },{
      id: "project-polaris",
      title: "Polaris — Vision-free Magnetic Fiducials",
      description: "MobiCom 2024 Magnetic markers help robots identify landmarks and estimate their pose without a camera.",
      section: "Projects",
      handler: () => { window.location.href = editionPrefix + "/projects/polaris_project/"; },
    },{
      id: "project-metro",
      title: "METRO — Magnetic Road Markings for All-weather Perception",
      description: "SenSys 2023 Magnetic road markings help vehicles read lane information through rain, snow and dust.",
      section: "Projects",
      handler: () => { window.location.href = editionPrefix + "/projects/metro_project/"; },
    },{
      id: "paper-chen2026oralsense",
      title: "OralSense: Versatile, Accurate Oral Sensing With Customizable Magnets · TMC 2026",
      description: "TMC 2026 Zhenyu Chen, Jike Wang, Ye Huang, Xiaomeng Chen, Xinbing Wang, Dongyao Chen IEEE Transactions on Mobile Computing 10.1109/TMC.2026.3688797",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#chen2026oralsense"; },
    },{
      id: "paper-wang2026mutouch",
      title: "μTouch: Enabling Accurate, Lightweight Self-Touch Sensing with Passive Magnets · PerCom 2026",
      description: "PerCom 2026 Siyuan Wang, Ke Li, Jingyuan Huang, Jike Wang, Cheng Zhang, Alanson Sample, Dongyao Chen 2026 IEEE International Conference on Pervasive Computing and Communications (PerCom) 10.1109/PerCom67906.2026.11524446",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2026mutouch"; },
    },{
      id: "paper-wang2026freeloop",
      title: "FreeLoop: Enhancing Traffic Safety and Efficiency by Replacing Left Turns with Right-turning Loops · TURC 2026",
      description: "TURC 2026 Jike Wang, Xinbing Wang, Dongyao Chen Proceedings of the ACM Turing Award Celebration Conference - China 2026 10.1145/3833142.3833146",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2026freeloop"; },
    },{
      id: "paper-wang2026maglens",
      title: "MagLens: Bringing Mobile, Fine-Grained Imaging to Ferrous Building Structures · SenSys 2026",
      description: "SenSys 2026 Jike Wang, Yasha Iravantchi, Mingke Wang, Alanson Sample, Kang Geun Shin, Xinbing Wang, Dongyao Chen Proceedings of the 2026 ACM/IEEE International Conference on Embedded Artificial Intelligence and Sensing Systems 10.1145/3774906.3802749",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2026maglens"; },
    },{
      id: "paper-chen2026dualstrike",
      title: "DualStrike: Accurate, Real-time Eavesdropping and Injection of Keystrokes on Commodity Keyboards · NDSS 2026",
      description: "NDSS 2026 Xiaomeng Chen, Jike Wang, Zhenyu Chen, Qi Alfred Chen, Xinbing Wang, Dongyao Chen Network and Distributed System Security Symposium (NDSS) 10.14722/ndss.2026.230046",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#chen2026dualstrike"; },
    },{
      id: "paper-wang2024polaris",
      title: "Polaris: Accurate, Vision-free Fiducials for Mobile Robots with Magnetic Constellation · MobiCom 2024",
      description: "MobiCom 2024 Jike Wang, Yasha Iravantchi, Alanson Sample, Kang G. Shin, Xinbing Wang, Dongyao Chen Proceedings of the 30th Annual International Conference on Mobile Computing and Networking 10.1145/3636534.3690711",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2024polaris"; },
    },{
      id: "paper-wang2024demo",
      title: "Demo: Implementation and Benchmark of Magnetic Tracking on Mobile Platforms · AdaAIoTSys 2024",
      description: "AdaAIoTSys 2024 Zhenyu Chen, Jike Wang, Dongyao Chen Proceedings of the 2024 Workshop on Adaptive AIoT Systems 10.1145/3662007.3663885",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2024demo"; },
    },{
      id: "paper-wang2023metro",
      title: "METRO: Magnetic Road Markings for All-weather, Smart Roads · SenSys 2023",
      description: "SenSys 2023 Jike Wang, Shanmu Wang, Yasha Iravantchi, Mingke Wang, Alanson Sample, Kang G. Shin, Xinbing Wang, Chenghu Zhou, Dongyao Chen Proceedings of the 21st ACM Conference on Embedded Networked Sensor Systems 10.1145/3625687.3625809",
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + "/publications/#wang2023metro"; },
    },{
        id: 'social-email',
        title: 'email',
        section: 'Socials',
        handler: () => {
          window.open("mailto:%6A%6B%77%61%6E%67@%73%6D%75.%65%64%75.%73%67", "_blank");
        },
      },{
        id: 'social-github',
        title: 'GitHub',
        section: 'Socials',
        handler: () => {
          window.open("https://github.com/wjk5117", "_blank");
        },
      },{
        id: 'social-linkedin',
        title: 'LinkedIn',
        section: 'Socials',
        handler: () => {
          window.open("https://www.linkedin.com/in/jike-wang-ba1815186", "_blank");
        },
      },{
        id: 'social-orcid',
        title: 'ORCID',
        section: 'Socials',
        handler: () => {
          window.open("https://orcid.org/0009-0003-7145-4608", "_blank");
        },
      },{
        id: 'social-scholar',
        title: 'Google Scholar',
        section: 'Socials',
        handler: () => {
          window.open("https://scholar.google.com/citations?user=L90n6MUAAAAJ", "_blank");
        },
      },];

if (searchChinese) {
  const sections = { Navigation: "导航", Projects: "研究项目", Publications: "论文", Socials: "联系方式" };
  const pages = {
    "nav-about": {"title":"个人主页","description":"王纪科，新加坡管理大学博士后研究员，研究方向包括无线感知、移动机器人与智能物联网。"},"nav-cv": {"title":"简历","description":"王纪科的教育背景、工作经历、研究项目、论文、学术报告、获奖情况及学术服务。"},"nav-news": {"title":"动态","description":"王纪科的学术报告、论文录用、获奖消息和近况。"},"nav-projects": {"title":"项目","description":"王纪科与合作者在磁感知方面的研究，包括道路标线识别、机器人定位、混凝土内部成像和磁轴键盘安全。"},"nav-publications": {"title":"论文","description":"王纪科与合作者发表的论文。每篇附有中文导读、英文摘要和引用信息，可按年份、会议或期刊检索。"},"project-dualstrike": {"title":"DualStrike · 磁轴键盘的输入安全","description":"我们测试了六款磁轴键盘，研究按键泄露和按键注入的风险，并比较了两种硬件防护方案。"},"project-maglens": {"title":"MagLens · 混凝土内部钢筋成像","description":"手持扫描仪在混凝土表面测量磁场，重建内部钢筋的轮廓，并估计钢筋的埋深。"},"project-metro": {"title":"METRO · 全天候磁性道路标线","description":"当积雪遮住车道线和转向箭头时，车辆仍可通过路面磁性标记读取这些信息。"},"project-polaris": {"title":"Polaris · 移动机器人的磁性定位标记","description":"机器人利用地面磁性标记校正位置和航向，即使标记被遮住也能定位。"},};
  const papers = {"paper-chen2026oralsense": {"title":"OralSense：用可定制的磁体感知口腔动作","summary":"刷牙时，怎样判断牙刷正在清洁哪个牙面？我们在牙刷上装了一枚小磁体，用可穿戴设备跟踪它的运动。在 21 人参与的实验中，系统区分 16 个牙面的准确率为 93.8%。换用另一种磁性部件，同一套设备还能用于无声语音识别。在 6 人参与的实验中，系统识别 71 种词语和指令的准确率为 95.2%。"},"paper-wang2026mutouch": {"title":"μTouch：利用无源磁体识别触摸面部和抓挠等动作","summary":"轻触脸颊、抓挠皮肤，动作幅度都很小，也因人而异。μTouch 用低功耗磁力计记录这些动作，每个动作只需采集 3 秒的数据就能为新用户微调模型。实验中，系统区分八种面部触碰动作的平均准确率为 93.41%，检测抓挠动作的平均准确率为 94.63%。"},"paper-wang2026freeloop": {"title":"FreeLoop：以连续右转替代左转的路口通行方案","summary":"在拥堵的路口，绕街区连续右转有时比排队等候左转更快。FreeLoop 利用现有路网寻找绕行路线，再比较通行时间和油耗。我们用 SUMO 模拟了多条路线在拥堵时的通行情况，行程时间最多缩短了 50%，油耗最多降低了 30%。"},"paper-wang2026maglens": {"title":"MagLens：建筑物内铁磁结构的便携式精细成像","summary":"不凿开混凝土，能看出钢筋在哪里弯曲、哪里因锈蚀变细吗？我们设计了一台手持扫描仪，用九个磁传感器测量墙面各处的磁场，再据此重建钢筋轮廓、估计埋深。我们还测试了铁管、金属龙骨，以及园艺剪等训练时未见过的物体。"},"paper-chen2026dualstrike": {"title":"DualStrike：商用磁轴键盘的实时按键窃听与注入风险","summary":"磁轴键盘依靠磁场变化判断按键状态。我们的实验表明，这些变化可能泄露用户按下的键，外部干扰也可能让键盘在无人按键时产生输入。我们测试了六款市售键盘，并在其中两款上比较了整体屏蔽与独立屏蔽的防护效果。"},"paper-wang2024polaris": {"title":"Polaris：用磁性地标为移动机器人精确定位","summary":"地面的定位图案被灰尘遮住后，摄像头很难再辨认图案。我们用几枚小磁体记录地标编号和参考方向。机器人从上方驶过时，就能校正位置和航向。微型车实验中，平均位置误差为 0.58 毫米，平均航向误差为 0.997°，传感器阵列功耗为 25.08 毫瓦。"},"paper-wang2024demo": {"title":"系统演示：移动设备上的磁跟踪与性能评测","summary":"用磁场跟踪手指和关节的细微动作，通常要借助笔记本电脑完成计算。我们把磁跟踪算法移植到一部市售 Android 手机上，测试它在手机上的跟踪性能和能耗。"},"paper-wang2023metro": {"title":"METRO：适用于多种天气条件的磁性道路标线","summary":"积雪盖住路面箭头后，车辆仍能通过路面上的磁体辨认方向。METRO 用磁体的朝向和间距记录标线信息，由保险杠下方的传感器读取。道路实测中，标线识别的总体准确率超过 96%。连续使用一个月后，我们没有发现标记受损、退磁或传感器阵列性能下降。"},};
  for (const entry of searchEntries) {
    entry.section = sections[entry.section] || entry.section;
    const page = pages[entry.id];
    if (page) {
      // A general navigation result should not outrank a topic-specific match.
      entry.description = entry.title + (entry.id.startsWith("project-") ? " " + page.description : "");
      entry.title = page.title;
    }
    const paper = papers[entry.id];
    if (paper) {
      entry.description = entry.title + " " + entry.description + " 王纪科 " + paper.summary;
      entry.title = paper.title + " · " + entry.title.split(" · ").pop();
    }
    if (entry.id === "social-email") entry.title = "电子邮箱";
  }
}
ninja.data = searchEntries;
