# 风扇 P–Q 工作点与系统阻力匹配

- ID `fan-operating-point`
- 分类 `flow-piping`
- 记录日期 2026-12-04

估计风扇曲线与管道阻力曲线的交点，并换算 Fluent Fan 面速度多项式。

## 来源

[Fluent 2024 R2 · Fan](https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/flu_ug/flu_ug_bcs_sec_bound_cond.html)；[DOE 风扇系统手册](https://www.energy.gov/sites/prod/files/2014/05/f16/fan_sourcebook.pdf#page=13)

## 公式

- 风扇与系统曲线：x = Q/Qmax; Δp_fan = Δpmax(1 + a x + b x²); Δp_sys = kSys Q²
- 气动功率与 Fluent 压升多项式：P_air = Q Δp; Δp = c₀ + c₁u + c₂u²; Q = A u

## 适用范围

近似单调风扇曲线和纯二次系统阻力，适用于固定转速、密度近似不变的估算。 默认半流量压升比 0.75，给出 1 − x²。使用厂家曲线核对工作点及失速区。Fluent 系数基于面法向速度幅值，使用范围为 0 至 Qmax/A。

## 验证工况

Δpmax=100 Pa、Qmax=1 m³/s、kSys=100 Pa·s²/m⁶、A=0.5 m²。默认曲线给出 Q=√0.5 m³/s、Δp=50 Pa、c₂=−25 Pa·s²/m²。增加中点时取 a=4(r−0.75)、b=−1−a。
