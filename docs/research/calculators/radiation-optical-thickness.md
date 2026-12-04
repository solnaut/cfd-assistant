# 热辐射光学厚度与模型选型辅助

- ID `radiation-optical-thickness`
- 分类 `heat-transfer`
- 记录日期 2026-12-04

由吸收、散射与光程初筛 Fluent 辐射模型。

## 来源

[Fluent 2024 R2 · Choosing a Radiation Model](https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/flu_th/flu_th_sec_rad_choosing.html)；[Rosseland 理论](https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/flu_th/flu_th_sec_mod_ross.html)

## 公式

- 消光与单次散射：κ = a + σₛ; τ = κL; ω = σₛ/κ

## 适用范围

适用于以代表性光程和均匀系数筛查的灰介质。 按局部光程、壁面性质、颗粒和波段重新核对。τ > 1、τ > 3 是 P1、Rosseland 的选型参考。消光为零时反照率无定义。

## 验证工况

a=2 m⁻¹、σₛ=1 m⁻¹、L=2 m 时 κ=3 m⁻¹、τ=6、ω=1/3，给出厚介质候选。零消光时 τ=0，反照率无定义。
