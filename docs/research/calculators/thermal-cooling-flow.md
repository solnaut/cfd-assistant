# 散热冷板/风冷需求流量与 Richardson 数校核

- ID `thermal-cooling-flow`
- 分类 `heat-transfer`
- 记录日期 2026-12-04

用稳态热平衡估计冷却流量，初筛浮力影响。

## 来源

[Ansys CFX 2024 R2 · Buoyancy](https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/cfx_mod/i1298650.html)

## 公式

- 稳态能量平衡：ṁ = Q/(cp ΔT); V̇ = ṁ/ρ; Rth = ΔT/Q
- Richardson 数：Ri = g β ΔT L/u² = Gr/Re²

## 适用范围

单相稳态、等效定物性、热量由该流体带走。 Ri 需采用驱动浮力的温差，页面共用流体温升作为初筛代理。0.1 和 10 是经验分界，须结合壁面温差、流向和重力方向复核。温升热阻只描述流体热容量输运。

## 验证工况

4180 W、ΔT=10 K、cp=4180 J/(kg·K)、ρ=1000 kg/m³ 时得到 0.1 kg/s、6 L/min、约 0.2119 CFM。Ri 用于量级判断。
