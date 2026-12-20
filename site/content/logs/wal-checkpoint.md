---
date: 2026-12-09
title: 在 WAL 上卡了第二个晚上
status: doing
progress: 70
tags: [数据库, CMU15-445]
exp: 80
summary: 终于想明白 checkpoint 之后哪些日志能截断。
---

昨天那三个问题解决了一个半。

**能截断吗**：能。条件是这个 checkpoint 之前的所有数据页都已经刷盘（也就是 `flushed_lsn >= checkpoint_lsn`）。不满足就只能留着。

**怎么判断重做起点**：从最后一个 checkpoint 的 `rec_lsn` 开始 redo，而不是从 checkpoint 本身。差一点点都会漏。

剩下的 undo 还没写，先把测试用例补上——上次就是没测试才敢瞎改。
