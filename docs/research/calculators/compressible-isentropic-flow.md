# 可压缩等熵流与总静压/总静温换算

- ID `compressible-isentropic-flow`
- 分类 `flow-piping`
- 记录日期 2026-12-04

由总温、总压和马赫数求取当地静态量与临界压力比。

## 来源

[NASA Glenn · Isentropic Flow Equations](https://www.grc.nasa.gov/www/k-12/airplane/isentrop.html)

## 公式

- 等熵总静量关系：T/T0 = 1/(1+(γ−1)M²/2); P/P0 = (T/T0)^(γ/(γ−1))
- 当地状态与临界压比：ρ = P/(RT); a = sqrt(γRT); u = Ma; P*/P0 = (2/(γ+1))^(γ/(γ−1))

## 适用范围

量热完全理想气体，γ 和 R 恒定；等熵状态转换。 绝对压力与绝对温度参与计算。P*/P₀ 对应当地 M = 1；判断喷管阻塞需结合几何、背压与激波。

## 验证工况

γ=1.4、M=1 时静温/总温为 5/6，静压/总压等于临界值约 0.528282。M=0 时静态与总量一致。
