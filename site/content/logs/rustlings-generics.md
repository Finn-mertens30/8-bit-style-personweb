---
date: 2026-12-08
title: 补完 Rustlings 的 generics 部分
status: done
tags: [Rust, 练习]
exp: 60
summary: 12 道题，错 3 道，都是 trait bound 写太宽。
---

Rustlings 的 generics 那一组终于刷完了。

错的三道全是同一个问题：**trait bound 写得太宽**。比如 `T: Display` 能过，但实际需要的是 `T: Display + Clone`，编译器在调用处才报错，看半天才反应过来。

养成一个新习惯：先写最窄的 bound，编译不过再放宽。比反过来省时间。
