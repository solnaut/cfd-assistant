# 多孔介质阻力系数拟合器 (1/α 与 C₂)

- ID `porous-media-coefficients`
- 分类 `flow-piping`
- 记录日期 2026-12-04

用三组实测压降换算 Fluent 黏性阻力、惯性阻力和渗透率。

## 来源

[Fluent 2024 R2 · Porous Media](https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/flu_ug/flu_ug_bcs_sec_cell_zones.html)

## 公式

- Darcy–Forchheimer 拟合：Δp/L = A v + B v²; 1/α = A/μ; C₂ = 2B/ρ

## 适用范围

沿单一测量方向、稳态、近似恒物性；速度按试样总截面积定义。 压降使用正值并扣除装置背景损失。负阻力拟合会被拒绝，R² 仅反映给定三点的拟合度。

## 验证工况

0.1 m 厚试样，ρ=2 kg/m³、μ=0.01 Pa·s。v=[1,2,3] m/s、Δp=[3,10,21] Pa 时，1/α=1000 m⁻²、C₂=20 m⁻¹、R²=1。相同速度、负值和出现负阻力的数据须拒绝。
