/* 由 tools/build.js 生成，请勿手改。内容改 content/ 下的 md 后重新构建。 */
window.SITE = {
  "builtAt": "2026-12-18T08:43:18.902Z",
  "profile": {
    "name": "沙宁",
    "handle": "SHA NING",
    "title": "后端开发工程师",
    "bio": "2026 届本科，实习半年做安全运营平台与大模型网关。Java 和 Go 都在写，习惯把部署和排障也算进开发的一部分。",
    "location": "沈阳",
    "timezone": "UTC+8",
    "online": true,
    "expPerLevel": 300,
    "siteUrl": "https://baixiaohua.top",
    "attrs": [
      {
        "label": "后端 BACKEND",
        "value": 82
      },
      {
        "label": "数据存储 DATA",
        "value": 78
      },
      {
        "label": "中间件 MIDDLEWARE",
        "value": 72
      },
      {
        "label": "工程化 DEVOPS",
        "value": 76
      }
    ],
    "equipment": [
      {
        "name": "Java"
      },
      {
        "name": "Spring Boot"
      },
      {
        "name": "Go"
      },
      {
        "name": "Gin"
      },
      {
        "name": "PostgreSQL"
      },
      {
        "name": "Elasticsearch"
      },
      {
        "name": "Redis"
      },
      {
        "name": "Docker",
        "hot": true
      }
    ],
    "now": {
      "text": "复盘 AI 网关的渠道预置与 License 联动设计",
      "exp": 0
    },
    "contacts": [
      {
        "key": "EMAIL",
        "value": "15142930414@163.com",
        "href": "mailto:15142930414@163.com"
      },
      {
        "key": "GITHUB",
        "value": "https://github.com/Finn-mertens30",
        "href": "https://github.com/Finn-mertens30"
      }
    ]
  },
  "projects": [
    {
      "id": "isoc-platform",
      "title": "ISOC 安全运营平台",
      "titleEn": "ISOC SECURITY OPS",
      "rarity": "epic",
      "status": "live",
      "progress": 0,
      "category": "web",
      "summary": "面向工业控制网络的安全运营平台，负责资产风险计算与 63 个 BI 接口对接。",
      "stack": [
        "JAVA 8",
        "SPRING BOOT",
        "POSTGRESQL",
        "ELASTICSEARCH",
        "KAFKA",
        "REDIS"
      ],
      "stars": 0,
      "year": 2026,
      "cover": "cover-isoc.png",
      "featured": true,
      "order": 1,
      "links": {},
      "body": "## 它是什么\n\n面向工业控制网络的安全运营平台，覆盖资产测绘与分组、漏洞管理、威胁告警、风险评估、报表与大屏。\n\n系统按「采集 / 分析 / 业务 / 展示」拆成 10+ 个 Maven 模块，用 PostgreSQL + Elasticsearch 混合存储，通过 Kafka 接入多源安全设备数据。\n\n## 我负责的部分\n\n- **资产风险计算**：参与「资产—分组—全网」三级风险链路的功能完善，新增全网风险结果落库与工控资产风险聚合，统一仪表盘与大屏的读取口径；补全风险引擎切换后五类告警的计数重建，让新引擎能平滑上线。\n- **数据链路治理**：处理告警查询里的资产字段映射、类型转换、处置状态判断，修复风险列表的空指针，把「查不到 / 查错」这类问题收敛掉。\n- **BI 接口**：负责 BI 模块 63 个接口的对接，基于同事提供的 BI 服务能力完成查询历史、图表、报表模板、定时任务的适配与国际化联调。\n- **部署与验证**：参与 ISOC 的部署脚本优化与测试验证，支撑版本交付。\n\n## 结果\n\n全网风险结果落库、工控风险聚合、新资产默认值和 BI 接口都按期交付；累计治理 10+ 条数据链路问题。\n\n## 学到什么\n\n**「风险」是个产品问题，不是算法问题。** 三级链路上任何一层口径不一致，前端看到的数字就会自相矛盾。后来我们先把口径写进文档，再改代码，返工少了一大半。"
    },
    {
      "id": "ai-gateway",
      "title": "AI 网关",
      "titleEn": "AI GATEWAY",
      "rarity": "legendary",
      "status": "live",
      "progress": 0,
      "category": "tool",
      "summary": "企业级大模型接入与治理平台，负责渠道预置、License 联动与全离线部署。",
      "stack": [
        "GO",
        "GIN",
        "GORM",
        "POSTGRESQL",
        "REDIS",
        "DOCKER"
      ],
      "stars": 0,
      "year": 2026,
      "cover": "cover-ai.png",
      "featured": true,
      "order": 2,
      "links": {},
      "body": "## 它是什么\n\n企业级大模型接入与治理平台：统一接入 OpenAI、Claude、通义千问、DeepSeek、Kimi、智谱等上游模型，对外提供 OpenAI 兼容 API、渠道调度、模型计费、配额权限、操作审计、内容存储和运营分析。\n\n我负责**渠道与模型配置**这个模块——从需求拆解、方案设计到交付。\n\n## 我做的事\n\n- **渠道与模型预置**：主导出厂预置体系，首次启动自动写入 9 个渠道、77 个模型清单和 8 类价格配置。用「完成标记 + 合并式写入」保证重复启动不覆盖运营改过的配置、也不丢内置价格，并且在配置初始化前先落库，避免启动期拿到空配置。\n- **License 与额度联动**：授权文件下发渠道白名单和密钥，新渠道自动回填合规地址与凭据，非授权凭据直接拒绝；导入后统一轮换存量渠道。授权额度按累加而不是覆盖计入剩余额度，用原子更新和溢出保护，避免并发消费或大额导入把额度冲成负数。\n- **渠道配置与计费口径**：模型下拉只展示已配置的模型并排序，减少误选；修掉百度 V2 的渠道路径适配，清理重复定价项；补齐通义千问缓存命中 / 写入用量的解析与计费，让缓存费用和账单对得上。\n- **版本与构建追溯**：构建时自动注入版本号、构建号、提交标识和构建时间，运行期通过统一接口和响应头输出——同一个版本多次出盘，也能定位到具体是哪次构建。\n- **全离线一键部署**：CentOS 7 上全离线部署，分段执行：清理旧 docker → 安装 rpm 依赖 → 建目录 → docker 安装 → compose → load 镜像 → 启动服务 → 健康检查，每一步都有明确日志。\n\n## 结果\n\n渠道、模型、价格预置和 License 渠道联动都落地了，缓存计费口径统一，构建版本可追溯。\n\n## 学到什么\n\n**出厂配置是最容易出事的地方。** 「首次启动写默认值」听着简单，但现场会重复启动、会改配置、会升级镜像。真正难的不是写进去，是**第二次、第三次启动时知道什么该保留、什么该覆盖**。"
    }
  ],
  "logs": [
    {
      "id": "concept-extract",
      "date": "2026-12-10",
      "title": "给日志加了「概念抽取」",
      "status": "done",
      "progress": 0,
      "tags": [
        "日志引擎",
        "TypeScript"
      ],
      "exp": 120,
      "summary": "把正文里的专有名词抽出来做共现，意外发现自己在反复写「所有权」。",
      "body": "日志引擎的第三步做了一半：从正文里抽概念。\n\n规则很土：大写开头的英文词、书名号里的中文、《》和「」里的短语，加上手写的白名单。够用了，没必要上 NLP。\n\n抽完看了下共现图，最粗的一条边是 **所有权 ↔ 借用**，第二是 **WAL ↔ checkpoint**。有点意外——我以为会是 Rust 和 React 各占一半，结果最近两个月几乎全在写 Rust 和数据库。\n\n这个发现本身比功能有意思：**数据会告诉你时间花在哪**。"
    },
    {
      "id": "wal-checkpoint",
      "date": "2026-12-09",
      "title": "在 WAL 上卡了第二个晚上",
      "status": "doing",
      "progress": 70,
      "tags": [
        "数据库",
        "CMU15-445"
      ],
      "exp": 80,
      "summary": "终于想明白 checkpoint 之后哪些日志能截断。",
      "body": "昨天那三个问题解决了一个半。\n\n**能截断吗**：能。条件是这个 checkpoint 之前的所有数据页都已经刷盘（也就是 `flushed_lsn >= checkpoint_lsn`）。不满足就只能留着。\n\n**怎么判断重做起点**：从最后一个 checkpoint 的 `rec_lsn` 开始 redo，而不是从 checkpoint 本身。差一点点都会漏。\n\n剩下的 undo 还没写，先把测试用例补上——上次就是没测试才敢瞎改。"
    },
    {
      "id": "rustlings-generics",
      "date": "2026-12-08",
      "title": "补完 Rustlings 的 generics 部分",
      "status": "done",
      "progress": 0,
      "tags": [
        "Rust",
        "练习"
      ],
      "exp": 60,
      "summary": "12 道题，错 3 道，都是 trait bound 写太宽。",
      "body": "Rustlings 的 generics 那一组终于刷完了。\n\n错的三道全是同一个问题：**trait bound 写得太宽**。比如 `T: Display` 能过，但实际需要的是 `T: Display + Clone`，编译器在调用处才报错，看半天才反应过来。\n\n养成一个新习惯：先写最窄的 bound，编译不过再放宽。比反过来省时间。"
    },
    {
      "id": "rust-ch5-6",
      "date": "2026-12-02",
      "title": "Rust 程序设计语言 · 第 5–6 章",
      "status": "done",
      "progress": 0,
      "tags": [
        "Rust",
        "读书笔记"
      ],
      "exp": 240,
      "summary": "用所有权和借用把之前的 JSON 解析器重写了一遍。",
      "body": "今天把第 5、6 章读完了，顺手拿之前那个半吊子的 JSON 解析器练手。\n\n## 所有权到底解决了什么\n\n以前学这门语言的时候，我总把所有权当成「编译器的刁难」。这次换个角度：它其实是在**编译期**就把「谁负责释放这块内存」钉死。\n\n```rust\nfn parse(input: &str) -> Value {\n    let mut chars = input.chars().peekable();\n    // 借用而不是复制，调用方仍然拥有 input\n    parse_value(&mut chars)\n}\n```\n\n改用 `&mut` 之后，原来那些 `clone()` 全部消失了，代码短了一截，跑起来也快。\n\n## 借用检查器教会我的事\n\n> 编译器不是在阻止你写代码，是在提前替你做 code review。\n\n印象最深的是第 6 章讲生命周期的那段：当你开始给函数标 `'a`，其实是在把「这块数据活多久」写成接口的一部分。这个想法迁移到 TypeScript 的泛型约束上也完全成立。\n\n## 下一步\n\n- 第 7 章：用模块和 crate 重构项目结构\n- 把解析器补上错误位置提示（现在是 panic，太粗暴）"
    },
    {
      "id": "btree-week3",
      "date": "2026-11-24",
      "title": "数据库内核月：B+ 树 · 第 3 周",
      "status": "doing",
      "progress": 62,
      "tags": [
        "数据库",
        "CMU15-445"
      ],
      "exp": 120,
      "summary": "Buffer Pool 做完了，命中率 96%。这周在啃 WAL 的崩溃恢复。",
      "body": "第三周，进度条到了 62%。\n\n## 已经完成的\n\n- Buffer Pool：LRU-K 替换策略，命中率 96%\n- 页面守卫（Page Guard）的读写锁\n- 磁盘管理器：把页号映射到文件偏移\n\n## 正在啃的\n\nWAL 的崩溃恢复比我预想的难。核心是三个问题：\n\n1. 日志什么时候可以安全落盘？\n2. 恢复时怎么判断哪些事务该重做、哪些该回滚？\n3. checkpoint 之后，日志能不能被截断？\n\n目前的理解是：**先写日志再写数据页**（WAL 规则的真正含义是「日志必须先于数据落盘」），恢复时从最后一个 checkpoint 开始 redo，再根据事务表 undo 未提交的部分。\n\n## 踩的坑\n\n一开始忘了 flush 的顺序约束，测试里故意断电的那条用例直接炸了。后来老老实实按 write-ahead 的顺序改，通过了。"
    },
    {
      "id": "ddia-first-pass",
      "date": "2026-11-10",
      "title": "《数据密集型应用系统设计》第一遍读完",
      "status": "done",
      "progress": 0,
      "tags": [
        "分布式",
        "读书笔记"
      ],
      "exp": 520,
      "summary": "八篇笔记，一万两千字。最大的收获是终于能把「一致性」讲成一句人话。",
      "body": "第一遍读完了。八篇笔记，加起来一万两千字。\n\n## 最大的收获\n\n以前别人问我「强一致性和最终一致性有什么区别」，我大概会背定义。现在我能说了：\n\n> 强一致性是「读到的永远是最新写入」；最终一致性是「系统保证某个时间点之后大家都一样，但不告诉你是什么时候」。\n\n区别不在术语，在于**你愿不愿意为「马上看到」付出延迟和可用性的代价**。\n\n## 三个印象最深的点\n\n- **复制滞后**不是 bug，是设计选择。读己之写（read-your-writes）可以通过「读主库」或「记住版本号」来解决。\n- **分布式事务**的复杂度来自「部分失败」，而不是「事务」本身。\n- **批处理与流处理**的边界正在消失，Flink 这类框架本质上是在统一两者。\n\n## 第二遍打算怎么读\n\n第一遍按章节读，第二遍打算按问题读：一致性、分区、复制、事务、故障恢复各整理一页 A4。"
    },
    {
      "id": "webgl-snake",
      "date": "2026-10-28",
      "title": "用 WebGL 做一个贪吃蛇",
      "status": "doing",
      "progress": 38,
      "tags": [
        "WebGL",
        "小游戏"
      ],
      "exp": 80,
      "summary": "关卡编辑器好了，蛇的皮肤支持导入像素图。卡在碰撞判定上。",
      "body": "周末项目，做到 38%。\n\n## 已经好的\n\n- 关卡编辑器：可以直接在画布上画墙和食物\n- 皮肤系统：支持导入 16×16 像素图，自动切片\n- 主循环：Game Loop 用 `requestAnimationFrame`，逻辑固定 60Hz\n\n## 卡住的\n\n碰撞判定在「蛇头斜着进入网格」的时候会漏判。AABB 加网格的混合方案在斜向移动时，蛇头可能在两帧之间跨过一整格。\n\n目前想到两个办法：\n\n1. 把移动离散化，每帧只允许移一格（更简单，但手感变「跳」）\n2. 在移动路径上做线段与格子的相交测试（更顺滑，但代码量翻倍）\n\n下周试试第二种。"
    },
    {
      "id": "streak-100",
      "date": "2026-10-15",
      "title": "连续记录 100 天",
      "status": "achievement",
      "progress": 0,
      "tags": [
        "里程碑",
        "习惯"
      ],
      "exp": 1000,
      "summary": "从盛夏写到入冬，最长的一段连击。解锁称号「日更机器」。",
      "body": "今天是第 100 天。\n\n从 7 月开始，每天至少写一条记录，哪怕只有三行。中间有几天差点断掉：出差、加班、生病。最后靠「先写一句话，写不出来就写今天为什么没写」这个规则活了下来。\n\n## 三个体会\n\n- **降低门槛比提高意志力有用**。把「写一篇」改成「写一行」，完成率从 40% 变成了 95%。\n- **记录的价值在回看**。现在翻 8 月的笔记，能清楚看到自己当时在纠结什么，以及后来是怎么解决的。\n- **连续天数是一种游戏化**。它没什么实际意义，但确实让我在不想写的时候打开编辑器。\n\n下一个目标是 200 天。"
    }
  ]
};
