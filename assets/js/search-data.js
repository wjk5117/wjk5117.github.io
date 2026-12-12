// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-about",
    title: "About",
    description: "Research and publications by Jike Wang (王纪科), a postdoctoral researcher at Singapore Management University studying magnetic sensing and mobile robotics.",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-publications",
          title: "Publications",
          description: "Papers by Jike Wang and collaborators on magnetic sensing, robotics and mobile systems, with abstracts, full text, code and citations.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/publications/";
          },
        },{id: "nav-projects",
          title: "Projects",
          description: "Research on magnetic sensing for infrastructure, mobile systems, and robotics.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/projects/";
          },
        },{id: "nav-news",
          title: "News",
          description: "Research updates, talks, awards and academic milestones from Jike Wang.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/news/";
          },
        },{id: "nav-cv",
          title: "CV",
          description: "Jike Wang’s academic CV, including his position at Singapore Management University, education, publications, presentations, awards and service.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/cv/";
          },
        },{
      id: "project-maglens",
      title: "MagLens — Mobile Magnetic Imaging",
      description: "SenSys 2026 A handheld scanner maps the shape and depth of steel hidden in concrete.",
      section: "Projects",
      handler: () => { window.location.href = "/projects/maglens_project/"; },
    },{
      id: "project-dualstrike",
      title: "DualStrike — Magnetic Eavesdropping \u0026amp; Injection on Hall-effect Keyboards",
      description: "NDSS 2026 A study of the security risks of magnetic sensing in Hall-effect keyboards.",
      section: "Projects",
      handler: () => { window.location.href = "/projects/dualstrike_project/"; },
    },{
      id: "project-polaris",
      title: "Polaris — Vision-free Magnetic Fiducials",
      description: "MobiCom 2024 Magnetic markers help robots identify landmarks and estimate their pose without a camera.",
      section: "Projects",
      handler: () => { window.location.href = "/projects/polaris_project/"; },
    },{
      id: "project-metro",
      title: "METRO — Magnetic Road Markings for All-weather Perception",
      description: "SenSys 2023 Magnetic road markings help vehicles read lane information through rain, snow and dust.",
      section: "Projects",
      handler: () => { window.location.href = "/projects/metro_project/"; },
    },{
      id: "paper-chen2026oralsense",
      title: "OralSense: Versatile, Accurate Oral Sensing With Customizable Magnets · TMC 2026",
      description: "TMC 2026 Zhenyu Chen, Jike Wang, Ye Huang, Xiaomeng Chen, Xinbing Wang, Dongyao Chen IEEE Transactions on Mobile Computing 10.1109/TMC.2026.3688797",
      section: "Publications",
      handler: () => { window.location.href = "/publications/#chen2026oralsense"; },
    },{
      id: "paper-wang2026mutouch",
      title: "μTouch: Enabling Accurate, Lightweight Self-Touch Sensing with Passive Magnets · PerCom 2026",
      description: "PerCom 2026 Siyuan Wang, Ke Li, Jingyuan Huang, Jike Wang, Cheng Zhang, Alanson Sample, Dongyao Chen 2026 IEEE International Conference on Pervasive Computing and Communications (PerCom) 10.1109/PerCom67906.2026.11524446",
      section: "Publications",
      handler: () => { window.location.href = "/publications/#wang2026mutouch"; },
    },{
      id: "paper-wang2026freeloop",
      title: "FreeLoop: Enhancing Traffic Safety and Efficiency by Replacing Left Turns with Right-turning Loops · TURC 2026",
      description: "TURC 2026 Jike Wang, Xinbing Wang, Dongyao Chen Proceedings of the ACM Turing Award Celebration Conference - China 2026 10.1145/3833142.3833146",
      section: "Publications",
      handler: () => { window.location.href = "/publications/#wang2026freeloop"; },
    },{
      id: "paper-wang2026maglens",
      title: "MagLens: Bringing Mobile, Fine-Grained Imaging to Ferrous Building Structures · SenSys 2026",
      description: "SenSys 2026 Jike Wang, Yasha Iravantchi, Mingke Wang, Alanson Sample, Kang Geun Shin, Xinbing Wang, Dongyao Chen Proceedings of the 2026 ACM/IEEE International Conference on Embedded Artificial Intelligence and Sensing Systems 10.1145/3774906.3802749",
      section: "Publications",
      handler: () => { window.location.href = "/publications/#wang2026maglens"; },
    },{
      id: "paper-chen2026dualstrike",
      title: "DualStrike: Accurate, Real-time Eavesdropping and Injection of Keystrokes on Commodity Keyboards · NDSS 2026",
      description: "NDSS 2026 Xiaomeng Chen, Jike Wang, Zhenyu Chen, Qi Alfred Chen, Xinbing Wang, Dongyao Chen Network and Distributed System Security Symposium (NDSS) 10.14722/ndss.2026.230046",
      section: "Publications",
      handler: () => { window.location.href = "/publications/#chen2026dualstrike"; },
    },{
      id: "paper-wang2024polaris",
      title: "Polaris: Accurate, Vision-free Fiducials for Mobile Robots with Magnetic Constellation · MobiCom 2024",
      description: "MobiCom 2024 Jike Wang, Yasha Iravantchi, Alanson Sample, Kang G. Shin, Xinbing Wang, Dongyao Chen Proceedings of the 30th Annual International Conference on Mobile Computing and Networking 10.1145/3636534.3690711",
      section: "Publications",
      handler: () => { window.location.href = "/publications/#wang2024polaris"; },
    },{
      id: "paper-wang2024demo",
      title: "Demo: Implementation and Benchmark of Magnetic Tracking on Mobile Platforms · AdaAIoTSys 2024",
      description: "AdaAIoTSys 2024 Zhenyu Chen, Jike Wang, Dongyao Chen Proceedings of the 2024 Workshop on Adaptive AIoT Systems 10.1145/3662007.3663885",
      section: "Publications",
      handler: () => { window.location.href = "/publications/#wang2024demo"; },
    },{
      id: "paper-wang2023metro",
      title: "METRO: Magnetic Road Markings for All-weather, Smart Roads · SenSys 2023",
      description: "SenSys 2023 Jike Wang, Shanmu Wang, Yasha Iravantchi, Mingke Wang, Alanson Sample, Kang G. Shin, Xinbing Wang, Chenghu Zhou, Dongyao Chen Proceedings of the 21st ACM Conference on Embedded Networked Sensor Systems 10.1145/3625687.3625809",
      section: "Publications",
      handler: () => { window.location.href = "/publications/#wang2023metro"; },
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
