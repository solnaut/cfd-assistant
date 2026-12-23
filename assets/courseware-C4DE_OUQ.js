import{n as e}from"./rolldown-runtime-CacB07dV.js";var t,n=e((()=>{t=`[\r
{"name":"E-NTU Heat Transfer","id":"fluids.heat_exchangers.fundamental_components.entu_heat_transfer","path":"Simscape / Fluids / Heat Exchangers / Fundamental Components","ports":[["H1","thermal"],["C1","input"],["HC1","input"],["H2","thermal"],["C2","input"],["HC2","input"]],"params":[\r
["hex_type","Flow arrangement","流动布置","ParallelCounter","",[["ParallelCounter","Parallel or counter flow","Parallel or counter flow"],["ShellTube","Shell and tube","Shell and tube"],["Cross","Cross flow","Cross flow"],["Generic","Generic - effectiveness table","Generic - effectiveness table"]],"Common","公共参数"],\r
["cross_type","Cross flow type","Cross flow type","MixedMixed","",[["MixedMixed","Both fluids mixed","两侧均混合"],["UnmixedUnmixed","Both fluids unmixed","两侧均不混合"],["MixedUnmixed","Controlled Fluid 1 mixed & Controlled Fluid 2 unmixed","Controlled Fluid 1 mixed & Controlled Fluid 2 unmixed"],["UnmixedMixed","Controlled Fluid 1 unmixed & Controlled Fluid 2 mixed","Controlled Fluid 1 unmixed & Controlled Fluid 2 mixed"]],"Common","公共参数"],\r
["shell_num","Number of shell passes","Number of shell passes","1","",[],"Common","公共参数"],\r
["NTU_TLU","Number of heat transfer units vector, NTU","Number of heat transfer units vector, NTU","[.5, 1, 2, 3, 4, 5]","",[],"Common","公共参数"],\r
["CR_TLU","Thermal capacity ratio vector, CR","Thermal capacity ratio vector, CR","[0, .25, .5, .75, 1]","",[],"Common","公共参数"],\r
["eff_TLU","Effectiveness table, E(NTU,CR)","Effectiveness table, E(NTU,CR)","…","",[],"Common","公共参数"],\r
["R_wall","Wall thermal resistance","壁面热阻","0","K/W",[],"Common","公共参数"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Common","公共参数"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Common","公共参数"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Common","公共参数"],\r
["heat_transfer_area_1","Heat transfer surface area","Heat transfer surface area","0.01","m^2",[],"Controlled Fluid 1","受控流体 1"],\r
["fouling_factor_1","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Controlled Fluid 1","受控流体 1"],\r
["min_heat_coeff_1","Minimum fluid-wall heat transfer coefficient","Minimum fluid-wall heat transfer coefficient","1","W/(K*m^2)",[],"Controlled Fluid 1","受控流体 1"],\r
["heat_transfer_area_2","Heat transfer surface area","Heat transfer surface area","0.01","m^2",[],"Controlled Fluid 2","受控流体 2"],\r
["fouling_factor_2","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Controlled Fluid 2","受控流体 2"],\r
["min_heat_coeff_2","Minimum fluid-wall heat transfer coefficient","Minimum fluid-wall heat transfer coefficient","1","W/(K*m^2)",[],"Controlled Fluid 2","受控流体 2"]\r
],"states":[],"zh":"效能与传热单元数法换热"},\r
{"name":"Heat Exchanger Interface (G)","id":"fluids.heat_exchangers.fundamental_components.heat_exchanger_interface_G","path":"Simscape / Fluids / Heat Exchangers / Fundamental Components","ports":[["A","gas"],["B","gas"],["H","thermal"],["C","output"],["HC","output"]],"params":[\r
["min_flow_area","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Parameters","参数"],\r
["Dh_press","Hydraulic diameter for pressure loss","Hydraulic diameter for pressure loss","0.1","m",[],"Parameters","参数"],\r
["gas_volume","Gas volume","Gas volume","0.01","m^3",[],"Parameters","参数"],\r
["Re_lam","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Parameters","参数"],\r
["Re_tur","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Parameters","参数"],\r
["pressure_loss_spec","Pressure loss model","压降模型","LossCoeff","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"],["TabulatedDarcy","Tabulated data - Darcy friction factor vs. Reynolds number","Tabulated data - Darcy friction factor vs. Reynolds number"],["TabulatedEuler","Tabulated data - Euler number vs. Reynolds number","Tabulated data - Euler number vs. Reynolds number"]],"Parameters","参数"],\r
["pressure_loss_coeff","Pressure loss coefficient","压降系数","0.1","",[],"Parameters","参数"],\r
["length_press","Length of flow path from inlet to outlet","Length of flow path from inlet to outlet","1","m",[],"Parameters","参数"],\r
["length_add","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Parameters","参数"],\r
["roughness","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Parameters","参数"],\r
["Re_friction_TLU","Reynolds number vector for Darcy friction factor","Reynolds number vector for Darcy friction factor","[400, 1000, 1500, 3000, 4000, 6000, 10000, 20000, 40000, 60000, 100000, 100000000]","",[],"Parameters","参数"],\r
["friction_factor_TLU","Darcy friction factor vector","Darcy friction factor vector","[.264, .112, .071, .0417, .0387, .0268, .025, .0232, .0226, .022, .0214, .0214]","",[],"Parameters","参数"],\r
["shape_factor","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Parameters","参数"],\r
["Re_Euler_TLU","Reynolds number vector for Euler number","Reynolds number vector for Euler number","[50, 500, 1000, 2000]","",[],"Parameters","参数"],\r
["Euler_TLU","Euler number vector","Euler number vector","[4.4505, .6864, .4791, .3755]","",[],"Parameters","参数"],\r
["heat_transfer_spec","Heat transfer coefficient model","换热系数模型","Constant","",[["Constant","Constant heat transfer coefficient","Constant heat transfer coefficient"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"],["TabulatedColburn","Tabulated data - Colburn factor vs. Reynolds number","Tabulated data - Colburn factor vs. Reynolds number"],["TabulatedNusselt","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number"]],"Parameters","参数"],\r
["heat_coeff","Gas-wall heat transfer coefficient","Gas-wall heat transfer coefficient","100","W/(K*m^2)",[],"Parameters","参数"],\r
["heat_transfer_area","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Parameters","参数"],\r
["length_heat","Length of flow path for heat transfer","Length of flow path for heat transfer","1","m",[],"Parameters","参数"],\r
["Nu_lam","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Parameters","参数"],\r
["Re_Colburn_TLU","Reynolds number vector for Colburn factor","Reynolds number vector for Colburn factor","[100, 150, 1000]","",[],"Parameters","参数"],\r
["Colburn_factor_TLU","Colburn factor vector","Colburn factor vector","[.019, .013, .002]","",[],"Parameters","参数"],\r
["Re_Nu_TLU","Reynolds number vector for Nusselt number","Reynolds number vector for Nusselt number","[100, 150, 1000]","",[],"Parameters","参数"],\r
["Pr_Nu_TLU","Prandtl number vector for Nusselt number","Prandtl number vector for Nusselt number","[1, 10]","",[],"Parameters","参数"],\r
["Nu_TLU","Nusselt number table, Nu(Re,Pr)","Nusselt number table, Nu(Re,Pr)","[3.72, 4.21; 3.75, 4.44; 4.21, 7.15]","",[],"Parameters","参数"],\r
["mdot_threshold","Threshold mass flow rate for flow reversal","Threshold mass flow rate for flow reversal","1e-4","kg/s",[],"Parameters","参数"],\r
["dynamic_compressibility","Enable dynamic compressibility","Enable dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["p_init","Initial pressure","Initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_init_priority","Initial pressure priority","Initial pressure priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T_init","Initial temperature","Initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_init_priority","Initial temperature priority","Initial temperature priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal","Nominal pressure","Nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal","Nominal temperature","Nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"换热器接口 (G)"},\r
{"name":"Heat Exchanger Interface (TL)","id":"fluids.heat_exchangers.fundamental_components.heat_exchanger_interface_TL","path":"Simscape / Fluids / Heat Exchangers / Fundamental Components","ports":[["A","thermal_liquid"],["B","thermal_liquid"],["H","thermal"],["C","output"],["HC","output"]],"params":[\r
["min_flow_area","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Parameters","参数"],\r
["Dh_press","Hydraulic diameter for pressure loss","Hydraulic diameter for pressure loss","0.1","m",[],"Parameters","参数"],\r
["liquid_volume","Thermal Liquid volume","Thermal Liquid volume","0.01","m^3",[],"Parameters","参数"],\r
["Re_lam","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Parameters","参数"],\r
["Re_tur","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Parameters","参数"],\r
["pressure_loss_spec","Pressure loss model","压降模型","LossCoeff","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"],["TabulatedDarcy","Tabulated data - Darcy friction factor vs. Reynolds number","Tabulated data - Darcy friction factor vs. Reynolds number"],["TabulatedEuler","Tabulated data - Euler number vs. Reynolds number","Tabulated data - Euler number vs. Reynolds number"]],"Parameters","参数"],\r
["pressure_loss_coeff","Pressure loss coefficient","压降系数","0.1","",[],"Parameters","参数"],\r
["length_press","Length of flow path from inlet to outlet","Length of flow path from inlet to outlet","1","m",[],"Parameters","参数"],\r
["length_add","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Parameters","参数"],\r
["roughness","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Parameters","参数"],\r
["Re_friction_TLU","Reynolds number vector for Darcy friction factor","Reynolds number vector for Darcy friction factor","[400, 1000, 1500, 3000, 4000, 6000, 10000, 20000, 40000, 60000, 100000, 100000000]","",[],"Parameters","参数"],\r
["friction_factor_TLU","Darcy friction factor vector","Darcy friction factor vector","[.264, .112, .071, .0417, .0387, .0268, .025, .0232, .0226, .022, .0214, .0214]","",[],"Parameters","参数"],\r
["shape_factor","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Parameters","参数"],\r
["Re_Euler_TLU","Reynolds number vector for Euler number","Reynolds number vector for Euler number","[50, 500, 1000, 2000]","",[],"Parameters","参数"],\r
["Euler_TLU","Euler number vector","Euler number vector","[4.4505, .6864, .4791, .3755]","",[],"Parameters","参数"],\r
["heat_transfer_spec","Heat transfer coefficient model","换热系数模型","Constant","",[["Constant","Constant heat transfer coefficient","Constant heat transfer coefficient"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"],["TabulatedColburn","Tabulated data - Colburn factor vs. Reynolds number","Tabulated data - Colburn factor vs. Reynolds number"],["TabulatedNusselt","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number"]],"Parameters","参数"],\r
["heat_coeff","Liquid-wall heat transfer coefficient","Liquid-wall heat transfer coefficient","100","W/(K*m^2)",[],"Parameters","参数"],\r
["heat_transfer_area","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Parameters","参数"],\r
["length_heat","Length of flow path for heat transfer","Length of flow path for heat transfer","1","m",[],"Parameters","参数"],\r
["Nu_lam","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Parameters","参数"],\r
["Re_Colburn_TLU","Reynolds number vector for Colburn factor","Reynolds number vector for Colburn factor","[100, 150, 1000]","",[],"Parameters","参数"],\r
["Colburn_factor_TLU","Colburn factor vector","Colburn factor vector","[.019, .013, .002]","",[],"Parameters","参数"],\r
["Re_Nu_TLU","Reynolds number vector for Nusselt number","Reynolds number vector for Nusselt number","[100, 150, 1000]","",[],"Parameters","参数"],\r
["Pr_Nu_TLU","Prandtl number vector for Nusselt number","Prandtl number vector for Nusselt number","[1, 10]","",[],"Parameters","参数"],\r
["Nu_TLU","Nusselt number table, Nu(Re,Pr)","Nusselt number table, Nu(Re,Pr)","[3.72, 4.21; 3.75, 4.44; 4.21, 7.15]","",[],"Parameters","参数"],\r
["dynamic_compressibility","Enable dynamic compressibility","Enable dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0","Thermal Liquid initial temperature","Thermal Liquid initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0","Thermal Liquid initial pressure","Thermal Liquid initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal","Thermal Liquid nominal temperature","Thermal Liquid nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal","Thermal Liquid nominal pressure","Thermal Liquid nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"换热器接口 (TL)"},\r
{"name":"Specific Dissipation Heat Exchanger Interface (G)","id":"fluids.heat_exchangers.fundamental_components.specific_dissipation_heat_exchanger_interface_G","path":"Simscape / Fluids / Heat Exchangers / Fundamental Components","ports":[["A","gas"],["B","gas"],["H","thermal"],["CP","output"],["M","output"]],"params":[\r
["mdot_dp_TLU","Mass flow rate vector","Mass flow rate vector","[.3, .5, 1, 1.5, 2, 2.5]","kg/s",[],"Pressure Loss","压力损失"],\r
["p_diff_TLU","Pressure drop vector","Pressure drop vector","[3, 5, 10, 25, 35, 50] * 1e-3","MPa",[],"Pressure Loss","压力损失"],\r
["T_ref_in","Reference inflow temperature","Reference inflow temperature","293.15","K",[],"Pressure Loss","压力损失"],\r
["p_ref_in","Reference inflow pressure","Reference inflow pressure","0.101325","MPa",[],"Pressure Loss","压力损失"],\r
["mdot_threshold","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-6","kg/s",[],"Pressure Loss","压力损失"],\r
["gas_volume","Gas volume","Gas volume","0.01","m^3",[],"Pressure Loss","压力损失"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Pressure Loss","压力损失"],\r
["dynamic_compressibility","Enable dynamic compressibility","Enable dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["p_init","Initial pressure","Initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_init_priority","Initial pressure priority","Initial pressure priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T_init","Initial temperature","Initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_init_priority","Initial temperature priority","Initial temperature priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal","Nominal pressure","Nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal","Nominal temperature","Nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"比散热量换热器接口 (G)"},\r
{"name":"Specific Dissipation Heat Exchanger Interface (TL)","id":"fluids.heat_exchangers.fundamental_components.specific_dissipation_heat_exchanger_interface_TL","path":"Simscape / Fluids / Heat Exchangers / Fundamental Components","ports":[["A","thermal_liquid"],["B","thermal_liquid"],["H","thermal"],["CP","output"],["M","output"]],"params":[\r
["mdot_dp_TLU","Mass flow rate vector","Mass flow rate vector","[.3, .5, 1, 1.5, 2, 2.5]","kg/s",[],"Pressure Loss","压力损失"],\r
["p_diff_TLU","Pressure drop vector","Pressure drop vector","[3, 5, 10, 25, 35, 50] * 1e-3","MPa",[],"Pressure Loss","压力损失"],\r
["T_ref_in","Reference inflow temperature","Reference inflow temperature","293.15","K",[],"Pressure Loss","压力损失"],\r
["p_ref_in","Reference inflow pressure","Reference inflow pressure","0.101325","MPa",[],"Pressure Loss","压力损失"],\r
["mdot_threshold","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-3","kg/s",[],"Pressure Loss","压力损失"],\r
["liquid_volume","Thermal Liquid volume","Thermal Liquid volume","0.01","m^3",[],"Pressure Loss","压力损失"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Pressure Loss","压力损失"],\r
["dynamic_compressibility","Enable dynamic compressibility","Enable dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0","Thermal Liquid initial temperature","Thermal Liquid initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0","Thermal Liquid initial pressure","Thermal Liquid initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal","Thermal Liquid nominal temperature","Thermal Liquid nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal","Thermal Liquid nominal pressure","Thermal Liquid nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"比散热量换热器接口 (TL)"},\r
{"name":"Specific Dissipation Heat Transfer","id":"fluids.heat_exchangers.fundamental_components.specific_dissipation_heat_transfer","path":"Simscape / Fluids / Heat Exchangers / Fundamental Components","ports":[["H1","thermal"],["CP1","input"],["M1","input"],["H2","thermal"],["CP2","input"],["M2","input"]],"params":[\r
["mdot1_TLU","Fluid 1 mass flow rate vector, mdot1","Fluid 1 mass flow rate vector, mdot1","[.3, .5, .6, .7, 1, 1.4, 1.9, 2.3]","kg/s",[],"Parameters","参数"],\r
["mdot2_TLU","Fluid 2 mass flow rate vector, mdot2","Fluid 2 mass flow rate vector, mdot2","[.3, .5, 1, 1.3, 1.7, 2, 2.6, 3.3]","kg/s",[],"Parameters","参数"],\r
["SD_TLU","Specific dissipation table, SD(mdot1, mdot2)","Specific dissipation table, SD(mdot1, mdot2)","…","kW/K",[],"Parameters","参数"],\r
["mdot_threshold","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-3","kg/s",[],"Parameters","参数"],\r
["Q_check","Check if violating maximum specific dissipation","Check if violating maximum specific dissipation","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"]\r
],"states":[],"zh":"比散热量换热"},\r
{"name":"Heat Exchanger (G)","id":"fluids.heat_exchangers.gas.heat_exchanger_G","path":"Simscape / Fluids / Heat Exchangers / Gas","ports":[["A1","gas"],["B1","gas"],["Q1","output"],["H2","thermal"],["C2","input"],["HC2","input"]],"params":[\r
["hex_type","Flow arrangement","流动布置","ParallelCounter","",[["ParallelCounter","Parallel or counter flow","Parallel or counter flow"],["ShellTube","Shell and tube","Shell and tube"],["Cross","Cross flow","Cross flow"],["Generic","Generic - effectiveness table","Generic - effectiveness table"]],"Common","公共参数"],\r
["cross_type","Cross flow type","Cross flow type","MixedMixed","",[["MixedMixed","Both fluids mixed","两侧均混合"],["UnmixedUnmixed","Both fluids unmixed","两侧均不混合"],["MixedUnmixed","Gas mixed & Controlled Fluid unmixed","Gas mixed & Controlled Fluid unmixed"],["UnmixedMixed","Gas unmixed & Controlled Fluid mixed","Gas unmixed & Controlled Fluid mixed"]],"Common","公共参数"],\r
["shell_num","Number of shell passes","Number of shell passes","1","",[],"Common","公共参数"],\r
["NTU_TLU","Number of heat transfer units vector, NTU","Number of heat transfer units vector, NTU","[.5, 1, 2, 3, 4, 5]","",[],"Common","公共参数"],\r
["CR_TLU","Thermal capacity ratio vector, CR","Thermal capacity ratio vector, CR","[0, .25, .5, .75, 1]","",[],"Common","公共参数"],\r
["eff_TLU","Effectiveness table, E(NTU,CR)","Effectiveness table, E(NTU,CR)","…","",[],"Common","公共参数"],\r
["R_wall","Wall thermal resistance","壁面热阻","0","K/W",[],"Common","公共参数"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Common","公共参数"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Common","公共参数"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Common","公共参数"],\r
["min_flow_area_1","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Gas","气体"],\r
["Dh_press_1","Hydraulic diameter for pressure loss","Hydraulic diameter for pressure loss","0.1","m",[],"Gas","气体"],\r
["gas_volume_1","Gas volume","Gas volume","0.01","m^3",[],"Gas","气体"],\r
["Re_lam_1","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Gas","气体"],\r
["Re_tur_1","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Gas","气体"],\r
["pressure_loss_spec_1","Pressure loss model","压降模型","LossCoeff","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"],["TabulatedDarcy","Tabulated data - Darcy friction factor vs. Reynolds number","Tabulated data - Darcy friction factor vs. Reynolds number"],["TabulatedEuler","Tabulated data - Euler number vs. Reynolds number","Tabulated data - Euler number vs. Reynolds number"]],"Gas","气体"],\r
["pressure_loss_coeff_1","Pressure loss coefficient","压降系数","0.1","",[],"Gas","气体"],\r
["length_press_1","Length of flow path from inlet to outlet","Length of flow path from inlet to outlet","1","m",[],"Gas","气体"],\r
["length_add_1","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Gas","气体"],\r
["roughness_1","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Gas","气体"],\r
["Re_friction_TLU_1","Reynolds number vector for Darcy friction factor","Reynolds number vector for Darcy friction factor","[400, 1000, 1500, 3000, 4000, 6000, 10000, 20000, 40000, 60000, 100000, 100000000]","",[],"Gas","气体"],\r
["friction_factor_TLU_1","Darcy friction factor vector","Darcy friction factor vector","[.264, .112, .071, .0417, .0387, .0268, .025, .0232, .0226, .022, .0214, .0214]","",[],"Gas","气体"],\r
["shape_factor_1","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Gas","气体"],\r
["Re_Euler_TLU_1","Reynolds number vector for Euler number","Reynolds number vector for Euler number","[50, 500, 1000, 2000]","",[],"Gas","气体"],\r
["Euler_TLU_1","Euler number vector","Euler number vector","[4.4505, .6864, .4791, .3755]","",[],"Gas","气体"],\r
["heat_transfer_spec_1","Heat transfer coefficient model","换热系数模型","Constant","",[["Constant","Constant heat transfer coefficient","Constant heat transfer coefficient"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"],["TabulatedColburn","Tabulated data - Colburn factor vs. Reynolds number","Tabulated data - Colburn factor vs. Reynolds number"],["TabulatedNusselt","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number"]],"Gas","气体"],\r
["heat_transfer_area_1","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Gas","气体"],\r
["heat_coeff_1","Gas-wall heat transfer coefficient","Gas-wall heat transfer coefficient","100","W/(K*m^2)",[],"Gas","气体"],\r
["length_heat_1","Length of flow path for heat transfer","Length of flow path for heat transfer","1","m",[],"Gas","气体"],\r
["Nu_lam_1","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Gas","气体"],\r
["Re_Colburn_TLU_1","Reynolds number vector for Colburn factor","Reynolds number vector for Colburn factor","[100, 150, 1000]","",[],"Gas","气体"],\r
["Colburn_factor_TLU_1","Colburn factor vector","Colburn factor vector","[.019, .013, .002]","",[],"Gas","气体"],\r
["Re_Nu_TLU_1","Reynolds number vector for Nusselt number","Reynolds number vector for Nusselt number","[100, 150, 1000]","",[],"Gas","气体"],\r
["Pr_Nu_TLU_1","Prandtl number vector for Nusselt number","Prandtl number vector for Nusselt number","[1, 10]","",[],"Gas","气体"],\r
["Nu_TLU_1","Nusselt number table, Nu(Re,Pr)","Nusselt number table, Nu(Re,Pr)","[3.72, 4.21; 3.75, 4.44; 4.21, 7.15]","",[],"Gas","气体"],\r
["fouling_factor_1","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Gas","气体"],\r
["mdot_threshold_1","Threshold mass flow rate for flow reversal","Threshold mass flow rate for flow reversal","1e-4","kg/s",[],"Gas","气体"],\r
["min_heat_coeff_1","Minimum gas-wall heat transfer coefficient","Minimum gas-wall heat transfer coefficient","1","W/(K*m^2)",[],"Gas","气体"],\r
["heat_transfer_area_2","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Controlled Fluid","受控流体"],\r
["fouling_factor_2","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Controlled Fluid","受控流体"],\r
["min_heat_coeff_2","Minimum fluid-wall heat transfer coefficient","Minimum fluid-wall heat transfer coefficient","1","W/(K*m^2)",[],"Controlled Fluid","受控流体"],\r
["dynamic_compressibility_1","Enable Gas dynamic compressibility","Enable Gas dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_1","Gas initial temperature","Gas initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_1","Gas initial pressure","Gas initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_1","Gas nominal temperature","Gas nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_1","Gas nominal pressure","Gas nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"换热器 (G)"},\r
{"name":"Heat Exchanger (G-G)","id":"fluids.heat_exchangers.gas.heat_exchanger_G_G","path":"Simscape / Fluids / Heat Exchangers / Gas","ports":[["A1","gas"],["B1","gas"],["Q1","output"],["Q2","output"],["A2","gas"],["B2","gas"]],"params":[\r
["hex_type","Flow arrangement","流动布置","ParallelCounter","",[["ParallelCounter","Parallel or counter flow","Parallel or counter flow"],["ShellTube","Shell and tube","Shell and tube"],["Cross","Cross flow","Cross flow"],["Generic","Generic - effectiveness table","Generic - effectiveness table"]],"Common","公共参数"],\r
["cross_type","Cross flow type","Cross flow type","MixedMixed","",[["MixedMixed","Both fluids mixed","两侧均混合"],["UnmixedUnmixed","Both fluids unmixed","两侧均不混合"],["MixedUnmixed","Gas 1 mixed & Gas 2 unmixed","Gas 1 mixed & Gas 2 unmixed"],["UnmixedMixed","Gas 1 unmixed & Gas 2 mixed","Gas 1 unmixed & Gas 2 mixed"]],"Common","公共参数"],\r
["shell_num","Number of shell passes","Number of shell passes","1","",[],"Common","公共参数"],\r
["NTU_TLU","Number of heat transfer units vector, NTU","Number of heat transfer units vector, NTU","[.5, 1, 2, 3, 4, 5]","",[],"Common","公共参数"],\r
["CR_TLU","Thermal capacity ratio vector, CR","Thermal capacity ratio vector, CR","[0, .25, .5, .75, 1]","",[],"Common","公共参数"],\r
["eff_TLU","Effectiveness table, E(NTU,CR)","Effectiveness table, E(NTU,CR)","…","",[],"Common","公共参数"],\r
["R_wall","Wall thermal resistance","壁面热阻","0","K/W",[],"Common","公共参数"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Common","公共参数"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Common","公共参数"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Common","公共参数"],\r
["min_flow_area_1","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Gas 1","气体 1"],\r
["Dh_press_1","Hydraulic diameter for pressure loss","Hydraulic diameter for pressure loss","0.1","m",[],"Gas 1","气体 1"],\r
["gas_volume_1","Gas volume","Gas volume","0.01","m^3",[],"Gas 1","气体 1"],\r
["Re_lam_1","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Gas 1","气体 1"],\r
["Re_tur_1","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Gas 1","气体 1"],\r
["pressure_loss_spec_1","Pressure loss model","压降模型","LossCoeff","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"],["TabulatedDarcy","Tabulated data - Darcy friction factor vs. Reynolds number","Tabulated data - Darcy friction factor vs. Reynolds number"],["TabulatedEuler","Tabulated data - Euler number vs. Reynolds number","Tabulated data - Euler number vs. Reynolds number"]],"Gas 1","气体 1"],\r
["pressure_loss_coeff_1","Pressure loss coefficient","压降系数","0.1","",[],"Gas 1","气体 1"],\r
["length_press_1","Length of flow path from inlet to outlet","Length of flow path from inlet to outlet","1","m",[],"Gas 1","气体 1"],\r
["length_add_1","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Gas 1","气体 1"],\r
["roughness_1","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Gas 1","气体 1"],\r
["Re_friction_TLU_1","Reynolds number vector for Darcy friction factor","Reynolds number vector for Darcy friction factor","[400, 1000, 1500, 3000, 4000, 6000, 10000, 20000, 40000, 60000, 100000, 100000000]","",[],"Gas 1","气体 1"],\r
["friction_factor_TLU_1","Darcy friction factor vector","Darcy friction factor vector","[.264, .112, .071, .0417, .0387, .0268, .025, .0232, .0226, .022, .0214, .0214]","",[],"Gas 1","气体 1"],\r
["shape_factor_1","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Gas 1","气体 1"],\r
["Re_Euler_TLU_1","Reynolds number vector for Euler number","Reynolds number vector for Euler number","[50, 500, 1000, 2000]","",[],"Gas 1","气体 1"],\r
["Euler_TLU_1","Euler number vector","Euler number vector","[4.4505, .6864, .4791, .3755]","",[],"Gas 1","气体 1"],\r
["heat_transfer_spec_1","Heat transfer coefficient model","换热系数模型","Constant","",[["Constant","Constant heat transfer coefficient","Constant heat transfer coefficient"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"],["TabulatedColburn","Tabulated data - Colburn factor vs. Reynolds number","Tabulated data - Colburn factor vs. Reynolds number"],["TabulatedNusselt","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number"]],"Gas 1","气体 1"],\r
["heat_transfer_area_1","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Gas 1","气体 1"],\r
["heat_coeff_1","Gas-wall heat transfer coefficient","Gas-wall heat transfer coefficient","100","W/(K*m^2)",[],"Gas 1","气体 1"],\r
["length_heat_1","Length of flow path for heat transfer","Length of flow path for heat transfer","1","m",[],"Gas 1","气体 1"],\r
["Nu_lam_1","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Gas 1","气体 1"],\r
["Re_Colburn_TLU_1","Reynolds number vector for Colburn factor","Reynolds number vector for Colburn factor","[100, 150, 1000]","",[],"Gas 1","气体 1"],\r
["Colburn_factor_TLU_1","Colburn factor vector","Colburn factor vector","[.019, .013, .002]","",[],"Gas 1","气体 1"],\r
["Re_Nu_TLU_1","Reynolds number vector for Nusselt number","Reynolds number vector for Nusselt number","[100, 150, 1000]","",[],"Gas 1","气体 1"],\r
["Pr_Nu_TLU_1","Prandtl number vector for Nusselt number","Prandtl number vector for Nusselt number","[1, 10]","",[],"Gas 1","气体 1"],\r
["Nu_TLU_1","Nusselt number table, Nu(Re,Pr)","Nusselt number table, Nu(Re,Pr)","[3.72, 4.21; 3.75, 4.44; 4.21, 7.15]","",[],"Gas 1","气体 1"],\r
["fouling_factor_1","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Gas 1","气体 1"],\r
["mdot_threshold_1","Threshold mass flow rate for flow reversal","Threshold mass flow rate for flow reversal","1e-4","kg/s",[],"Gas 1","气体 1"],\r
["min_heat_coeff_1","Minimum gas-wall heat transfer coefficient","Minimum gas-wall heat transfer coefficient","1","W/(K*m^2)",[],"Gas 1","气体 1"],\r
["min_flow_area_2","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Gas 2","气体 2"],\r
["Dh_press_2","Hydraulic diameter for pressure loss","Hydraulic diameter for pressure loss","0.1","m",[],"Gas 2","气体 2"],\r
["gas_volume_2","Gas volume","Gas volume","0.01","m^3",[],"Gas 2","气体 2"],\r
["Re_lam_2","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Gas 2","气体 2"],\r
["Re_tur_2","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Gas 2","气体 2"],\r
["pressure_loss_spec_2","Pressure loss model","压降模型","LossCoeff","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"],["TabulatedDarcy","Tabulated data - Darcy friction factor vs. Reynolds number","Tabulated data - Darcy friction factor vs. Reynolds number"],["TabulatedEuler","Tabulated data - Euler number vs. Reynolds number","Tabulated data - Euler number vs. Reynolds number"]],"Gas 2","气体 2"],\r
["pressure_loss_coeff_2","Pressure loss coefficient","压降系数","0.1","",[],"Gas 2","气体 2"],\r
["length_press_2","Length of flow path from inlet to outlet","Length of flow path from inlet to outlet","1","m",[],"Gas 2","气体 2"],\r
["length_add_2","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Gas 2","气体 2"],\r
["roughness_2","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Gas 2","气体 2"],\r
["Re_friction_TLU_2","Reynolds number vector for Darcy friction factor","Reynolds number vector for Darcy friction factor","[400, 1000, 1500, 3000, 4000, 6000, 10000, 20000, 40000, 60000, 100000, 100000000]","",[],"Gas 2","气体 2"],\r
["friction_factor_TLU_2","Darcy friction factor vector","Darcy friction factor vector","[.264, .112, .071, .0417, .0387, .0268, .025, .0232, .0226, .022, .0214, .0214]","",[],"Gas 2","气体 2"],\r
["shape_factor_2","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Gas 2","气体 2"],\r
["Re_Euler_TLU_2","Reynolds number vector for Euler number","Reynolds number vector for Euler number","[50, 500, 1000, 2000]","",[],"Gas 2","气体 2"],\r
["Euler_TLU_2","Euler number vector","Euler number vector","[4.4505, .6864, .4791, .3755]","",[],"Gas 2","气体 2"],\r
["heat_transfer_spec_2","Heat transfer coefficient model","换热系数模型","Constant","",[["Constant","Constant heat transfer coefficient","Constant heat transfer coefficient"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"],["TabulatedColburn","Tabulated data - Colburn factor vs. Reynolds number","Tabulated data - Colburn factor vs. Reynolds number"],["TabulatedNusselt","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number"]],"Gas 2","气体 2"],\r
["heat_transfer_area_2","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Gas 2","气体 2"],\r
["heat_coeff_2","Gas-wall heat transfer coefficient","Gas-wall heat transfer coefficient","100","W/(K*m^2)",[],"Gas 2","气体 2"],\r
["length_heat_2","Length of flow path for heat transfer","Length of flow path for heat transfer","1","m",[],"Gas 2","气体 2"],\r
["Nu_lam_2","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Gas 2","气体 2"],\r
["Re_Colburn_TLU_2","Reynolds number vector for Colburn factor","Reynolds number vector for Colburn factor","[100, 150, 1000]","",[],"Gas 2","气体 2"],\r
["Colburn_factor_TLU_2","Colburn factor vector","Colburn factor vector","[.019, .013, .002]","",[],"Gas 2","气体 2"],\r
["Re_Nu_TLU_2","Reynolds number vector for Nusselt number","Reynolds number vector for Nusselt number","[100, 150, 1000]","",[],"Gas 2","气体 2"],\r
["Pr_Nu_TLU_2","Prandtl number vector for Nusselt number","Prandtl number vector for Nusselt number","[1, 10]","",[],"Gas 2","气体 2"],\r
["Nu_TLU_2","Nusselt number table, Nu(Re,Pr)","Nusselt number table, Nu(Re,Pr)","[3.72, 4.21; 3.75, 4.44; 4.21, 7.15]","",[],"Gas 2","气体 2"],\r
["fouling_factor_2","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Gas 2","气体 2"],\r
["mdot_threshold_2","Threshold mass flow rate for flow reversal","Threshold mass flow rate for flow reversal","1e-4","kg/s",[],"Gas 2","气体 2"],\r
["min_heat_coeff_2","Minimum gas-wall heat transfer coefficient","Minimum gas-wall heat transfer coefficient","1","W/(K*m^2)",[],"Gas 2","气体 2"],\r
["dynamic_compressibility_1","Enable Gas 1 dynamic compressibility","Enable Gas 1 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_1","Gas 1 initial temperature","Gas 1 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_1","Gas 1 initial pressure","Gas 1 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_1","Gas 1 nominal temperature","Gas 1 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_1","Gas 1 nominal pressure","Gas 1 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["dynamic_compressibility_2","Enable Gas 2 dynamic compressibility","Enable Gas 2 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_2","Gas 2 initial temperature","Gas 2 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_2","Gas 2 initial pressure","Gas 2 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_2","Gas 2 nominal temperature","Gas 2 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_2","Gas 2 nominal pressure","Gas 2 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"换热器 (G-G)"},\r
{"name":"Specific Dissipation Heat Exchanger (G)","id":"fluids.heat_exchangers.gas.specific_dissipation_heat_exchanger_G","path":"Simscape / Fluids / Heat Exchangers / Gas","ports":[["A1","gas"],["B1","gas"],["Q1","output"],["H2","thermal"],["CP2","input"],["M2","input"]],"params":[\r
["mdot1_TLU","Gas mass flow rate vector, mdot1","Gas mass flow rate vector, mdot1","[.3, .5, .6, .7, 1, 1.4, 1.9, 2.3]","kg/s",[],"Heat Transfer","传热"],\r
["mdot2_TLU","Controlled Fluid mass flow rate vector, mdot2","Controlled Fluid mass flow rate vector, mdot2","[.3, .5, 1, 1.3, 1.7, 2, 2.6, 3.3]","kg/s",[],"Heat Transfer","传热"],\r
["SD_TLU","Specific dissipation table, SD(mdot1, mdot2)","Specific dissipation table, SD(mdot1, mdot2)","…","kW/K",[],"Heat Transfer","传热"],\r
["Q_check","Check if violating maximum specific dissipation","Check if violating maximum specific dissipation","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Heat Transfer","传热"],\r
["mdot_dp_TLU_1","Mass flow rate vector","Mass flow rate vector","[.3, .5, 1, 1.5, 2, 2.5]","kg/s",[],"Pressure Loss","压力损失"],\r
["p_diff_TLU_1","Pressure drop vector","Pressure drop vector","[3, 5, 10, 25, 35, 50] * 1e-3","MPa",[],"Pressure Loss","压力损失"],\r
["T_ref_in_1","Reference inflow temperature","Reference inflow temperature","293.15","K",[],"Pressure Loss","压力损失"],\r
["p_ref_in_1","Reference inflow pressure","Reference inflow pressure","0.101325","MPa",[],"Pressure Loss","压力损失"],\r
["mdot_threshold_1","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-6","kg/s",[],"Pressure Loss","压力损失"],\r
["gas_volume_1","Gas volume","Gas volume","0.01","m^3",[],"Pressure Loss","压力损失"],\r
["area_1","Cross-sectional area at ports A1 and B1","Cross-sectional area at ports A1 and B1","0.01","m^2",[],"Pressure Loss","压力损失"],\r
["dynamic_compressibility_1","Enable Gas dynamic compressibility","Enable Gas dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_1","Gas initial temperature","Gas initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_1","Gas initial pressure","Gas initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_1","Gas nominal temperature","Gas nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_1","Gas nominal pressure","Gas nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"比散热量换热器 (G)"},\r
{"name":"Specific Dissipation Heat Exchanger (G-G)","id":"fluids.heat_exchangers.gas.specific_dissipation_heat_exchanger_G_G","path":"Simscape / Fluids / Heat Exchangers / Gas","ports":[["A1","gas"],["B1","gas"],["Q1","output"],["Q2","output"],["A2","gas"],["B2","gas"]],"params":[\r
["mdot1_TLU","Gas 1 mass flow rate vector, mdot1","Gas 1 mass flow rate vector, mdot1","[.3, .5, .6, .7, 1, 1.4, 1.9, 2.3]","kg/s",[],"Heat Transfer","传热"],\r
["mdot2_TLU","Gas 2 mass flow rate vector, mdot2","Gas 2 mass flow rate vector, mdot2","[.3, .5, 1, 1.3, 1.7, 2, 2.6, 3.3]","kg/s",[],"Heat Transfer","传热"],\r
["SD_TLU","Specific dissipation table, SD(mdot1, mdot2)","Specific dissipation table, SD(mdot1, mdot2)","…","kW/K",[],"Heat Transfer","传热"],\r
["Q_check","Check if violating maximum specific dissipation","Check if violating maximum specific dissipation","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Heat Transfer","传热"],\r
["mdot_dp_TLU_1","Mass flow rate vector","Mass flow rate vector","[.3, .5, 1, 1.5, 2, 2.5]","kg/s",[],"Gas 1","气体 1"],\r
["p_diff_TLU_1","Pressure drop vector","Pressure drop vector","[3, 5, 10, 25, 35, 50] * 1e-3","MPa",[],"Gas 1","气体 1"],\r
["T_ref_in_1","Reference inflow temperature","Reference inflow temperature","293.15","K",[],"Gas 1","气体 1"],\r
["p_ref_in_1","Reference inflow pressure","Reference inflow pressure","0.101325","MPa",[],"Gas 1","气体 1"],\r
["mdot_threshold_1","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-6","kg/s",[],"Gas 1","气体 1"],\r
["gas_volume_1","Gas 1 volume","Gas 1 volume","0.01","m^3",[],"Gas 1","气体 1"],\r
["area_1","Cross-sectional area at ports A1 and B1","Cross-sectional area at ports A1 and B1","0.01","m^2",[],"Gas 1","气体 1"],\r
["mdot_dp_TLU_2","Mass flow rate vector","Mass flow rate vector","[.3, .5, 1, 1.5, 2, 2.5]","kg/s",[],"Gas 2","气体 2"],\r
["p_diff_TLU_2","Pressure drop vector","Pressure drop vector","[3, 5, 10, 25, 35, 50] * 1e-3","MPa",[],"Gas 2","气体 2"],\r
["T_ref_in_2","Reference inflow temperature","Reference inflow temperature","293.15","K",[],"Gas 2","气体 2"],\r
["p_ref_in_2","Reference inflow pressure","Reference inflow pressure","0.101325","MPa",[],"Gas 2","气体 2"],\r
["mdot_threshold_2","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-6","kg/s",[],"Gas 2","气体 2"],\r
["gas_volume_2","Gas 2 volume","Gas 2 volume","0.01","m^3",[],"Gas 2","气体 2"],\r
["area_2","Cross-sectional area at ports A2 and B2","Cross-sectional area at ports A2 and B2","0.01","m^2",[],"Gas 2","气体 2"],\r
["dynamic_compressibility_1","Enable Gas 1 dynamic compressibility","Enable Gas 1 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_1","Gas 1 initial temperature","Gas 1 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_1","Gas 1 initial pressure","Gas 1 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_1","Gas 1 nominal temperature","Gas 1 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_1","Gas 1 nominal pressure","Gas 1 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["dynamic_compressibility_2","Enable Gas 2 dynamic compressibility","Enable Gas 2 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_2","Gas 2 initial temperature","Gas 2 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_2","Gas 2 initial pressure","Gas 2 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_2","Gas 2 nominal temperature","Gas 2 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_2","Gas 2 nominal pressure","Gas 2 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"比散热量换热器 (G-G)"},\r
{"name":"System-Level Heat Exchanger (G-G)","id":"fluids.heat_exchangers.gas.system_level_heat_exchanger_G_G","path":"Simscape / Fluids / Heat Exchangers / Gas","ports":[["A1","gas"],["B1","gas"],["Q1","output"],["Q2","output"],["A2","gas"],["B2","gas"]],"params":[\r
["flow_arrangement","Flow arrangement at nominal operating conditions","Flow arrangement at nominal operating conditions","Counter","",[["Parallel","Parallel flow - Both fluids flow from A to B","Parallel flow - Both fluids flow from A to B"],["Counter","Counter flow - Gas 1 flows from A to B, Gas 2 flows from B to A","Counter flow - Gas 1 flows from A to B, Gas 2 flows from B to A"],["Cross","Cross flow - Both fluids flow from A to B","Cross flow - Both fluids flow from A to B"]],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["nominal_init_wall","Initialize wall temperature to nominal operating conditions","Initialize wall temperature to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["T_wall_init","Initial wall temperature","Initial wall temperature","293.15","K",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["operating_condition_G1","Nominal operating condition","Nominal operating condition","Cooling","",[["Cooling","Heat transfer from Gas 1 to Gas 2","Heat transfer from Gas 1 to Gas 2"],["Heating","Heat transfer from Gas 2 to Gas 1","Heat transfer from Gas 2 to Gas 1"]],"Gas 1","气体 1"],\r
["mdot_nominal_G1","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Gas 1","气体 1"],\r
["delta_p_nominal_G1","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Gas 1","气体 1"],\r
["p_in_nominal_G1","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Gas 1","气体 1"],\r
["T_in_nominal_G1","Nominal inlet temperature","Nominal inlet temperature","333.15","K",[],"Gas 1","气体 1"],\r
["capacity_spec_G1","Heat transfer capacity specification","Heat transfer capacity specification","HeatTransfer","",[["HeatTransfer","Rate of heat transfer","Rate of heat transfer"],["OutletCondition","Outlet condition","Outlet condition"]],"Gas 1","气体 1"],\r
["Q_nominal","Nominal rate of heat transfer","Nominal rate of heat transfer","1","kW",[],"Gas 1","气体 1"],\r
["T_out_nominal_G1","Nominal outlet temperature","Nominal outlet temperature","323.15","K",[],"Gas 1","气体 1"],\r
["volume_G1","Gas 1 volume","Gas 1 volume","0.1","m^3",[],"Gas 1","气体 1"],\r
["nominal_init_G1","Initialize gas 1 to nominal operating conditions","Initialize gas 1 to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Gas 1","气体 1"],\r
["p_init_G1","Initial gas 1 pressure","Initial gas 1 pressure","0.101325","MPa",[],"Gas 1","气体 1"],\r
["T_init_G1","Initial gas 1 temperature","Initial gas 1 temperature","293.15","K",[],"Gas 1","气体 1"],\r
["mdot_nominal_G2","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Gas 2","气体 2"],\r
["delta_p_nominal_G2","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Gas 2","气体 2"],\r
["p_in_nominal_G2","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Gas 2","气体 2"],\r
["T_in_nominal_G2","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Gas 2","气体 2"],\r
["volume_G2","Gas 2 volume","Gas 2 volume","0.1","m^3",[],"Gas 2","气体 2"],\r
["nominal_init_G2","Initialize gas 2 to nominal operating conditions","Initialize gas 2 to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Gas 2","气体 2"],\r
["p_init_G2","Initial gas 2 pressure","Initial gas 2 pressure","0.101325","MPa",[],"Gas 2","气体 2"],\r
["T_init_G2","Initial gas 2 temperature","Initial gas 2 temperature","293.15","K",[],"Gas 2","气体 2"],\r
["a_G1","a in Nu = a*Re^b*Pr^c for gas 1","a in Nu = a*Re^b*Pr^c for gas 1","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_G1","b in Nu = a*Re^b*Pr^c for gas 1","b in Nu = a*Re^b*Pr^c for gas 1","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_G1","c in Nu = a*Re^b*Pr^c for gas 1","c in Nu = a*Re^b*Pr^c for gas 1","0.33","",[],"Correlation Coefficients","关联式系数"],\r
["a_G2","a in Nu = a*Re^b*Pr^c for gas 2","a in Nu = a*Re^b*Pr^c for gas 2","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_G2","b in Nu = a*Re^b*Pr^c for gas 2","b in Nu = a*Re^b*Pr^c for gas 2","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_G2","c in Nu = a*Re^b*Pr^c for gas 2","c in Nu = a*Re^b*Pr^c for gas 2","0.33","",[],"Correlation Coefficients","关联式系数"]\r
],"states":[],"zh":"系统级换热器 (G-G)"},\r
{"name":"System-Level Heat Exchanger (MA-MA)","id":"fluids.heat_exchangers.moist_air.system_level_heat_exchanger_MA_MA","path":"Simscape / Fluids / Heat Exchangers / Moist Air","ports":[["A1","moist_air"],["B1","moist_air"],["Q1","output"],["Q2","output"],["W1","output"],["W2","output"],["A2","moist_air"],["B2","moist_air"]],"params":[\r
["flow_arrangement","Flow arrangement at nominal operating conditions","Flow arrangement at nominal operating conditions","Counter","",[["Parallel","Parallel flow - Both fluids flow from A to B","Parallel flow - Both fluids flow from A to B"],["Counter","Counter flow - Moist Air 1 flows from A to B, Moist Air 2 flows from B to A","Counter flow - Moist Air 1 flows from A to B, Moist Air 2 flows from B to A"],["Cross","Cross flow - Both fluids flow from A to B","Cross flow - Both fluids flow from A to B"]],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["nominal_init_wall","Initialize wall temperature to nominal operating conditions","Initialize wall temperature to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["T_wall_init","Initial wall temperature","Initial wall temperature","293.15","K",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["operating_condition_MA1","Nominal operating condition","Nominal operating condition","Cooling","",[["Cooling","Heat transfer from Moist Air 1 to Moist Air 2","Heat transfer from Moist Air 1 to Moist Air 2"],["Heating","Heat transfer from Moist Air 2 to Moist Air 1","Heat transfer from Moist Air 2 to Moist Air 1"]],"Moist Air 1","湿空气 1"],\r
["mdot_nominal_MA1","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Moist Air 1","湿空气 1"],\r
["delta_p_nominal_MA1","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Moist Air 1","湿空气 1"],\r
["p_in_nominal_MA1","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Moist Air 1","湿空气 1"],\r
["T_in_nominal_MA1","Nominal inlet temperature","Nominal inlet temperature","333.15","K",[],"Moist Air 1","湿空气 1"],\r
["inlet_humidity_spec_MA1","Inlet humidity specification","Inlet humidity specification","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 1","湿空气 1"],\r
["RH_in_nominal_MA1","Nominal inlet relative humidity","Nominal inlet relative humidity","0.5","",[],"Moist Air 1","湿空气 1"],\r
["x_w_in_nominal_MA1","Nominal inlet specific humidity","Nominal inlet specific humidity","0.01","",[],"Moist Air 1","湿空气 1"],\r
["y_w_in_nominal_MA1","Nominal inlet water vapor mole fraction","Nominal inlet water vapor mole fraction","0.01","",[],"Moist Air 1","湿空气 1"],\r
["HR_in_nominal_MA1","Nominal inlet humidity ratio","Nominal inlet humidity ratio","0.01","",[],"Moist Air 1","湿空气 1"],\r
["Tw_in_nominal_MA1","Nominal inlet wet-bulb temperature","Nominal inlet wet-bulb temperature","320","K",[],"Moist Air 1","湿空气 1"],\r
["inlet_trace_gas_spec_MA1","Inlet trace gas specification","Inlet trace gas specification","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 1","湿空气 1"],\r
["x_g_in_nominal_MA1","Nominal inlet trace gas mass fraction","Nominal inlet trace gas mass fraction","0.001","",[],"Moist Air 1","湿空气 1"],\r
["y_g_in_nominal_MA1","Nominal inlet trace gas mole fraction","Nominal inlet trace gas mole fraction","0.001","",[],"Moist Air 1","湿空气 1"],\r
["capacity_spec_MA1","Heat transfer capacity specification","Heat transfer capacity specification","HeatTransfer","",[["HeatTransfer","Rate of heat transfer","Rate of heat transfer"],["OutletCondition","Outlet condition","Outlet condition"]],"Moist Air 1","湿空气 1"],\r
["Q_nominal","Nominal rate of heat transfer","Nominal rate of heat transfer","1","kW",[],"Moist Air 1","湿空气 1"],\r
["T_out_nominal_MA1","Nominal outlet temperature","Nominal outlet temperature","323.15","K",[],"Moist Air 1","湿空气 1"],\r
["volume_MA1","Moist air 1 volume","Moist air 1 volume","0.1","m^3",[],"Moist Air 1","湿空气 1"],\r
["nominal_init_MA1","Initialize moist air 1 to nominal operating conditions","Initialize moist air 1 to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Moist Air 1","湿空气 1"],\r
["p_init_MA1","Initial moist air 1 pressure","Initial moist air 1 pressure","0.101325","MPa",[],"Moist Air 1","湿空气 1"],\r
["T_init_MA1","Initial moist air 1 temperature","Initial moist air 1 temperature","293.15","K",[],"Moist Air 1","湿空气 1"],\r
["humidity_spec_MA1","Initial humidity specification","初始湿度指定方式","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 1","湿空气 1"],\r
["RH_init_MA1","Initial moist air 1 relative humidity","Initial moist air 1 relative humidity","0.5","",[],"Moist Air 1","湿空气 1"],\r
["x_w_init_MA1","Initial moist air 1 specific humidity","Initial moist air 1 specific humidity","0.01","",[],"Moist Air 1","湿空气 1"],\r
["y_w_init_MA1","Initial moist air 1 water vapor mole fraction","Initial moist air 1 water vapor mole fraction","0.01","",[],"Moist Air 1","湿空气 1"],\r
["HR_init_MA1","Initial moist air 1 humidity ratio","Initial moist air 1 humidity ratio","0.01","",[],"Moist Air 1","湿空气 1"],\r
["Tw_init_MA1","Initial moist air 1 wet-bulb temperature","Initial moist air 1 wet-bulb temperature","287","K",[],"Moist Air 1","湿空气 1"],\r
["trace_gas_spec_MA1","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 1","湿空气 1"],\r
["x_g_init_MA1","Initial moist air 1 trace gas mass fraction","Initial moist air 1 trace gas mass fraction","0.001","",[],"Moist Air 1","湿空气 1"],\r
["y_g_init_MA1","Initial moist air 1 trace gas mole fraction","Initial moist air 1 trace gas mole fraction","0.001","",[],"Moist Air 1","湿空气 1"],\r
["r_d_init_MA1","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Moist Air 1","湿空气 1"],\r
["RH_ws_MA1","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Moist Air 1","湿空气 1"],\r
["time_constant_cond_MA1","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Moist Air 1","湿空气 1"],\r
["time_constant_evap_MA1","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Moist Air 1","湿空气 1"],\r
["fraction_entrained_MA1","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Moist Air 1","湿空气 1"],\r
["mdot_nominal_MA2","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Moist Air 2","湿空气 2"],\r
["delta_p_nominal_MA2","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Moist Air 2","湿空气 2"],\r
["p_in_nominal_MA2","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Moist Air 2","湿空气 2"],\r
["T_in_nominal_MA2","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Moist Air 2","湿空气 2"],\r
["inlet_humidity_spec_MA2","Inlet humidity specification","Inlet humidity specification","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["RH_in_nominal_MA2","Nominal inlet relative humidity","Nominal inlet relative humidity","0.5","",[],"Moist Air 2","湿空气 2"],\r
["x_w_in_nominal_MA2","Nominal inlet specific humidity","Nominal inlet specific humidity","0.01","",[],"Moist Air 2","湿空气 2"],\r
["y_w_in_nominal_MA2","Nominal inlet water vapor mole fraction","Nominal inlet water vapor mole fraction","0.01","",[],"Moist Air 2","湿空气 2"],\r
["HR_in_nominal_MA2","Nominal inlet humidity ratio","Nominal inlet humidity ratio","0.01","",[],"Moist Air 2","湿空气 2"],\r
["Tw_in_nominal_MA2","Nominal inlet wet-bulb temperature","Nominal inlet wet-bulb temperature","287","K",[],"Moist Air 2","湿空气 2"],\r
["inlet_trace_gas_spec_MA2","Inlet trace gas specification","Inlet trace gas specification","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 2","湿空气 2"],\r
["x_g_in_nominal_MA2","Nominal inlet trace gas mass fraction","Nominal inlet trace gas mass fraction","0.001","",[],"Moist Air 2","湿空气 2"],\r
["y_g_in_nominal_MA2","Nominal inlet trace gas mole fraction","Nominal inlet trace gas mole fraction","0.001","",[],"Moist Air 2","湿空气 2"],\r
["volume_MA2","Moist air 2 volume","Moist air 2 volume","0.1","m^3",[],"Moist Air 2","湿空气 2"],\r
["nominal_init_MA2","Initialize moist air 2 to nominal operating conditions","Initialize moist air 2 to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Moist Air 2","湿空气 2"],\r
["p_init_MA2","Initial moist air 2 pressure","Initial moist air 2 pressure","0.101325","MPa",[],"Moist Air 2","湿空气 2"],\r
["T_init_MA2","Initial moist air 2 temperature","Initial moist air 2 temperature","293.15","K",[],"Moist Air 2","湿空气 2"],\r
["humidity_spec_MA2","Initial humidity specification","初始湿度指定方式","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["RH_init_MA2","Initial moist air 2 relative humidity","Initial moist air 2 relative humidity","0.5","",[],"Moist Air 2","湿空气 2"],\r
["x_w_init_MA2","Initial moist air 2 specific humidity","Initial moist air 2 specific humidity","0.01","",[],"Moist Air 2","湿空气 2"],\r
["y_w_init_MA2","Initial moist air 2 water vapor mole fraction","Initial moist air 2 water vapor mole fraction","0.01","",[],"Moist Air 2","湿空气 2"],\r
["HR_init_MA2","Initial moist air 2 humidity ratio","Initial moist air 2 humidity ratio","0.01","",[],"Moist Air 2","湿空气 2"],\r
["Tw_init_MA2","Initial moist air 2 wet-bulb temperature","Initial moist air 2 wet-bulb temperature","287","K",[],"Moist Air 2","湿空气 2"],\r
["trace_gas_spec_MA2","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 2","湿空气 2"],\r
["x_g_init_MA2","Initial moist air 2 trace gas mass fraction","Initial moist air 2 trace gas mass fraction","0.001","",[],"Moist Air 2","湿空气 2"],\r
["y_g_init_MA2","Initial moist air 2 trace gas mole fraction","Initial moist air 2 trace gas mole fraction","0.001","",[],"Moist Air 2","湿空气 2"],\r
["r_d_init_MA2","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Moist Air 2","湿空气 2"],\r
["RH_ws_MA2","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Moist Air 2","湿空气 2"],\r
["time_constant_cond_MA2","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["time_constant_evap_MA2","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["fraction_entrained_MA2","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Moist Air 2","湿空气 2"],\r
["a_MA1","a in Nu = a*Re^b*Pr^c for moist air 1","a in Nu = a*Re^b*Pr^c for moist air 1","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_MA1","b in Nu = a*Re^b*Pr^c for moist air 1","b in Nu = a*Re^b*Pr^c for moist air 1","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_MA1","c in Nu = a*Re^b*Pr^c for moist air 1","c in Nu = a*Re^b*Pr^c for moist air 1","0.33","",[],"Correlation Coefficients","关联式系数"],\r
["a_MA2","a in Nu = a*Re^b*Pr^c for moist air 2","a in Nu = a*Re^b*Pr^c for moist air 2","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_MA2","b in Nu = a*Re^b*Pr^c for moist air 2","b in Nu = a*Re^b*Pr^c for moist air 2","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_MA2","c in Nu = a*Re^b*Pr^c for moist air 2","c in Nu = a*Re^b*Pr^c for moist air 2","0.33","",[],"Correlation Coefficients","关联式系数"]\r
],"states":[],"zh":"系统级换热器 (MA-MA)"},\r
{"name":"Heat Exchanger (TL-TL)","id":"fluids.heat_exchangers.thermal_liquid.heat_exchanger_TL_TL","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["Q2","output"],["A2","thermal_liquid"],["B2","thermal_liquid"]],"params":[\r
["hex_type","Flow arrangement","流动布置","ParallelCounter","",[["ParallelCounter","Parallel or counter flow","Parallel or counter flow"],["ShellTube","Shell and tube","Shell and tube"],["Cross","Cross flow","Cross flow"],["Generic","Generic - effectiveness table","Generic - effectiveness table"]],"Common","公共参数"],\r
["cross_type","Cross flow type","Cross flow type","MixedMixed","",[["MixedMixed","Both fluids mixed","两侧均混合"],["UnmixedUnmixed","Both fluids unmixed","两侧均不混合"],["MixedUnmixed","Thermal Liquid 1 mixed & Thermal Liquid 2 unmixed","Thermal Liquid 1 mixed & Thermal Liquid 2 unmixed"],["UnmixedMixed","Thermal Liquid 1 unmixed & Thermal Liquid 2 mixed","Thermal Liquid 1 unmixed & Thermal Liquid 2 mixed"]],"Common","公共参数"],\r
["shell_num","Number of shell passes","Number of shell passes","1","",[],"Common","公共参数"],\r
["NTU_TLU","Number of heat transfer units vector, NTU","Number of heat transfer units vector, NTU","[.5, 1, 2, 3, 4, 5]","",[],"Common","公共参数"],\r
["CR_TLU","Thermal capacity ratio vector, CR","Thermal capacity ratio vector, CR","[0, .25, .5, .75, 1]","",[],"Common","公共参数"],\r
["eff_TLU","Effectiveness table, E(NTU,CR)","Effectiveness table, E(NTU,CR)","…","",[],"Common","公共参数"],\r
["R_wall","Wall thermal resistance","壁面热阻","0","K/W",[],"Common","公共参数"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Common","公共参数"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Common","公共参数"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Common","公共参数"],\r
["min_flow_area_1","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["Dh_press_1","Hydraulic diameter for pressure loss","Hydraulic diameter for pressure loss","0.1","m",[],"Thermal Liquid 1","热液体 1"],\r
["liquid_volume_1","Thermal Liquid 1 volume","Thermal Liquid 1 volume","0.01","m^3",[],"Thermal Liquid 1","热液体 1"],\r
["Re_lam_1","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Thermal Liquid 1","热液体 1"],\r
["Re_tur_1","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Thermal Liquid 1","热液体 1"],\r
["pressure_loss_spec_1","Pressure loss model","压降模型","LossCoeff","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"],["TabulatedDarcy","Tabulated data - Darcy friction factor vs. Reynolds number","Tabulated data - Darcy friction factor vs. Reynolds number"],["TabulatedEuler","Tabulated data - Euler number vs. Reynolds number","Tabulated data - Euler number vs. Reynolds number"]],"Thermal Liquid 1","热液体 1"],\r
["pressure_loss_coeff_1","Pressure loss coefficient","压降系数","0.1","",[],"Thermal Liquid 1","热液体 1"],\r
["length_press_1","Length of flow path from inlet to outlet","Length of flow path from inlet to outlet","1","m",[],"Thermal Liquid 1","热液体 1"],\r
["length_add_1","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Thermal Liquid 1","热液体 1"],\r
["roughness_1","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Thermal Liquid 1","热液体 1"],\r
["Re_friction_TLU_1","Reynolds number vector for Darcy friction factor","Reynolds number vector for Darcy friction factor","[400, 1000, 1500, 3000, 4000, 6000, 10000, 20000, 40000, 60000, 100000, 100000000]","",[],"Thermal Liquid 1","热液体 1"],\r
["friction_factor_TLU_1","Darcy friction factor vector","Darcy friction factor vector","[.264, .112, .071, .0417, .0387, .0268, .025, .0232, .0226, .022, .0214, .0214]","",[],"Thermal Liquid 1","热液体 1"],\r
["shape_factor_1","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Thermal Liquid 1","热液体 1"],\r
["Re_Euler_TLU_1","Reynolds number vector for Euler number","Reynolds number vector for Euler number","[50, 500, 1000, 2000]","",[],"Thermal Liquid 1","热液体 1"],\r
["Euler_TLU_1","Euler number vector","Euler number vector","[4.4505, .6864, .4791, .3755]","",[],"Thermal Liquid 1","热液体 1"],\r
["heat_transfer_spec_1","Heat transfer coefficient model","换热系数模型","Constant","",[["Constant","Constant heat transfer coefficient","Constant heat transfer coefficient"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"],["TabulatedColburn","Tabulated data - Colburn factor vs. Reynolds number","Tabulated data - Colburn factor vs. Reynolds number"],["TabulatedNusselt","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number"]],"Thermal Liquid 1","热液体 1"],\r
["heat_transfer_area_1","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["heat_coeff_1","Liquid-wall heat transfer coefficient","Liquid-wall heat transfer coefficient","100","W/(K*m^2)",[],"Thermal Liquid 1","热液体 1"],\r
["length_heat_1","Length of flow path for heat transfer","Length of flow path for heat transfer","1","m",[],"Thermal Liquid 1","热液体 1"],\r
["Nu_lam_1","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Thermal Liquid 1","热液体 1"],\r
["Re_Colburn_TLU_1","Reynolds number vector for Colburn factor","Reynolds number vector for Colburn factor","[100, 150, 1000]","",[],"Thermal Liquid 1","热液体 1"],\r
["Colburn_factor_TLU_1","Colburn factor vector","Colburn factor vector","[.019, .013, .002]","",[],"Thermal Liquid 1","热液体 1"],\r
["Re_Nu_TLU_1","Reynolds number vector for Nusselt number","Reynolds number vector for Nusselt number","[100, 150, 1000]","",[],"Thermal Liquid 1","热液体 1"],\r
["Pr_Nu_TLU_1","Prandtl number vector for Nusselt number","Prandtl number vector for Nusselt number","[1, 10]","",[],"Thermal Liquid 1","热液体 1"],\r
["Nu_TLU_1","Nusselt number table, Nu(Re,Pr)","Nusselt number table, Nu(Re,Pr)","[3.72, 4.21; 3.75, 4.44; 4.21, 7.15]","",[],"Thermal Liquid 1","热液体 1"],\r
["fouling_factor_1","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Thermal Liquid 1","热液体 1"],\r
["min_heat_coeff_1","Minimum liquid-wall heat transfer coefficient","Minimum liquid-wall heat transfer coefficient","1","W/(K*m^2)",[],"Thermal Liquid 1","热液体 1"],\r
["min_flow_area_2","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Thermal Liquid 2","热液体 2"],\r
["Dh_press_2","Hydraulic diameter for pressure loss","Hydraulic diameter for pressure loss","0.1","m",[],"Thermal Liquid 2","热液体 2"],\r
["liquid_volume_2","Thermal Liquid 2 volume","Thermal Liquid 2 volume","0.01","m^3",[],"Thermal Liquid 2","热液体 2"],\r
["Re_lam_2","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Thermal Liquid 2","热液体 2"],\r
["Re_tur_2","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Thermal Liquid 2","热液体 2"],\r
["pressure_loss_spec_2","Pressure loss model","压降模型","LossCoeff","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"],["TabulatedDarcy","Tabulated data - Darcy friction factor vs. Reynolds number","Tabulated data - Darcy friction factor vs. Reynolds number"],["TabulatedEuler","Tabulated data - Euler number vs. Reynolds number","Tabulated data - Euler number vs. Reynolds number"]],"Thermal Liquid 2","热液体 2"],\r
["pressure_loss_coeff_2","Pressure loss coefficient","压降系数","0.1","",[],"Thermal Liquid 2","热液体 2"],\r
["length_press_2","Length of flow path from inlet to outlet","Length of flow path from inlet to outlet","1","m",[],"Thermal Liquid 2","热液体 2"],\r
["length_add_2","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Thermal Liquid 2","热液体 2"],\r
["roughness_2","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Thermal Liquid 2","热液体 2"],\r
["Re_friction_TLU_2","Reynolds number vector for Darcy friction factor","Reynolds number vector for Darcy friction factor","[400, 1000, 1500, 3000, 4000, 6000, 10000, 20000, 40000, 60000, 100000, 100000000]","",[],"Thermal Liquid 2","热液体 2"],\r
["friction_factor_TLU_2","Darcy friction factor vector","Darcy friction factor vector","[.264, .112, .071, .0417, .0387, .0268, .025, .0232, .0226, .022, .0214, .0214]","",[],"Thermal Liquid 2","热液体 2"],\r
["shape_factor_2","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Thermal Liquid 2","热液体 2"],\r
["Re_Euler_TLU_2","Reynolds number vector for Euler number","Reynolds number vector for Euler number","[50, 500, 1000, 2000]","",[],"Thermal Liquid 2","热液体 2"],\r
["Euler_TLU_2","Euler number vector","Euler number vector","[4.4505, .6864, .4791, .3755]","",[],"Thermal Liquid 2","热液体 2"],\r
["heat_transfer_spec_2","Heat transfer coefficient model","换热系数模型","Constant","",[["Constant","Constant heat transfer coefficient","Constant heat transfer coefficient"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"],["TabulatedColburn","Tabulated data - Colburn factor vs. Reynolds number","Tabulated data - Colburn factor vs. Reynolds number"],["TabulatedNusselt","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number"]],"Thermal Liquid 2","热液体 2"],\r
["heat_transfer_area_2","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Thermal Liquid 2","热液体 2"],\r
["heat_coeff_2","Liquid-wall heat transfer coefficient","Liquid-wall heat transfer coefficient","100","W/(K*m^2)",[],"Thermal Liquid 2","热液体 2"],\r
["length_heat_2","Length of flow path for heat transfer","Length of flow path for heat transfer","1","m",[],"Thermal Liquid 2","热液体 2"],\r
["Nu_lam_2","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Thermal Liquid 2","热液体 2"],\r
["Re_Colburn_TLU_2","Reynolds number vector for Colburn factor","Reynolds number vector for Colburn factor","[100, 150, 1000]","",[],"Thermal Liquid 2","热液体 2"],\r
["Colburn_factor_TLU_2","Colburn factor vector","Colburn factor vector","[.019, .013, .002]","",[],"Thermal Liquid 2","热液体 2"],\r
["Re_Nu_TLU_2","Reynolds number vector for Nusselt number","Reynolds number vector for Nusselt number","[100, 150, 1000]","",[],"Thermal Liquid 2","热液体 2"],\r
["Pr_Nu_TLU_2","Prandtl number vector for Nusselt number","Prandtl number vector for Nusselt number","[1, 10]","",[],"Thermal Liquid 2","热液体 2"],\r
["Nu_TLU_2","Nusselt number table, Nu(Re,Pr)","Nusselt number table, Nu(Re,Pr)","[3.72, 4.21; 3.75, 4.44; 4.21, 7.15]","",[],"Thermal Liquid 2","热液体 2"],\r
["fouling_factor_2","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Thermal Liquid 2","热液体 2"],\r
["min_heat_coeff_2","Minimum liquid-wall heat transfer coefficient","Minimum liquid-wall heat transfer coefficient","1","W/(K*m^2)",[],"Thermal Liquid 2","热液体 2"],\r
["dynamic_compressibility_1","Enable Thermal Liquid 1 dynamic compressibility","Enable Thermal Liquid 1 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_1","Thermal Liquid 1 initial temperature","Thermal Liquid 1 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_1","Thermal Liquid 1 initial pressure","Thermal Liquid 1 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_1","Thermal Liquid 1 nominal temperature","Thermal Liquid 1 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_1","Thermal Liquid 1 nominal pressure","Thermal Liquid 1 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["dynamic_compressibility_2","Enable Thermal Liquid 2 dynamic compressibility","Enable Thermal Liquid 2 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_2","Thermal Liquid 2 initial temperature","Thermal Liquid 2 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_2","Thermal Liquid 2 initial pressure","Thermal Liquid 2 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_2","Thermal Liquid 2 nominal temperature","Thermal Liquid 2 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_2","Thermal Liquid 2 nominal pressure","Thermal Liquid 2 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"换热器 (TL-TL)"},\r
{"name":"Heat Exchanger (TL)","id":"fluids.heat_exchangers.thermal_liquid.heat_exchanger_TL","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["H2","thermal"],["C2","input"],["HC2","input"]],"params":[\r
["hex_type","Flow arrangement","流动布置","ParallelCounter","",[["ParallelCounter","Parallel or counter flow","Parallel or counter flow"],["ShellTube","Shell and tube","Shell and tube"],["Cross","Cross flow","Cross flow"],["Generic","Generic - effectiveness table","Generic - effectiveness table"]],"Common","公共参数"],\r
["cross_type","Cross flow type","Cross flow type","MixedMixed","",[["MixedMixed","Both fluids mixed","两侧均混合"],["UnmixedUnmixed","Both fluids unmixed","两侧均不混合"],["MixedUnmixed","Thermal Liquid mixed & Controlled Fluid unmixed","Thermal Liquid mixed & Controlled Fluid unmixed"],["UnmixedMixed","Thermal Liquid unmixed & Controlled Fluid mixed","Thermal Liquid unmixed & Controlled Fluid mixed"]],"Common","公共参数"],\r
["shell_num","Number of shell passes","Number of shell passes","1","",[],"Common","公共参数"],\r
["NTU_TLU","Number of heat transfer units vector, NTU","Number of heat transfer units vector, NTU","[.5, 1, 2, 3, 4, 5]","",[],"Common","公共参数"],\r
["CR_TLU","Thermal capacity ratio vector, CR","Thermal capacity ratio vector, CR","[0, .25, .5, .75, 1]","",[],"Common","公共参数"],\r
["eff_TLU","Effectiveness table, E(NTU,CR)","Effectiveness table, E(NTU,CR)","…","",[],"Common","公共参数"],\r
["R_wall","Wall thermal resistance","壁面热阻","0","K/W",[],"Common","公共参数"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Common","公共参数"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Common","公共参数"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Common","公共参数"],\r
["min_flow_area_1","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Thermal Liquid","热液体"],\r
["Dh_press_1","Hydraulic diameter for pressure loss","Hydraulic diameter for pressure loss","0.1","m",[],"Thermal Liquid","热液体"],\r
["liquid_volume_1","Thermal Liquid volume","Thermal Liquid volume","0.01","m^3",[],"Thermal Liquid","热液体"],\r
["Re_lam_1","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Thermal Liquid","热液体"],\r
["Re_tur_1","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Thermal Liquid","热液体"],\r
["pressure_loss_spec_1","Pressure loss model","压降模型","LossCoeff","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"],["TabulatedDarcy","Tabulated data - Darcy friction factor vs. Reynolds number","Tabulated data - Darcy friction factor vs. Reynolds number"],["TabulatedEuler","Tabulated data - Euler number vs. Reynolds number","Tabulated data - Euler number vs. Reynolds number"]],"Thermal Liquid","热液体"],\r
["pressure_loss_coeff_1","Pressure loss coefficient","压降系数","0.1","",[],"Thermal Liquid","热液体"],\r
["length_press_1","Length of flow path from inlet to outlet","Length of flow path from inlet to outlet","1","m",[],"Thermal Liquid","热液体"],\r
["length_add_1","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Thermal Liquid","热液体"],\r
["roughness_1","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Thermal Liquid","热液体"],\r
["Re_friction_TLU_1","Reynolds number vector for Darcy friction factor","Reynolds number vector for Darcy friction factor","[400, 1000, 1500, 3000, 4000, 6000, 10000, 20000, 40000, 60000, 100000, 100000000]","",[],"Thermal Liquid","热液体"],\r
["friction_factor_TLU_1","Darcy friction factor vector","Darcy friction factor vector","[.264, .112, .071, .0417, .0387, .0268, .025, .0232, .0226, .022, .0214, .0214]","",[],"Thermal Liquid","热液体"],\r
["shape_factor_1","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Thermal Liquid","热液体"],\r
["Re_Euler_TLU_1","Reynolds number vector for Euler number","Reynolds number vector for Euler number","[50, 500, 1000, 2000]","",[],"Thermal Liquid","热液体"],\r
["Euler_TLU_1","Euler number vector","Euler number vector","[4.4505, .6864, .4791, .3755]","",[],"Thermal Liquid","热液体"],\r
["heat_transfer_spec_1","Heat transfer coefficient model","换热系数模型","Constant","",[["Constant","Constant heat transfer coefficient","Constant heat transfer coefficient"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"],["TabulatedColburn","Tabulated data - Colburn factor vs. Reynolds number","Tabulated data - Colburn factor vs. Reynolds number"],["TabulatedNusselt","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number"]],"Thermal Liquid","热液体"],\r
["heat_transfer_area_1","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Thermal Liquid","热液体"],\r
["heat_coeff_1","Liquid-wall heat transfer coefficient","Liquid-wall heat transfer coefficient","100","W/(K*m^2)",[],"Thermal Liquid","热液体"],\r
["length_heat_1","Length of flow path for heat transfer","Length of flow path for heat transfer","1","m",[],"Thermal Liquid","热液体"],\r
["Nu_lam_1","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Thermal Liquid","热液体"],\r
["Re_Colburn_TLU_1","Reynolds number vector for Colburn factor","Reynolds number vector for Colburn factor","[100, 150, 1000]","",[],"Thermal Liquid","热液体"],\r
["Colburn_factor_TLU_1","Colburn factor vector","Colburn factor vector","[.019, .013, .002]","",[],"Thermal Liquid","热液体"],\r
["Re_Nu_TLU_1","Reynolds number vector for Nusselt number","Reynolds number vector for Nusselt number","[100, 150, 1000]","",[],"Thermal Liquid","热液体"],\r
["Pr_Nu_TLU_1","Prandtl number vector for Nusselt number","Prandtl number vector for Nusselt number","[1, 10]","",[],"Thermal Liquid","热液体"],\r
["Nu_TLU_1","Nusselt number table, Nu(Re,Pr)","Nusselt number table, Nu(Re,Pr)","[3.72, 4.21; 3.75, 4.44; 4.21, 7.15]","",[],"Thermal Liquid","热液体"],\r
["fouling_factor_1","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Thermal Liquid","热液体"],\r
["min_heat_coeff_1","Minimum liquid-wall heat transfer coefficient","Minimum liquid-wall heat transfer coefficient","1","W/(K*m^2)",[],"Thermal Liquid","热液体"],\r
["heat_transfer_area_2","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Controlled Fluid","受控流体"],\r
["fouling_factor_2","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Controlled Fluid","受控流体"],\r
["min_heat_coeff_2","Minimum fluid-wall heat transfer coefficient","Minimum fluid-wall heat transfer coefficient","1","W/(K*m^2)",[],"Controlled Fluid","受控流体"],\r
["dynamic_compressibility_1","Enable Thermal Liquid dynamic compressibility","Enable Thermal Liquid dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_1","Thermal Liquid initial temperature","Thermal Liquid initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_1","Thermal Liquid initial pressure","Thermal Liquid initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_1","Thermal Liquid nominal temperature","Thermal Liquid nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_1","Thermal Liquid nominal pressure","Thermal Liquid nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"换热器 (TL)"},\r
{"name":"Plate Heat Exchanger (TL-TL)","id":"fluids.heat_exchangers.thermal_liquid.plate_heat_exchanger_TL_TL","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["Q2","output"],["A2","thermal_liquid"],["B2","thermal_liquid"]],"params":[\r
["flow_arrangement","Flow arrangement","流动布置","Counter","",[["Parallel","Parallel flow","Parallel flow"],["Counter","Counter flow","Counter flow"]],"Configuration","配置"],\r
["plate_num","Number of plates","Number of plates","25","",[],"Configuration","配置"],\r
["plate_length","Plate length","Plate length","1","m",[],"Configuration","配置"],\r
["plate_width","Plate width","Plate width","0.5","m",[],"Configuration","配置"],\r
["plate_spacing","Spacing between plates","Spacing between plates","5e-3","m",[],"Configuration","配置"],\r
["plate_corrugation_spec","Corrugation pattern specification","Corrugation pattern specification","EnlargementFactor","",[["EnlargementFactor","Surface area enlargement factor","Surface area enlargement factor"],["ChevronGeometry","Chevron geometry","Chevron geometry"]],"Configuration","配置"],\r
["plate_enlargement_factor","Surface area enlargement factor","Surface area enlargement factor","1.17","",[],"Configuration","配置"],\r
["plate_chevron_angle","Corrugation chevron angle","Corrugation chevron angle","60","deg",[],"Configuration","配置"],\r
["plate_depth_pitch_ratio","Corrugation depth to pitch ratio","Corrugation depth to pitch ratio","0.28","",[],"Configuration","配置"],\r
["plate_thermal_resistance","Enable plate thermal resistance","Enable plate thermal resistance","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["plate_thermal_mass","Enable plate thermal mass","Enable plate thermal mass","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["plate_thickness","Plate thickness","Plate thickness","5e-4","m",[],"Configuration","配置"],\r
["plate_thermal_conductivity","Plate thermal conductivity","Plate thermal conductivity","15","W/(K*m)",[],"Configuration","配置"],\r
["plate_density","Plate density","Plate density","7800","kg/m^3",[],"Configuration","配置"],\r
["plate_specific_heat","Plate specific heat","Plate specific heat","490","J/(K*kg)",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["plate_pressure_loss_spec_TL1","Pressure loss model","压降模型","Martin","",[["FrictionFactor","Friction Factor","Friction Factor"],["Martin","Correlation for flow between corrugated plates","Correlation for flow between corrugated plates"]],"Thermal Liquid 1","热液体 1"],\r
["plate_friction_factor_TL1","Darcy friction factor for flow between corrugated plates","Darcy friction factor for flow between corrugated plates","1.7","",[],"Thermal Liquid 1","热液体 1"],\r
["plate_manifold_loss_coeff_TL1","Loss coefficient for inlet and outlet manifolds and ports","Loss coefficient for inlet and outlet manifolds and ports","1.5","",[],"Thermal Liquid 1","热液体 1"],\r
["plate_heat_coeff_spec_TL1","Heat transfer coefficient model","换热系数模型","Martin","",[["Colburn","Colburn equation","科尔本方程"],["Martin","Correlation for flow between corrugated plates","Correlation for flow between corrugated plates"]],"Thermal Liquid 1","热液体 1"],\r
["plate_colburn_coeff_TL1","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.141, .748, .333]","",[],"Thermal Liquid 1","热液体 1"],\r
["plate_martin_coeff_TL1","Coefficients for Martin correlation","Coefficients for Martin correlation","[.122, .374, .333]","",[],"Thermal Liquid 1","热液体 1"],\r
["fouling_factor_TL1","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Thermal Liquid 1","热液体 1"],\r
["p_init_TL1","Initial thermal liquid 1 pressure","Initial thermal liquid 1 pressure","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_init_TL1","Initial thermal liquid 1 temperature","Initial thermal liquid 1 temperature","293.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["plate_pressure_loss_spec_TL2","Pressure loss model","压降模型","Martin","",[["FrictionFactor","Friction Factor","Friction Factor"],["Martin","Correlation for flow between corrugated plates","Correlation for flow between corrugated plates"]],"Thermal Liquid 2","热液体 2"],\r
["plate_friction_factor_TL2","Darcy friction factor for flow between corrugated plates","Darcy friction factor for flow between corrugated plates","1.7","",[],"Thermal Liquid 2","热液体 2"],\r
["plate_manifold_loss_coeff_TL2","Loss coefficient for inlet and outlet manifolds and ports","Loss coefficient for inlet and outlet manifolds and ports","1.5","",[],"Thermal Liquid 2","热液体 2"],\r
["plate_heat_coeff_spec_TL2","Heat transfer coefficient model","换热系数模型","Martin","",[["Colburn","Colburn equation","科尔本方程"],["Martin","Correlation for flow between corrugated plates","Correlation for flow between corrugated plates"]],"Thermal Liquid 2","热液体 2"],\r
["plate_colburn_coeff_TL2","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.141, .748, .333]","",[],"Thermal Liquid 2","热液体 2"],\r
["plate_martin_coeff_TL2","Coefficients for Martin correlation","Coefficients for Martin correlation","[.122, .374, .333]","",[],"Thermal Liquid 2","热液体 2"],\r
["fouling_factor_TL2","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Thermal Liquid 2","热液体 2"],\r
["p_init_TL2","Initial thermal liquid 2 pressure","Initial thermal liquid 2 pressure","0.101325","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["T_init_TL2","Initial thermal liquid 2 temperature","Initial thermal liquid 2 temperature","293.15","K",[],"Thermal Liquid 2","热液体 2"]\r
],"states":[],"zh":"板式换热器 (TL-TL)"},\r
{"name":"Specific Dissipation Heat Exchanger (TL-TL)","id":"fluids.heat_exchangers.thermal_liquid.specific_dissipation_heat_exchanger_TL_TL","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["Q2","output"],["A2","thermal_liquid"],["B2","thermal_liquid"]],"params":[\r
["mdot1_TLU","Thermal Liquid 1 mass flow rate vector, mdot1","Thermal Liquid 1 mass flow rate vector, mdot1","[.3, .5, .6, .7, 1, 1.4, 1.9, 2.3]","kg/s",[],"Heat Transfer","传热"],\r
["mdot2_TLU","Thermal Liquid 2 mass flow rate vector, mdot2","Thermal Liquid 2 mass flow rate vector, mdot2","[.3, .5, 1, 1.3, 1.7, 2, 2.6, 3.3]","kg/s",[],"Heat Transfer","传热"],\r
["SD_TLU","Specific dissipation table, SD(mdot1, mdot2)","Specific dissipation table, SD(mdot1, mdot2)","…","kW/K",[],"Heat Transfer","传热"],\r
["Q_check","Check if violating maximum specific dissipation","Check if violating maximum specific dissipation","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Heat Transfer","传热"],\r
["mdot_dp_TLU_1","Mass flow rate vector","Mass flow rate vector","[.3, .5, 1, 1.5, 2, 2.5]","kg/s",[],"Thermal Liquid 1","热液体 1"],\r
["p_diff_TLU_1","Pressure drop vector","Pressure drop vector","[3, 5, 10, 25, 35, 50] * 1e-3","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_ref_in_1","Reference inflow temperature","Reference inflow temperature","293.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["p_ref_in_1","Reference inflow pressure","Reference inflow pressure","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["mdot_threshold_1","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-3","kg/s",[],"Thermal Liquid 1","热液体 1"],\r
["liquid_volume_1","Thermal Liquid 1 volume","Thermal Liquid 1 volume","0.01","m^3",[],"Thermal Liquid 1","热液体 1"],\r
["area_1","Cross-sectional area at ports A1 and B1","Cross-sectional area at ports A1 and B1","0.01","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["mdot_dp_TLU_2","Mass flow rate vector","Mass flow rate vector","[.3, .5, 1, 1.5, 2, 2.5]","kg/s",[],"Thermal Liquid 2","热液体 2"],\r
["p_diff_TLU_2","Pressure drop vector","Pressure drop vector","[3, 5, 10, 25, 35, 50] * 1e-3","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["T_ref_in_2","Reference inflow temperature","Reference inflow temperature","293.15","K",[],"Thermal Liquid 2","热液体 2"],\r
["p_ref_in_2","Reference inflow pressure","Reference inflow pressure","0.101325","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["mdot_threshold_2","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-3","kg/s",[],"Thermal Liquid 2","热液体 2"],\r
["liquid_volume_2","Thermal Liquid 2 volume","Thermal Liquid 2 volume","0.01","m^3",[],"Thermal Liquid 2","热液体 2"],\r
["area_2","Cross-sectional area at ports A2 and B2","Cross-sectional area at ports A2 and B2","0.01","m^2",[],"Thermal Liquid 2","热液体 2"],\r
["dynamic_compressibility_1","Enable Thermal Liquid 1 dynamic compressibility","Enable Thermal Liquid 1 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_1","Thermal Liquid 1 initial temperature","Thermal Liquid 1 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_1","Thermal Liquid 1 initial pressure","Thermal Liquid 1 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_1","Thermal Liquid 1 nominal temperature","Thermal Liquid 1 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_1","Thermal Liquid 1 nominal pressure","Thermal Liquid 1 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["dynamic_compressibility_2","Enable Thermal Liquid 2 dynamic compressibility","Enable Thermal Liquid 2 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_2","Thermal Liquid 2 initial temperature","Thermal Liquid 2 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_2","Thermal Liquid 2 initial pressure","Thermal Liquid 2 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_2","Thermal Liquid 2 nominal temperature","Thermal Liquid 2 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_2","Thermal Liquid 2 nominal pressure","Thermal Liquid 2 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"比散热量换热器 (TL-TL)"},\r
{"name":"Specific Dissipation Heat Exchanger (TL)","id":"fluids.heat_exchangers.thermal_liquid.specific_dissipation_heat_exchanger_TL","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["H2","thermal"],["CP2","input"],["M2","input"]],"params":[\r
["mdot1_TLU","Thermal Liquid mass flow rate vector, mdot1","Thermal Liquid mass flow rate vector, mdot1","[.3, .5, .6, .7, 1, 1.4, 1.9, 2.3]","kg/s",[],"Heat Transfer","传热"],\r
["mdot2_TLU","Controlled Fluid mass flow rate vector, mdot2","Controlled Fluid mass flow rate vector, mdot2","[.3, .5, 1, 1.3, 1.7, 2, 2.6, 3.3]","kg/s",[],"Heat Transfer","传热"],\r
["SD_TLU","Specific dissipation table, SD(mdot1, mdot2)","Specific dissipation table, SD(mdot1, mdot2)","…","kW/K",[],"Heat Transfer","传热"],\r
["Q_check","Check if violating maximum specific dissipation","Check if violating maximum specific dissipation","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Heat Transfer","传热"],\r
["mdot_dp_TLU_1","Mass flow rate vector","Mass flow rate vector","[.3, .5, 1, 1.5, 2, 2.5]","kg/s",[],"Pressure Loss","压力损失"],\r
["p_diff_TLU_1","Pressure drop vector","Pressure drop vector","[3, 5, 10, 25, 35, 50] * 1e-3","MPa",[],"Pressure Loss","压力损失"],\r
["T_ref_in_1","Reference inflow temperature","Reference inflow temperature","293.15","K",[],"Pressure Loss","压力损失"],\r
["p_ref_in_1","Reference inflow pressure","Reference inflow pressure","0.101325","MPa",[],"Pressure Loss","压力损失"],\r
["mdot_threshold_1","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-3","kg/s",[],"Pressure Loss","压力损失"],\r
["liquid_volume_1","Thermal Liquid volume","Thermal Liquid volume","0.01","m^3",[],"Pressure Loss","压力损失"],\r
["area_1","Cross-sectional area at ports A1 and B1","Cross-sectional area at ports A1 and B1","0.01","m^2",[],"Pressure Loss","压力损失"],\r
["dynamic_compressibility_1","Enable Thermal Liquid dynamic compressibility","Enable Thermal Liquid dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_1","Thermal Liquid initial temperature","Thermal Liquid initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_1","Thermal Liquid initial pressure","Thermal Liquid initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_1","Thermal Liquid nominal temperature","Thermal Liquid nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_1","Thermal Liquid nominal pressure","Thermal Liquid nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"比散热量换热器 (TL)"},\r
{"name":"System-Level Heat Exchanger (TL-TL)","id":"fluids.heat_exchangers.thermal_liquid.system_level_heat_exchanger_TL_TL","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["Q2","output"],["A2","thermal_liquid"],["B2","thermal_liquid"]],"params":[\r
["flow_arrangement","Flow arrangement at nominal operating conditions","Flow arrangement at nominal operating conditions","Counter","",[["Parallel","Parallel flow - Both fluids flow from A to B","Parallel flow - Both fluids flow from A to B"],["Counter","Counter flow - Thermal Liquid 1 flows from A to B, Thermal Liquid 2 flows from B to A","Counter flow - Thermal Liquid 1 flows from A to B, Thermal Liquid 2 flows from B to A"],["Cross","Cross flow - Both fluids flow from A to B","Cross flow - Both fluids flow from A to B"]],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["nominal_init_wall","Initialize wall temperature to nominal operating conditions","Initialize wall temperature to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["T_wall_init","Initial wall temperature","Initial wall temperature","293.15","K",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["operating_condition_TL1","Nominal operating condition","Nominal operating condition","Cooling","",[["Cooling","Heat transfer from Thermal Liquid 1 to Thermal Liquid 2","Heat transfer from Thermal Liquid 1 to Thermal Liquid 2"],["Heating","Heat transfer from Thermal Liquid 2 to Thermal Liquid 1","Heat transfer from Thermal Liquid 2 to Thermal Liquid 1"]],"Thermal Liquid 1","热液体 1"],\r
["mdot_nominal_TL1","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Thermal Liquid 1","热液体 1"],\r
["delta_p_nominal_TL1","Nominal pressure drop","Nominal pressure drop","0.01","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["p_in_nominal_TL1","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_in_nominal_TL1","Nominal inlet temperature","Nominal inlet temperature","333.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["capacity_spec_TL1","Heat transfer capacity specification","Heat transfer capacity specification","HeatTransfer","",[["HeatTransfer","Rate of heat transfer","Rate of heat transfer"],["OutletCondition","Outlet condition","Outlet condition"]],"Thermal Liquid 1","热液体 1"],\r
["Q_nominal","Nominal rate of heat transfer","Nominal rate of heat transfer","1","kW",[],"Thermal Liquid 1","热液体 1"],\r
["T_out_nominal_TL1","Nominal outlet temperature","Nominal outlet temperature","323.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["volume_TL1","Thermal liquid 1 volume","Thermal liquid 1 volume","0.001","m^3",[],"Thermal Liquid 1","热液体 1"],\r
["nominal_init_TL1","Initialize thermal liquid 1 to nominal operating conditions","Initialize thermal liquid 1 to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Thermal Liquid 1","热液体 1"],\r
["p_init_TL1","Initial thermal liquid 1 pressure","Initial thermal liquid 1 pressure","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_init_TL1","Initial thermal liquid 1 temperature","Initial thermal liquid 1 temperature","293.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["mdot_nominal_TL2","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Thermal Liquid 2","热液体 2"],\r
["delta_p_nominal_TL2","Nominal pressure drop","Nominal pressure drop","0.01","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["p_in_nominal_TL2","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["T_in_nominal_TL2","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Thermal Liquid 2","热液体 2"],\r
["volume_TL2","Thermal liquid 2 volume","Thermal liquid 2 volume","0.001","m^3",[],"Thermal Liquid 2","热液体 2"],\r
["nominal_init_TL2","Initialize thermal liquid 2 to nominal operating conditions","Initialize thermal liquid 2 to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Thermal Liquid 2","热液体 2"],\r
["p_init_TL2","Initial thermal liquid 2 pressure","Initial thermal liquid 2 pressure","0.101325","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["T_init_TL2","Initial thermal liquid 2 temperature","Initial thermal liquid 2 temperature","293.15","K",[],"Thermal Liquid 2","热液体 2"],\r
["a_TL1","a in Nu = a*Re^b*Pr^c for thermal liquid 1","a in Nu = a*Re^b*Pr^c for thermal liquid 1","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_TL1","b in Nu = a*Re^b*Pr^c for thermal liquid 1","b in Nu = a*Re^b*Pr^c for thermal liquid 1","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_TL1","c in Nu = a*Re^b*Pr^c for thermal liquid 1","c in Nu = a*Re^b*Pr^c for thermal liquid 1","0.33","",[],"Correlation Coefficients","关联式系数"],\r
["a_TL2","a in Nu = a*Re^b*Pr^c for thermal liquid 2","a in Nu = a*Re^b*Pr^c for thermal liquid 2","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_TL2","b in Nu = a*Re^b*Pr^c for thermal liquid 2","b in Nu = a*Re^b*Pr^c for thermal liquid 2","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_TL2","c in Nu = a*Re^b*Pr^c for thermal liquid 2","c in Nu = a*Re^b*Pr^c for thermal liquid 2","0.33","",[],"Correlation Coefficients","关联式系数"]\r
],"states":[],"zh":"系统级换热器 (TL-TL)"},\r
{"name":"Cooling Tower (TL-MA)","id":"fluids.heat_exchangers.thermal_liquid_moist_air.cooling_tower_TL_MA","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid - Moist Air","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q","output"],["E","output"],["V","input"],["P","input"],["T","input"],["Tw","input"]],"params":[\r
["flow_arrangement","Flow arrangement","流动布置","Counter","",[["Counter","Counter flow","Counter flow"],["Cross","Cross flow","Cross flow"]],"Thermal Liquid 1","热液体 1"],\r
["capacity_spec_nominal_TL","Nominal capacity specification","Nominal capacity specification","VolumetricFlow","",[["MassFlow","Water mass flow rate","Water mass flow rate"],["VolumetricFlow","Water volumetric flow rate","Water volumetric flow rate"],["CoolingTower","Rate of cooling in cooling tower","Rate of cooling in cooling tower"],["CoolingEvaporator","Rate of cooling in evaporator","Rate of cooling in evaporator"]],"Thermal Liquid 1","热液体 1"],\r
["mdot_nominal_TL","Nominal water mass flow rate","Nominal water mass flow rate","42.7","kg/s",[],"Thermal Liquid 1","热液体 1"],\r
["q_nominal_TL","Nominal water volumetric flow rate","Nominal water volumetric flow rate","154","m^3/hr",[],"Thermal Liquid 1","热液体 1"],\r
["Q_tower_nominal","Nominal cooling tower heat transfer","Nominal cooling tower heat transfer","1000","kW",[],"Thermal Liquid 1","热液体 1"],\r
["Q_evap_nominal","Nominal evaporator heat transfer","Nominal evaporator heat transfer","800","kW",[],"Thermal Liquid 1","热液体 1"],\r
["T_in_nominal_TL","Nominal hot-water inlet temperature","Nominal hot-water inlet temperature","35","degC",[],"Thermal Liquid 1","热液体 1"],\r
["T_out_nominal_TL","Nominal cold-water outlet temperature","Nominal cold-water outlet temperature","29.44","degC",[],"Thermal Liquid 1","热液体 1"],\r
["basin_model_TL","Model cold-water basin","Model cold-water basin","true","",[["true","true","true"],["false","false","false"]],"Thermal Liquid 1","热液体 1"],\r
["basin_area_TL","Basin cross-sectional area","Basin cross-sectional area","8","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["drift_rate_TL","Drift rate as fraction of water flow","Drift rate as fraction of water flow","0","",[],"Thermal Liquid 1","热液体 1"],\r
["auto_replenish_TL","Automatically replenish lost water","Automatically replenish lost water","true","",[["true","true","true"],["false","false","false"]],"Thermal Liquid 1","热液体 1"],\r
["T_makeup_TL","Temperature of make-up water","Temperature of make-up water","15","degC",[],"Thermal Liquid 1","热液体 1"],\r
["nominal_init_TL","Initialize thermal liquid to nominal operating conditions","Initialize thermal liquid to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Thermal Liquid 1","热液体 1"],\r
["T_init_TL","Initial basin liquid temperature","Initial basin liquid temperature","29.44","degC",[],"Thermal Liquid 1","热液体 1"],\r
["level_init_TL","Initial basin liquid level","Initial basin liquid level","0.2","m",[],"Thermal Liquid 1","热液体 1"],\r
["g_TL","Gravitational acceleration","Gravitational acceleration","9.81","m/s^2",[],"Thermal Liquid 1","热液体 1"],\r
["operating_conditions_MA","Moist air operating conditions","Moist air operating conditions","InputSignals","",[["InputSignals","Provided by input signals","Provided by input signals"],["MoistAirPorts","Moist air domain ports","Moist air domain ports"]],"Moist Air 2","湿空气 2"],\r
["flow_rate_spec_MA","Flow rate input signal specification","Flow rate input signal specification","VolumetricFlow","",[["MassFlow","Mass flow rate","Mass flow rate"],["VolumetricFlow","Volumetric flow rate","Volumetric flow rate"],["FanPower","Fan power","Fan power"]],"Moist Air 2","湿空气 2"],\r
["output_power_MA","Output fan power","Output fan power","false","",[["true","true","true"],["false","false","false"]],"Moist Air 2","湿空气 2"],\r
["power_nominal_MA","Nominal fan power","Nominal fan power","7.5","kW",[],"Moist Air 2","湿空气 2"],\r
["humidity_spec_MA","Humidity input signal specification","Humidity input signal specification","WetBulbTemperature","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["input_error_spec_MA","Input signals outside valid range","Input signals outside valid range","warn","",[["limit","Limit to valid values","限定为有效值"],["warn","Warn and limit to valid values","警告并限定为有效值"],["error","Error","错误"]],"Moist Air 2","湿空气 2"],\r
["full_nominal_condition_MA","Specify full moist air nominal condition","Specify full moist air nominal condition","false","",[["true","true","true"],["false","false","false"]],"Moist Air 2","湿空气 2"],\r
["flow_rate_spec_nominal_MA","Nominal flow rate specification","Nominal flow rate specification","volumetric","",[["mass","Mass flow rate","质量流量"],["volumetric","Volumetric flow rate","体积流量"]],"Moist Air 2","湿空气 2"],\r
["mdot_nominal_MA","Nominal moist air mass flow rate","Nominal moist air mass flow rate","36","kg/s",[],"Moist Air 2","湿空气 2"],\r
["q_nominal_MA","Nominal moist air volumetric flow rate","Nominal moist air volumetric flow rate","30","m^3/s",[],"Moist Air 2","湿空气 2"],\r
["delta_p_nominal_MA","Nominal moist air pressure loss","Nominal moist air pressure loss","250","Pa",[],"Moist Air 2","湿空气 2"],\r
["p_in_nominal_MA","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Moist Air 2","湿空气 2"],\r
["T_in_nominal_MA","Nominal inlet temperature","Nominal inlet temperature","34.28","degC",[],"Moist Air 2","湿空气 2"],\r
["humidity_spec_nominal_MA","Nominal humidity specification","Nominal humidity specification","WetBulbTemperature","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["RH_in_nominal_MA","Nominal inlet relative humidity","Nominal inlet relative humidity","0.5","",[],"Moist Air 2","湿空气 2"],\r
["x_w_in_nominal_MA","Nominal inlet specific humidity","Nominal inlet specific humidity","0.0167","",[],"Moist Air 2","湿空气 2"],\r
["y_w_in_nominal_MA","Nominal inlet water vapor mole fraction","Nominal inlet water vapor mole fraction","0.0266","",[],"Moist Air 2","湿空气 2"],\r
["HR_in_nominal_MA","Nominal inlet humidity ratio","Nominal inlet humidity ratio","0.017","",[],"Moist Air 2","湿空气 2"],\r
["Tw_in_nominal_MA","Nominal inlet wet-bulb temperature","Nominal inlet wet-bulb temperature","25.56","degC",[],"Moist Air 2","湿空气 2"],\r
["trace_gas_spec_nominal_MA","Nominal trace gas specification","Nominal trace gas specification","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 2","湿空气 2"],\r
["x_g_in_nominal_MA","Nominal inlet trace gas mass fraction","Nominal inlet trace gas mass fraction","6e-4","",[],"Moist Air 2","湿空气 2"],\r
["y_g_in_nominal_MA","Nominal inlet trace gas mole fraction","Nominal inlet trace gas mole fraction","4e-4","",[],"Moist Air 2","湿空气 2"],\r
["volume_MA","Moist air volume","Moist air volume","24","m^3",[],"Moist Air 2","湿空气 2"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","4","m^2",[],"Moist Air 2","湿空气 2"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","4","m^2",[],"Moist Air 2","湿空气 2"],\r
["nominal_init_MA","Initialize moist air to nominal operating conditions","Initialize moist air to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Moist Air 2","湿空气 2"],\r
["p_init_MA","Initial moist air pressure","湿空气初始压力","0.101325","MPa",[],"Moist Air 2","湿空气 2"],\r
["T_init_MA","Initial moist air temperature","湿空气初始温度","34.28","degC",[],"Moist Air 2","湿空气 2"],\r
["humidity_spec_init_MA","Initial humidity specification","初始湿度指定方式","WetBulbTemperature","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["RH_init_MA","Initial moist air relative humidity","湿空气初始相对湿度","0.5","",[],"Moist Air 2","湿空气 2"],\r
["x_w_init_MA","Initial moist air specific humidity","湿空气初始比湿","0.0167","",[],"Moist Air 2","湿空气 2"],\r
["y_w_init_MA","Initial moist air water vapor mole fraction","湿空气初始水蒸气摩尔分数","0.0266","",[],"Moist Air 2","湿空气 2"],\r
["HR_init_MA","Initial moist air humidity ratio","湿空气初始含湿比","0.017","",[],"Moist Air 2","湿空气 2"],\r
["Tw_init_MA","Initial moist air wet-bulb temperature","湿空气初始湿球温度","25.56","degC",[],"Moist Air 2","湿空气 2"],\r
["trace_gas_spec_init_MA","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 2","湿空气 2"],\r
["x_g_init_MA","Initial moist air trace gas mass fraction","湿空气初始微量气体质量分数","6e-4","",[],"Moist Air 2","湿空气 2"],\r
["y_g_init_MA","Initial moist air trace gas mole fraction","湿空气初始微量气体摩尔分数","4e-4","",[],"Moist Air 2","湿空气 2"],\r
["r_d_init_MA","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Moist Air 2","湿空气 2"],\r
["RH_ws_MA","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Moist Air 2","湿空气 2"],\r
["time_constant_cond_MA","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["time_constant_evap_MA","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["fraction_entrained_MA","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Moist Air 2","湿空气 2"]\r
],"states":[],"zh":"冷却塔 (TL-MA)"},\r
{"name":"Heat Exchanger (TL-MA)","id":"fluids.heat_exchangers.thermal_liquid_moist_air.heat_exchanger_TL_MA","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid - Moist Air","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["Q2","output"],["W","output"],["A2","moist_air"],["B2","moist_air"]],"params":[\r
["flow_arrangement","Flow arrangement","流动布置","Cross","",[["Parallel","Parallel flow","Parallel flow"],["Counter","Counter flow","Counter flow"],["Cross","Cross flow","Cross flow"]],"Configuration","配置"],\r
["cross_flow_arrangement","Cross flow arrangement","交叉流布置","UnmixedMixed","",[["MixedMixed","Both fluids mixed","两侧均混合"],["UnmixedUnmixed","Both fluids unmixed","两侧均不混合"],["MixedUnmixed","Thermal Liquid 1 mixed & Moist Air 2 unmixed","热液体侧混合，湿空气侧不混合"],["UnmixedMixed","Thermal Liquid 1 unmixed & Moist Air 2 mixed","热液体侧不混合，湿空气侧混合"]],"Configuration","配置"],\r
["R_wall","Wall thermal resistance","壁面热阻","0","K/kW",[],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["flow_geometry_TL","Flow geometry","流道几何形式","InsideTubes","",[["InsideTubes","Flow inside one or more tubes","单管或多管内流动"],["AcrossTubeBank","Flow perpendicular to bank of circular tubes","横掠圆管束"],["Generic","Generic","通用"]],"Thermal Liquid 1","热液体 1"],\r
["tube_num_TL","Number of tubes","管数","25","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_length_TL","Total length of each tube","每根管的总长","1","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_cross_section_TL","Tube cross section","管道截面","Circular","",[["Circular","Circular","Circular"],["Rectangular","Rectangular","Rectangular"],["Annular","Annular","Annular"],["Generic","Generic","通用"]],"Thermal Liquid 1","热液体 1"],\r
["tube_diameter_TL","Tube inner diameter","管内径","0.05","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_width_TL","Tube width","管宽","0.05","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_height_TL","Tube height","管高","0.05","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_inner_diameter_TL","Annulus inner diameter (heat transfer surface)","环隙内径（换热面）","0.05","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_outer_diameter_TL","Annulus outer diameter","环隙外径","0.1","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_flow_area_TL","Cross-sectional area per tube","单管横截面积","0.002","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["tube_wetted_perimeter_TL","Wetted perimeter of tube cross section for pressure loss","压降计算用管道湿周","0.15","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_heat_perimeter_TL","Perimeter of tube cross section for heat transfer","传热计算用管道截面周长","0.15","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_pressure_loss_spec_TL","Pressure loss model","压降模型","Haaland","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"]],"Thermal Liquid 1","热液体 1"],\r
["tube_loss_coeff_TL","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_local_pressure_loss_spec_TL","Local resistance specification","局部阻力指定方式","AggregateLength","",[["AggregateLength","Aggregate equivalent length","总当量长度"],["LossCoefficient","Local loss coefficient","局部损失系数"]],"Thermal Liquid 1","热液体 1"],\r
["tube_length_add_TL","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_local_loss_coefficient_TL","Total local loss coefficient","总局部损失系数","0.1","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_roughness_pressure_TL","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_Re_lam_pressure_TL","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_Re_tur_pressure_TL","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_shape_factor_generic_TL","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_heat_coeff_spec_TL","Heat transfer coefficient model","换热系数模型","Gneilinski","",[["Colburn","Colburn equation","科尔本方程"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"]],"Thermal Liquid 1","热液体 1"],\r
["tube_colburn_coeff_TL","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.023, .8, .33]","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_roughness_heat_TL","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_Re_lam_heat_TL","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_Re_tur_heat_TL","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_Nu_lam_generic_TL","Laminar flow Nusselt number","层流努塞尔数","3.66","",[],"Thermal Liquid 1","热液体 1"],\r
["bank_arrangement_TL","Tube bank grid arrangement","管束排列方式","Inline","",[["Inline","Inline","顺列"],["Staggered","Staggered","错列"]],"Thermal Liquid 1","热液体 1"],\r
["bank_num_rows_TL","Number of tube rows along flow direction","沿流向的管排数","5","",[],"Thermal Liquid 1","热液体 1"],\r
["bank_tubes_per_row_TL","Number of tube segments in each tube row","每排管段数","5","",[],"Thermal Liquid 1","热液体 1"],\r
["bank_width_TL","Length of each tube segment in a tube row","每排中单根管段长度","1","m",[],"Thermal Liquid 1","热液体 1"],\r
["bank_tube_diameter_TL","Tube outer diameter","管外径","0.05","m",[],"Thermal Liquid 1","热液体 1"],\r
["bank_longitudinal_pitch_TL","Longitudinal tube pitch (along flow direction)","纵向管间距（沿流向）","0.15","m",[],"Thermal Liquid 1","热液体 1"],\r
["bank_transverse_pitch_TL","Transverse tube pitch (perpendicular to flow direction)","横向管间距（垂直于流向）","0.15","m",[],"Thermal Liquid 1","热液体 1"],\r
["bank_pressure_loss_spec_TL","Pressure loss model","压降模型","Martin","",[["Euler","Euler number per tube row","每排管的欧拉数"],["Martin","Correlation for flow over tube bank","横掠管束关联式"]],"Thermal Liquid 1","热液体 1"],\r
["bank_euler_TL","Euler number per tube row, delta_p/(N*0.5*rho*v^2)","每排管的欧拉数 Δp/(N·0.5ρv²)","10","",[],"Thermal Liquid 1","热液体 1"],\r
["bank_heat_coeff_spec_TL","Heat transfer coefficient model","换热系数模型","Martin","",[["Colburn","Colburn equation","科尔本方程"],["Martin","Correlation for flow over tube bank","横掠管束关联式"]],"Thermal Liquid 1","热液体 1"],\r
["bank_colburn_coeff_TL","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.27, .63, .36]","",[],"Thermal Liquid 1","热液体 1"],\r
["generic_flow_area_TL","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["generic_heat_area_TL","Heat transfer surface area without fins","不含翅片的换热面积","2","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["generic_volume_TL","Thermal liquid volume inside heat exchanger","换热器内热液体体积","0.05","m^3",[],"Thermal Liquid 1","热液体 1"],\r
["generic_loss_coeff_TL","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Thermal Liquid 1","热液体 1"],\r
["generic_colburn_coeff_TL","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.023, .8, .33]","",[],"Thermal Liquid 1","热液体 1"],\r
["fouling_factor_TL","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Thermal Liquid 1","热液体 1"],\r
["fin_area_TL","Total fin surface area","翅片总表面积","0","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["fin_efficiency_TL","Fin efficiency","翅片效率","0.5","",[],"Thermal Liquid 1","热液体 1"],\r
["p_init_TL","Initial thermal liquid pressure","热液体初始压力","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_init_TL","Initial thermal liquid temperature","热液体初始温度","293.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["flow_geometry_MA","Flow geometry","流道几何形式","AcrossTubeBank","",[["InsideTubes","Flow inside one or more tubes","单管或多管内流动"],["AcrossTubeBank","Flow perpendicular to bank of circular tubes","横掠圆管束"],["Generic","Generic","通用"]],"Moist Air 2","湿空气 2"],\r
["tube_num_MA","Number of tubes","管数","25","",[],"Moist Air 2","湿空气 2"],\r
["tube_length_MA","Total length of each tube","每根管的总长","1","m",[],"Moist Air 2","湿空气 2"],\r
["tube_cross_section_MA","Tube cross section","管道截面","Circular","",[["Circular","Circular","Circular"],["Rectangular","Rectangular","Rectangular"],["Annular","Annular","Annular"],["Generic","Generic","通用"]],"Moist Air 2","湿空气 2"],\r
["tube_diameter_MA","Tube inner diameter","管内径","0.05","m",[],"Moist Air 2","湿空气 2"],\r
["tube_width_MA","Tube width","管宽","0.05","m",[],"Moist Air 2","湿空气 2"],\r
["tube_height_MA","Tube height","管高","0.05","m",[],"Moist Air 2","湿空气 2"],\r
["tube_inner_diameter_MA","Annulus inner diameter (heat transfer surface)","环隙内径（换热面）","0.05","m",[],"Moist Air 2","湿空气 2"],\r
["tube_outer_diameter_MA","Annulus outer diameter","环隙外径","0.1","m",[],"Moist Air 2","湿空气 2"],\r
["tube_flow_area_MA","Cross-sectional area per tube","单管横截面积","0.002","m^2",[],"Moist Air 2","湿空气 2"],\r
["tube_wetted_perimeter_MA","Wetted perimeter of tube cross section for pressure loss","压降计算用管道湿周","0.15","m",[],"Moist Air 2","湿空气 2"],\r
["tube_heat_perimeter_MA","Perimeter of tube cross section for heat transfer","传热计算用管道截面周长","0.15","m",[],"Moist Air 2","湿空气 2"],\r
["tube_pressure_loss_spec_MA","Pressure loss model","压降模型","Haaland","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"]],"Moist Air 2","湿空气 2"],\r
["tube_loss_coeff_MA","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Moist Air 2","湿空气 2"],\r
["tube_local_pressure_loss_spec_MA","Local resistance specification","局部阻力指定方式","AggregateLength","",[["AggregateLength","Aggregate equivalent length","总当量长度"],["LossCoefficient","Local loss coefficient","局部损失系数"]],"Moist Air 2","湿空气 2"],\r
["tube_length_add_MA","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Moist Air 2","湿空气 2"],\r
["tube_local_loss_coefficient_MA","Total local loss coefficient","总局部损失系数","0.1","",[],"Moist Air 2","湿空气 2"],\r
["tube_roughness_pressure_MA","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Moist Air 2","湿空气 2"],\r
["tube_Re_lam_pressure_MA","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Moist Air 2","湿空气 2"],\r
["tube_Re_tur_pressure_MA","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Moist Air 2","湿空气 2"],\r
["tube_shape_factor_generic_MA","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Moist Air 2","湿空气 2"],\r
["tube_heat_coeff_spec_MA","Heat transfer coefficient model","换热系数模型","Gneilinski","",[["Colburn","Colburn equation","科尔本方程"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"]],"Moist Air 2","湿空气 2"],\r
["tube_colburn_coeff_MA","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.023, .8, .33]","",[],"Moist Air 2","湿空气 2"],\r
["tube_roughness_heat_MA","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Moist Air 2","湿空气 2"],\r
["tube_Re_lam_heat_MA","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Moist Air 2","湿空气 2"],\r
["tube_Re_tur_heat_MA","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Moist Air 2","湿空气 2"],\r
["tube_Nu_lam_generic_MA","Laminar flow Nusselt number","层流努塞尔数","3.66","",[],"Moist Air 2","湿空气 2"],\r
["bank_arrangement_MA","Tube bank grid arrangement","管束排列方式","Inline","",[["Inline","Inline","顺列"],["Staggered","Staggered","错列"]],"Moist Air 2","湿空气 2"],\r
["bank_num_rows_MA","Number of tube rows along flow direction","沿流向的管排数","5","",[],"Moist Air 2","湿空气 2"],\r
["bank_tubes_per_row_MA","Number of tube segments in each tube row","每排管段数","5","",[],"Moist Air 2","湿空气 2"],\r
["bank_width_MA","Length of each tube segment in a tube row","每排中单根管段长度","1","m",[],"Moist Air 2","湿空气 2"],\r
["bank_tube_diameter_MA","Tube outer diameter","管外径","0.05","m",[],"Moist Air 2","湿空气 2"],\r
["bank_longitudinal_pitch_MA","Longitudinal tube pitch (along flow direction)","纵向管间距（沿流向）","0.15","m",[],"Moist Air 2","湿空气 2"],\r
["bank_transverse_pitch_MA","Transverse tube pitch (perpendicular to flow direction)","横向管间距（垂直于流向）","0.15","m",[],"Moist Air 2","湿空气 2"],\r
["bank_pressure_loss_spec_MA","Pressure loss model","压降模型","Martin","",[["Euler","Euler number per tube row","每排管的欧拉数"],["Martin","Correlation for flow over tube bank","横掠管束关联式"]],"Moist Air 2","湿空气 2"],\r
["bank_euler_MA","Euler number per tube row, delta_p/(N*0.5*rho*v^2)","每排管的欧拉数 Δp/(N·0.5ρv²)","10","",[],"Moist Air 2","湿空气 2"],\r
["bank_heat_coeff_spec_MA","Heat transfer coefficient model","换热系数模型","Martin","",[["Colburn","Colburn equation","科尔本方程"],["Martin","Correlation for flow over tube bank","横掠管束关联式"]],"Moist Air 2","湿空气 2"],\r
["bank_colburn_coeff_MA","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.27, .63, .36]","",[],"Moist Air 2","湿空气 2"],\r
["generic_flow_area_MA","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Moist Air 2","湿空气 2"],\r
["generic_heat_area_MA","Heat transfer surface area without fins","不含翅片的换热面积","2","m^2",[],"Moist Air 2","湿空气 2"],\r
["generic_volume_MA","Moist air volume inside heat exchanger","换热器内湿空气体积","0.05","m^3",[],"Moist Air 2","湿空气 2"],\r
["generic_loss_coeff_MA","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Moist Air 2","湿空气 2"],\r
["generic_colburn_coeff_MA","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.023, .8, .33]","",[],"Moist Air 2","湿空气 2"],\r
["fouling_factor_MA","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Moist Air 2","湿空气 2"],\r
["fin_area_MA","Total fin surface area","翅片总表面积","0","m^2",[],"Moist Air 2","湿空气 2"],\r
["fin_efficiency_MA","Fin efficiency","翅片效率","0.5","",[],"Moist Air 2","湿空气 2"],\r
["p_init_MA","Initial moist air pressure","湿空气初始压力","0.101325","MPa",[],"Moist Air 2","湿空气 2"],\r
["T_init_MA","Initial moist air temperature","湿空气初始温度","293.15","K",[],"Moist Air 2","湿空气 2"],\r
["humidity_spec_MA","Initial humidity specification","初始湿度指定方式","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["RH_init_MA","Initial moist air relative humidity","湿空气初始相对湿度","0.5","",[],"Moist Air 2","湿空气 2"],\r
["x_w_init_MA","Initial moist air specific humidity","湿空气初始比湿","0.01","",[],"Moist Air 2","湿空气 2"],\r
["y_w_init_MA","Initial moist air water vapor mole fraction","湿空气初始水蒸气摩尔分数","0.01","",[],"Moist Air 2","湿空气 2"],\r
["HR_init_MA","Initial moist air humidity ratio","湿空气初始含湿比","0.01","",[],"Moist Air 2","湿空气 2"],\r
["Tw_init_MA","Initial moist air wet-bulb temperature","湿空气初始湿球温度","287","K",[],"Moist Air 2","湿空气 2"],\r
["trace_gas_spec_MA","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 2","湿空气 2"],\r
["x_g_init_MA","Initial moist air trace gas mass fraction","湿空气初始微量气体质量分数","0.001","",[],"Moist Air 2","湿空气 2"],\r
["y_g_init_MA","Initial moist air trace gas mole fraction","湿空气初始微量气体摩尔分数","0.001","",[],"Moist Air 2","湿空气 2"],\r
["r_d_init_MA","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Moist Air 2","湿空气 2"],\r
["RH_ws_MA","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Moist Air 2","湿空气 2"],\r
["time_constant_cond_MA","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["time_constant_evap_MA","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["fraction_entrained_MA","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Moist Air 2","湿空气 2"]\r
],"states":[],"zh":"换热器 (TL-MA)"},\r
{"name":"System-Level Heat Exchanger (TL-MA)","id":"fluids.heat_exchangers.thermal_liquid_moist_air.system_level_heat_exchanger_TL_MA","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid - Moist Air","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["Q2","output"],["W","output"],["A2","moist_air"],["B2","moist_air"]],"params":[\r
["flow_arrangement","Flow arrangement at nominal operating conditions","Flow arrangement at nominal operating conditions","Counter","",[["Parallel","Parallel flow - Both fluids flow from A to B","Parallel flow - Both fluids flow from A to B"],["Counter","Counter flow - Thermal Liquid 1 flows from A to B, Moist Air 2 flows from B to A","Counter flow - Thermal Liquid 1 flows from A to B, Moist Air 2 flows from B to A"],["Cross","Cross flow - Both fluids flow from A to B","Cross flow - Both fluids flow from A to B"]],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["nominal_init_wall","Initialize wall temperature to nominal operating conditions","Initialize wall temperature to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["T_wall_init","Initial wall temperature","Initial wall temperature","293.15","K",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["operating_condition_TL","Nominal operating condition","Nominal operating condition","Cooling","",[["Cooling","Heat transfer from Thermal Liquid 1 to Moist Air 2","Heat transfer from Thermal Liquid 1 to Moist Air 2"],["Heating","Heat transfer from Moist Air 2 to Thermal Liquid 1","Heat transfer from Moist Air 2 to Thermal Liquid 1"]],"Thermal Liquid 1","热液体 1"],\r
["mdot_nominal_TL","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Thermal Liquid 1","热液体 1"],\r
["delta_p_nominal_TL","Nominal pressure drop","Nominal pressure drop","0.01","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["p_in_nominal_TL","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_in_nominal_TL","Nominal inlet temperature","Nominal inlet temperature","333.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["capacity_spec_TL","Heat transfer capacity specification","Heat transfer capacity specification","HeatTransfer","",[["HeatTransfer","Rate of heat transfer","Rate of heat transfer"],["OutletCondition","Outlet condition","Outlet condition"]],"Thermal Liquid 1","热液体 1"],\r
["Q_nominal","Nominal rate of heat transfer","Nominal rate of heat transfer","1","kW",[],"Thermal Liquid 1","热液体 1"],\r
["T_out_nominal_TL","Nominal outlet temperature","Nominal outlet temperature","323.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["volume_TL","Thermal liquid volume","Thermal liquid volume","0.001","m^3",[],"Thermal Liquid 1","热液体 1"],\r
["nominal_init_TL","Initialize thermal liquid to nominal operating conditions","Initialize thermal liquid to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Thermal Liquid 1","热液体 1"],\r
["p_init_TL","Initial thermal liquid pressure","热液体初始压力","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_init_TL","Initial thermal liquid temperature","热液体初始温度","293.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["mdot_nominal_MA","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Moist Air 2","湿空气 2"],\r
["delta_p_nominal_MA","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Moist Air 2","湿空气 2"],\r
["p_in_nominal_MA","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Moist Air 2","湿空气 2"],\r
["T_in_nominal_MA","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Moist Air 2","湿空气 2"],\r
["inlet_humidity_spec_MA","Inlet humidity specification","Inlet humidity specification","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["RH_in_nominal_MA","Nominal inlet relative humidity","Nominal inlet relative humidity","0.5","",[],"Moist Air 2","湿空气 2"],\r
["x_w_in_nominal_MA","Nominal inlet specific humidity","Nominal inlet specific humidity","0.01","",[],"Moist Air 2","湿空气 2"],\r
["y_w_in_nominal_MA","Nominal inlet water vapor mole fraction","Nominal inlet water vapor mole fraction","0.01","",[],"Moist Air 2","湿空气 2"],\r
["HR_in_nominal_MA","Nominal inlet humidity ratio","Nominal inlet humidity ratio","0.01","",[],"Moist Air 2","湿空气 2"],\r
["Tw_in_nominal_MA","Nominal inlet wet-bulb temperature","Nominal inlet wet-bulb temperature","287","K",[],"Moist Air 2","湿空气 2"],\r
["inlet_trace_gas_spec_MA","Inlet trace gas specification","Inlet trace gas specification","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 2","湿空气 2"],\r
["x_g_in_nominal_MA","Nominal inlet trace gas mass fraction","Nominal inlet trace gas mass fraction","0.001","",[],"Moist Air 2","湿空气 2"],\r
["y_g_in_nominal_MA","Nominal inlet trace gas mole fraction","Nominal inlet trace gas mole fraction","0.001","",[],"Moist Air 2","湿空气 2"],\r
["volume_MA","Moist air volume","Moist air volume","0.1","m^3",[],"Moist Air 2","湿空气 2"],\r
["nominal_init_MA","Initialize moist air to nominal operating conditions","Initialize moist air to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Moist Air 2","湿空气 2"],\r
["p_init_MA","Initial moist air pressure","湿空气初始压力","0.101325","MPa",[],"Moist Air 2","湿空气 2"],\r
["T_init_MA","Initial moist air temperature","湿空气初始温度","293.15","K",[],"Moist Air 2","湿空气 2"],\r
["humidity_spec_MA","Initial humidity specification","初始湿度指定方式","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["RH_init_MA","Initial moist air relative humidity","湿空气初始相对湿度","0.5","",[],"Moist Air 2","湿空气 2"],\r
["x_w_init_MA","Initial moist air specific humidity","湿空气初始比湿","0.01","",[],"Moist Air 2","湿空气 2"],\r
["y_w_init_MA","Initial moist air water vapor mole fraction","湿空气初始水蒸气摩尔分数","0.01","",[],"Moist Air 2","湿空气 2"],\r
["HR_init_MA","Initial moist air humidity ratio","湿空气初始含湿比","0.01","",[],"Moist Air 2","湿空气 2"],\r
["Tw_init_MA","Initial moist air wet-bulb temperature","湿空气初始湿球温度","287","K",[],"Moist Air 2","湿空气 2"],\r
["trace_gas_spec_MA","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 2","湿空气 2"],\r
["x_g_init_MA","Initial moist air trace gas mass fraction","湿空气初始微量气体质量分数","0.001","",[],"Moist Air 2","湿空气 2"],\r
["y_g_init_MA","Initial moist air trace gas mole fraction","湿空气初始微量气体摩尔分数","0.001","",[],"Moist Air 2","湿空气 2"],\r
["r_d_init_MA","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Moist Air 2","湿空气 2"],\r
["RH_ws_MA","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Moist Air 2","湿空气 2"],\r
["time_constant_cond_MA","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["time_constant_evap_MA","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["fraction_entrained_MA","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Moist Air 2","湿空气 2"],\r
["a_TL","a in Nu = a*Re^b*Pr^c for thermal liquid","a in Nu = a*Re^b*Pr^c for thermal liquid","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_TL","b in Nu = a*Re^b*Pr^c for thermal liquid","b in Nu = a*Re^b*Pr^c for thermal liquid","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_TL","c in Nu = a*Re^b*Pr^c for thermal liquid","c in Nu = a*Re^b*Pr^c for thermal liquid","0.33","",[],"Correlation Coefficients","关联式系数"],\r
["a_MA","a in Nu = a*Re^b*Pr^c for moist air","a in Nu = a*Re^b*Pr^c for moist air","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_MA","b in Nu = a*Re^b*Pr^c for moist air","b in Nu = a*Re^b*Pr^c for moist air","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_MA","c in Nu = a*Re^b*Pr^c for moist air","c in Nu = a*Re^b*Pr^c for moist air","0.33","",[],"Correlation Coefficients","关联式系数"]\r
],"states":[],"zh":"系统级换热器 (TL-MA)"},\r
{"name":"Heat Exchanger (G-TL)","id":"fluids.heat_exchangers.thermal_liquid_gas.heat_exchanger_G_TL","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid - Gas","ports":[["A1","gas"],["B1","gas"],["Q1","output"],["Q2","output"],["A2","thermal_liquid"],["B2","thermal_liquid"]],"params":[\r
["hex_type","Flow arrangement","流动布置","ParallelCounter","",[["ParallelCounter","Parallel or counter flow","Parallel or counter flow"],["ShellTube","Shell and tube","Shell and tube"],["Cross","Cross flow","Cross flow"],["Generic","Generic - effectiveness table","Generic - effectiveness table"]],"Common","公共参数"],\r
["cross_type","Cross flow type","Cross flow type","MixedMixed","",[["MixedMixed","Both fluids mixed","两侧均混合"],["UnmixedUnmixed","Both fluids unmixed","两侧均不混合"],["MixedUnmixed","Gas 1 mixed & Thermal Liquid 2 unmixed","Gas 1 mixed & Thermal Liquid 2 unmixed"],["UnmixedMixed","Gas 1 unmixed & Thermal Liquid 2 mixed","Gas 1 unmixed & Thermal Liquid 2 mixed"]],"Common","公共参数"],\r
["shell_num","Number of shell passes","Number of shell passes","1","",[],"Common","公共参数"],\r
["NTU_TLU","Number of heat transfer units vector, NTU","Number of heat transfer units vector, NTU","[.5, 1, 2, 3, 4, 5]","",[],"Common","公共参数"],\r
["CR_TLU","Thermal capacity ratio vector, CR","Thermal capacity ratio vector, CR","[0, .25, .5, .75, 1]","",[],"Common","公共参数"],\r
["eff_TLU","Effectiveness table, E(NTU,CR)","Effectiveness table, E(NTU,CR)","…","",[],"Common","公共参数"],\r
["R_wall","Wall thermal resistance","壁面热阻","0","K/W",[],"Common","公共参数"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Common","公共参数"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Common","公共参数"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Common","公共参数"],\r
["min_flow_area_1","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Gas 1","气体 1"],\r
["Dh_press_1","Hydraulic diameter for pressure loss","Hydraulic diameter for pressure loss","0.1","m",[],"Gas 1","气体 1"],\r
["gas_volume_1","Gas volume","Gas volume","0.01","m^3",[],"Gas 1","气体 1"],\r
["Re_lam_1","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Gas 1","气体 1"],\r
["Re_tur_1","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Gas 1","气体 1"],\r
["pressure_loss_spec_1","Pressure loss model","压降模型","LossCoeff","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"],["TabulatedDarcy","Tabulated data - Darcy friction factor vs. Reynolds number","Tabulated data - Darcy friction factor vs. Reynolds number"],["TabulatedEuler","Tabulated data - Euler number vs. Reynolds number","Tabulated data - Euler number vs. Reynolds number"]],"Gas 1","气体 1"],\r
["pressure_loss_coeff_1","Pressure loss coefficient","压降系数","0.1","",[],"Gas 1","气体 1"],\r
["length_press_1","Length of flow path from inlet to outlet","Length of flow path from inlet to outlet","1","m",[],"Gas 1","气体 1"],\r
["length_add_1","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Gas 1","气体 1"],\r
["roughness_1","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Gas 1","气体 1"],\r
["Re_friction_TLU_1","Reynolds number vector for Darcy friction factor","Reynolds number vector for Darcy friction factor","[400, 1000, 1500, 3000, 4000, 6000, 10000, 20000, 40000, 60000, 100000, 100000000]","",[],"Gas 1","气体 1"],\r
["friction_factor_TLU_1","Darcy friction factor vector","Darcy friction factor vector","[.264, .112, .071, .0417, .0387, .0268, .025, .0232, .0226, .022, .0214, .0214]","",[],"Gas 1","气体 1"],\r
["shape_factor_1","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Gas 1","气体 1"],\r
["Re_Euler_TLU_1","Reynolds number vector for Euler number","Reynolds number vector for Euler number","[50, 500, 1000, 2000]","",[],"Gas 1","气体 1"],\r
["Euler_TLU_1","Euler number vector","Euler number vector","[4.4505, .6864, .4791, .3755]","",[],"Gas 1","气体 1"],\r
["heat_transfer_spec_1","Heat transfer coefficient model","换热系数模型","Constant","",[["Constant","Constant heat transfer coefficient","Constant heat transfer coefficient"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"],["TabulatedColburn","Tabulated data - Colburn factor vs. Reynolds number","Tabulated data - Colburn factor vs. Reynolds number"],["TabulatedNusselt","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number"]],"Gas 1","气体 1"],\r
["heat_transfer_area_1","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Gas 1","气体 1"],\r
["heat_coeff_1","Gas-wall heat transfer coefficient","Gas-wall heat transfer coefficient","100","W/(K*m^2)",[],"Gas 1","气体 1"],\r
["length_heat_1","Length of flow path for heat transfer","Length of flow path for heat transfer","1","m",[],"Gas 1","气体 1"],\r
["Nu_lam_1","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Gas 1","气体 1"],\r
["Re_Colburn_TLU_1","Reynolds number vector for Colburn factor","Reynolds number vector for Colburn factor","[100, 150, 1000]","",[],"Gas 1","气体 1"],\r
["Colburn_factor_TLU_1","Colburn factor vector","Colburn factor vector","[.019, .013, .002]","",[],"Gas 1","气体 1"],\r
["Re_Nu_TLU_1","Reynolds number vector for Nusselt number","Reynolds number vector for Nusselt number","[100, 150, 1000]","",[],"Gas 1","气体 1"],\r
["Pr_Nu_TLU_1","Prandtl number vector for Nusselt number","Prandtl number vector for Nusselt number","[1, 10]","",[],"Gas 1","气体 1"],\r
["Nu_TLU_1","Nusselt number table, Nu(Re,Pr)","Nusselt number table, Nu(Re,Pr)","[3.72, 4.21; 3.75, 4.44; 4.21, 7.15]","",[],"Gas 1","气体 1"],\r
["fouling_factor_1","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Gas 1","气体 1"],\r
["mdot_threshold_1","Threshold mass flow rate for flow reversal","Threshold mass flow rate for flow reversal","1e-4","kg/s",[],"Gas 1","气体 1"],\r
["min_heat_coeff_1","Minimum gas-wall heat transfer coefficient","Minimum gas-wall heat transfer coefficient","1","W/(K*m^2)",[],"Gas 1","气体 1"],\r
["min_flow_area_2","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Thermal Liquid 2","热液体 2"],\r
["Dh_press_2","Hydraulic diameter for pressure loss","Hydraulic diameter for pressure loss","0.1","m",[],"Thermal Liquid 2","热液体 2"],\r
["liquid_volume_2","Liquid volume","Liquid volume","0.01","m^3",[],"Thermal Liquid 2","热液体 2"],\r
["Re_lam_2","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Thermal Liquid 2","热液体 2"],\r
["Re_tur_2","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Thermal Liquid 2","热液体 2"],\r
["pressure_loss_spec_2","Pressure loss model","压降模型","LossCoeff","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"],["TabulatedDarcy","Tabulated data - Darcy friction factor vs. Reynolds number","Tabulated data - Darcy friction factor vs. Reynolds number"],["TabulatedEuler","Tabulated data - Euler number vs. Reynolds number","Tabulated data - Euler number vs. Reynolds number"]],"Thermal Liquid 2","热液体 2"],\r
["pressure_loss_coeff_2","Pressure loss coefficient","压降系数","0.1","",[],"Thermal Liquid 2","热液体 2"],\r
["length_press_2","Length of flow path from inlet to outlet","Length of flow path from inlet to outlet","1","m",[],"Thermal Liquid 2","热液体 2"],\r
["length_add_2","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Thermal Liquid 2","热液体 2"],\r
["roughness_2","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Thermal Liquid 2","热液体 2"],\r
["Re_friction_TLU_2","Reynolds number vector for Darcy friction factor","Reynolds number vector for Darcy friction factor","[400, 1000, 1500, 3000, 4000, 6000, 10000, 20000, 40000, 60000, 100000, 100000000]","",[],"Thermal Liquid 2","热液体 2"],\r
["friction_factor_TLU_2","Darcy friction factor vector","Darcy friction factor vector","[.264, .112, .071, .0417, .0387, .0268, .025, .0232, .0226, .022, .0214, .0214]","",[],"Thermal Liquid 2","热液体 2"],\r
["shape_factor_2","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Thermal Liquid 2","热液体 2"],\r
["Re_Euler_TLU_2","Reynolds number vector for Euler number","Reynolds number vector for Euler number","[50, 500, 1000, 2000]","",[],"Thermal Liquid 2","热液体 2"],\r
["Euler_TLU_2","Euler number vector","Euler number vector","[4.4505, .6864, .4791, .3755]","",[],"Thermal Liquid 2","热液体 2"],\r
["heat_transfer_spec_2","Heat transfer coefficient model","换热系数模型","Constant","",[["Constant","Constant heat transfer coefficient","Constant heat transfer coefficient"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"],["TabulatedColburn","Tabulated data - Colburn factor vs. Reynolds number","Tabulated data - Colburn factor vs. Reynolds number"],["TabulatedNusselt","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number","Tabulated data - Nusselt number vs. Reynolds number and Prandtl number"]],"Thermal Liquid 2","热液体 2"],\r
["heat_transfer_area_2","Heat transfer surface area","Heat transfer surface area","0.4","m^2",[],"Thermal Liquid 2","热液体 2"],\r
["heat_coeff_2","Liquid-wall heat transfer coefficient","Liquid-wall heat transfer coefficient","100","W/(K*m^2)",[],"Thermal Liquid 2","热液体 2"],\r
["length_heat_2","Length of flow path for heat transfer","Length of flow path for heat transfer","1","m",[],"Thermal Liquid 2","热液体 2"],\r
["Nu_lam_2","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Thermal Liquid 2","热液体 2"],\r
["Re_Colburn_TLU_2","Reynolds number vector for Colburn factor","Reynolds number vector for Colburn factor","[100, 150, 1000]","",[],"Thermal Liquid 2","热液体 2"],\r
["Colburn_factor_TLU_2","Colburn factor vector","Colburn factor vector","[.019, .013, .002]","",[],"Thermal Liquid 2","热液体 2"],\r
["Re_Nu_TLU_2","Reynolds number vector for Nusselt number","Reynolds number vector for Nusselt number","[100, 150, 1000]","",[],"Thermal Liquid 2","热液体 2"],\r
["Pr_Nu_TLU_2","Prandtl number vector for Nusselt number","Prandtl number vector for Nusselt number","[1, 10]","",[],"Thermal Liquid 2","热液体 2"],\r
["Nu_TLU_2","Nusselt number table, Nu(Re,Pr)","Nusselt number table, Nu(Re,Pr)","[3.72, 4.21; 3.75, 4.44; 4.21, 7.15]","",[],"Thermal Liquid 2","热液体 2"],\r
["fouling_factor_2","Fouling factor","污垢热阻系数","1e-4","K*m^2/W",[],"Thermal Liquid 2","热液体 2"],\r
["min_heat_coeff_2","Minimum liquid-wall heat transfer coefficient","Minimum liquid-wall heat transfer coefficient","1","W/(K*m^2)",[],"Thermal Liquid 2","热液体 2"],\r
["dynamic_compressibility_1","Enable Gas 1 dynamic compressibility","Enable Gas 1 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_1","Gas 1 initial temperature","Gas 1 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_1","Gas 1 initial pressure","Gas 1 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_1","Gas 1 nominal temperature","Gas 1 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_1","Gas 1 nominal pressure","Gas 1 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["dynamic_compressibility_2","Enable Thermal Liquid 2 dynamic compressibility","Enable Thermal Liquid 2 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_2","Thermal Liquid 2 initial temperature","Thermal Liquid 2 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_2","Thermal Liquid 2 initial pressure","Thermal Liquid 2 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_2","Thermal Liquid 2 nominal temperature","Thermal Liquid 2 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_2","Thermal Liquid 2 nominal pressure","Thermal Liquid 2 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"换热器 (G-TL)"},\r
{"name":"Specific Dissipation Heat Exchanger (G-TL)","id":"fluids.heat_exchangers.thermal_liquid_gas.specific_dissipation_heat_exchanger_G_TL","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid - Gas","ports":[["A1","gas"],["B1","gas"],["Q1","output"],["Q2","output"],["A2","thermal_liquid"],["B2","thermal_liquid"]],"params":[\r
["mdot1_TLU","Gas 1 mass flow rate vector, mdot1","Gas 1 mass flow rate vector, mdot1","[.3, .5, .6, .7, 1, 1.4, 1.9, 2.3]","kg/s",[],"Heat Transfer","传热"],\r
["mdot2_TLU","Thermal Liquid 2 mass flow rate vector, mdot2","Thermal Liquid 2 mass flow rate vector, mdot2","[.3, .5, 1, 1.3, 1.7, 2, 2.6, 3.3]","kg/s",[],"Heat Transfer","传热"],\r
["SD_TLU","Specific heat dissipation table, SD(mdot1, mdot2)","Specific heat dissipation table, SD(mdot1, mdot2)","…","kW/K",[],"Heat Transfer","传热"],\r
["Q_check","Check if violating maximum specific dissipation","Check if violating maximum specific dissipation","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Heat Transfer","传热"],\r
["mdot_dp_TLU_1","Mass flow rate vector","Mass flow rate vector","[.3, .5, 1, 1.5, 2, 2.5]","kg/s",[],"Gas 1","气体 1"],\r
["p_diff_TLU_1","Pressure drop vector","Pressure drop vector","[3, 5, 10, 25, 35, 50] * 1e-3","MPa",[],"Gas 1","气体 1"],\r
["T_ref_in_1","Reference inflow temperature","Reference inflow temperature","293.15","K",[],"Gas 1","气体 1"],\r
["p_ref_in_1","Reference inflow pressure","Reference inflow pressure","0.101325","MPa",[],"Gas 1","气体 1"],\r
["mdot_threshold_1","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-6","kg/s",[],"Gas 1","气体 1"],\r
["gas_volume_1","Gas 1 volume","Gas 1 volume","0.01","m^3",[],"Gas 1","气体 1"],\r
["area_1","Cross-sectional area at ports A1 and B1","Cross-sectional area at ports A1 and B1","0.01","m^2",[],"Gas 1","气体 1"],\r
["mdot_dp_TLU_2","Mass flow rate vector","Mass flow rate vector","[.3, .5, 1, 1.5, 2, 2.5]","kg/s",[],"Thermal Liquid 2","热液体 2"],\r
["p_diff_TLU_2","Pressure drop vector","Pressure drop vector","[3, 5, 10, 25, 35, 50] * 1e-3","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["T_ref_in_2","Reference inflow temperature","Reference inflow temperature","293.15","K",[],"Thermal Liquid 2","热液体 2"],\r
["p_ref_in_2","Reference inflow pressure","Reference inflow pressure","0.101325","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["mdot_threshold_2","Mass flow rate threshold for flow reversal","Mass flow rate threshold for flow reversal","1e-3","kg/s",[],"Thermal Liquid 2","热液体 2"],\r
["liquid_volume_2","Thermal Liquid 2 volume","Thermal Liquid 2 volume","0.01","m^3",[],"Thermal Liquid 2","热液体 2"],\r
["area_2","Cross-sectional area at ports A2 and B2","Cross-sectional area at ports A2 and B2","0.01","m^2",[],"Thermal Liquid 2","热液体 2"],\r
["dynamic_compressibility_1","Enable Gas 1 dynamic compressibility","Enable Gas 1 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_1","Gas 1 initial temperature","Gas 1 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_1","Gas 1 initial pressure","Gas 1 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_1","Gas 1 nominal temperature","Gas 1 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_1","Gas 1 nominal pressure","Gas 1 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["dynamic_compressibility_2","Enable Thermal Liquid 2 dynamic compressibility","Enable Thermal Liquid 2 dynamic compressibility","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["T0_2","Thermal Liquid 2 initial temperature","Thermal Liquid 2 initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p0_2","Thermal Liquid 2 initial pressure","Thermal Liquid 2 initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_nominal_2","Thermal Liquid 2 nominal temperature","Thermal Liquid 2 nominal temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_nominal_2","Thermal Liquid 2 nominal pressure","Thermal Liquid 2 nominal pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"比散热量换热器 (G-TL)"},\r
{"name":"System-Level Heat Exchanger (TL-G)","id":"fluids.heat_exchangers.thermal_liquid_gas.system_level_heat_exchanger_TL_G","path":"Simscape / Fluids / Heat Exchangers / Thermal Liquid - Gas","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["Q2","output"],["A2","gas"],["B2","gas"]],"params":[\r
["flow_arrangement","Flow arrangement at nominal operating conditions","Flow arrangement at nominal operating conditions","Counter","",[["Parallel","Parallel flow - Both fluids flow from A to B","Parallel flow - Both fluids flow from A to B"],["Counter","Counter flow - Thermal Liquid 1 flows from A to B, Gas 2 flows from B to A","Counter flow - Thermal Liquid 1 flows from A to B, Gas 2 flows from B to A"],["Cross","Cross flow - Both fluids flow from A to B","Cross flow - Both fluids flow from A to B"]],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["nominal_init_wall","Initialize wall temperature to nominal operating conditions","Initialize wall temperature to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["T_wall_init","Initial wall temperature","Initial wall temperature","293.15","K",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["operating_condition_TL","Nominal operating condition","Nominal operating condition","Cooling","",[["Cooling","Heat transfer from Thermal Liquid 1 to Gas 2","Heat transfer from Thermal Liquid 1 to Gas 2"],["Heating","Heat transfer from Gas 2 to Thermal Liquid 1","Heat transfer from Gas 2 to Thermal Liquid 1"]],"Thermal Liquid 1","热液体 1"],\r
["mdot_nominal_TL","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Thermal Liquid 1","热液体 1"],\r
["delta_p_nominal_TL","Nominal pressure drop","Nominal pressure drop","0.01","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["p_in_nominal_TL","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_in_nominal_TL","Nominal inlet temperature","Nominal inlet temperature","333.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["capacity_spec_TL","Heat transfer capacity specification","Heat transfer capacity specification","HeatTransfer","",[["HeatTransfer","Rate of heat transfer","Rate of heat transfer"],["OutletCondition","Outlet condition","Outlet condition"]],"Thermal Liquid 1","热液体 1"],\r
["Q_nominal","Nominal rate of heat transfer","Nominal rate of heat transfer","1","kW",[],"Thermal Liquid 1","热液体 1"],\r
["T_out_nominal_TL","Nominal outlet temperature","Nominal outlet temperature","323.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["volume_TL","Thermal liquid volume","Thermal liquid volume","0.001","m^3",[],"Thermal Liquid 1","热液体 1"],\r
["nominal_init_TL","Initialize thermal liquid to nominal operating conditions","Initialize thermal liquid to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Thermal Liquid 1","热液体 1"],\r
["p_init_TL","Initial thermal liquid pressure","热液体初始压力","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_init_TL","Initial thermal liquid temperature","热液体初始温度","293.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["mdot_nominal_G","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Gas 2","气体 2"],\r
["delta_p_nominal_G","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Gas 2","气体 2"],\r
["p_in_nominal_G","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Gas 2","气体 2"],\r
["T_in_nominal_G","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Gas 2","气体 2"],\r
["volume_G","Gas volume","Gas volume","0.1","m^3",[],"Gas 2","气体 2"],\r
["nominal_init_G","Initialize gas to nominal operating conditions","Initialize gas to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Gas 2","气体 2"],\r
["p_init_G","Initial gas pressure","Initial gas pressure","0.101325","MPa",[],"Gas 2","气体 2"],\r
["T_init_G","Initial gas temperature","Initial gas temperature","293.15","K",[],"Gas 2","气体 2"],\r
["a_TL","a in Nu = a*Re^b*Pr^c for thermal liquid","a in Nu = a*Re^b*Pr^c for thermal liquid","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_TL","b in Nu = a*Re^b*Pr^c for thermal liquid","b in Nu = a*Re^b*Pr^c for thermal liquid","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_TL","c in Nu = a*Re^b*Pr^c for thermal liquid","c in Nu = a*Re^b*Pr^c for thermal liquid","0.33","",[],"Correlation Coefficients","关联式系数"],\r
["a_G","a in Nu = a*Re^b*Pr^c for gas","a in Nu = a*Re^b*Pr^c for gas","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_G","b in Nu = a*Re^b*Pr^c for gas","b in Nu = a*Re^b*Pr^c for gas","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_G","c in Nu = a*Re^b*Pr^c for gas","c in Nu = a*Re^b*Pr^c for gas","0.33","",[],"Correlation Coefficients","关联式系数"]\r
],"states":[],"zh":"系统级换热器 (TL-G)"},\r
{"name":"System-Level Heat Exchanger (2P-2P)","id":"fluids.heat_exchangers.two_phase_fluid.system_level_heat_exchanger_2P_2P","path":"Simscape / Fluids / Heat Exchangers / Two-Phase Fluid","ports":[["A1","two_phase_fluid"],["B1","two_phase_fluid"],["Q1","output"],["Q2","output"],["A2","two_phase_fluid"],["B2","two_phase_fluid"]],"params":[\r
["flow_arrangement","Flow arrangement at nominal operating conditions","Flow arrangement at nominal operating conditions","Counter","",[["Parallel","Parallel flow - Both fluids flow from A to B","Parallel flow - Both fluids flow from A to B"],["Counter","Counter flow - Two-Phase Fluid 1 flows from A to B, Two-Phase Fluid 2 flows from B to A","Counter flow - Two-Phase Fluid 1 flows from A to B, Two-Phase Fluid 2 flows from B to A"],["Cross","Cross flow - Both fluids flow from A to B","Cross flow - Both fluids flow from A to B"]],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["nominal_init_wall","Initialize wall temperature to nominal operating conditions","Initialize wall temperature to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["T_wall_init","Initial wall temperature","Initial wall temperature","293.15","K",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["operating_condition_2P1","Nominal operating condition","Nominal operating condition","Cooling","",[["Cooling","Heat transfer from Two-Phase Fluid 1 to Two-Phase Fluid 2","Heat transfer from Two-Phase Fluid 1 to Two-Phase Fluid 2"],["Heating","Heat transfer from Two-Phase Fluid 2 to Two-Phase Fluid 1","Heat transfer from Two-Phase Fluid 2 to Two-Phase Fluid 1"]],"Two-Phase Fluid 1","两相流体 1"],\r
["mdot_nominal_2P1","Nominal mass flow rate","Nominal mass flow rate","0.001","kg/s",[],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_p_nominal_2P1","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["pressure_spec_2P1","Pressure specification","Pressure specification","InletPressure","",[["InletPressure","Inlet pressure","Inlet pressure"],["SaturationTemperature","Pressure at specified saturation temperature","Pressure at specified saturation temperature"]],"Two-Phase Fluid 1","两相流体 1"],\r
["p_in_nominal_2P1","Nominal inlet pressure","Nominal inlet pressure","1","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_sat_nominal_2P1","Nominal saturation temperature","Nominal saturation temperature","313.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["inlet_spec_2P1","Inlet condition specification","Inlet condition specification","Enthalpy","",[["Temperature","Temperature","Temperature"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["T_in_nominal_2P1","Nominal inlet temperature","Nominal inlet temperature","333.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_in_nominal_2P1","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","440","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_in_nominal_2P1","Nominal inlet vapor quality","Nominal inlet vapor quality","1","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["capacity_spec_2P1","Heat transfer capacity specification","Heat transfer capacity specification","HeatTransfer","",[["HeatTransfer","Rate of heat transfer","Rate of heat transfer"],["OutletCondition","Outlet condition","Outlet condition"]],"Two-Phase Fluid 1","两相流体 1"],\r
["Q_nominal","Nominal rate of heat transfer","Nominal rate of heat transfer","0.1","kW",[],"Two-Phase Fluid 1","两相流体 1"],\r
["outlet_spec_cool_2P1","Outlet condition specification","Outlet condition specification","Enthalpy","",[["Subcooling","Subcooling","Subcooling"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["outlet_spec_heat_2P1","Outlet condition specification","Outlet condition specification","Enthalpy","",[["Superheating","Superheating","Superheating"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_T_sub_nominal_2P1","Nominal subcooling","Nominal subcooling","5","deltaK",[],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_T_sup_nominal_2P1","Nominal superheating","Nominal superheating","5","deltaK",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_out_nominal_2P1","Nominal outlet specific enthalpy","Nominal outlet specific enthalpy","250","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_out_nominal_2P1","Nominal outlet vapor quality","Nominal outlet vapor quality","0","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["volume_2P1","Two-phase fluid 1 volume","Two-phase fluid 1 volume","0.001","m^3",[],"Two-Phase Fluid 1","两相流体 1"],\r
["nominal_init_2P1","Initialize two-phase fluid 1 to nominal operating conditions","Initialize two-phase fluid 1 to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Two-Phase Fluid 1","两相流体 1"],\r
["energy_spec_2P1","Initial fluid energy specification","Initial fluid energy specification","enthalpy","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Two-Phase Fluid 1","两相流体 1"],\r
["p_init_2P1","Initial two-phase fluid 1 pressure","Initial two-phase fluid 1 pressure","0.101325","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_init_2P1","Initial two-phase fluid 1 temperature","Initial two-phase fluid 1 temperature","293.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_init_2P1","Initial two-phase fluid 1 vapor quality","Initial two-phase fluid 1 vapor quality","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["alpha_init_2P1","Initial two-phase fluid 1 vapor void fraction","Initial two-phase fluid 1 vapor void fraction","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_init_2P1","Initial two-phase fluid 1 specific enthalpy","Initial two-phase fluid 1 specific enthalpy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["u_init_2P1","Initial two-phase fluid 1 specific internal energy","Initial two-phase fluid 1 specific internal energy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["mdot_nominal_2P2","Nominal mass flow rate","Nominal mass flow rate","0.001","kg/s",[],"Two-Phase Fluid 2","两相流体 2"],\r
["delta_p_nominal_2P2","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Two-Phase Fluid 2","两相流体 2"],\r
["pressure_spec_2P2","Pressure specification","Pressure specification","InletPressure","",[["InletPressure","Inlet pressure","Inlet pressure"],["SaturationTemperature","Pressure at specified saturation temperature","Pressure at specified saturation temperature"]],"Two-Phase Fluid 2","两相流体 2"],\r
["p_in_nominal_2P2","Nominal inlet pressure","Nominal inlet pressure","0.1","MPa",[],"Two-Phase Fluid 2","两相流体 2"],\r
["T_sat_nominal_2P2","Nominal saturation temperature","Nominal saturation temperature","243.15","K",[],"Two-Phase Fluid 2","两相流体 2"],\r
["inlet_spec_2P2","Inlet condition specification","Inlet condition specification","Enthalpy","",[["Temperature","Temperature","Temperature"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 2","两相流体 2"],\r
["T_in_nominal_2P2","Nominal inlet temperature","Nominal inlet temperature","237.15","K",[],"Two-Phase Fluid 2","两相流体 2"],\r
["h_in_nominal_2P2","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","230","kJ/kg",[],"Two-Phase Fluid 2","两相流体 2"],\r
["x_in_nominal_2P2","Nominal inlet vapor quality","Nominal inlet vapor quality","0.1","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["volume_2P2","Two-phase fluid 2 volume","Two-phase fluid 2 volume","0.001","m^3",[],"Two-Phase Fluid 2","两相流体 2"],\r
["nominal_init_2P2","Initialize two-phase fluid 2 to nominal operating conditions","Initialize two-phase fluid 2 to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Two-Phase Fluid 2","两相流体 2"],\r
["energy_spec_2P2","Initial fluid energy specification","Initial fluid energy specification","enthalpy","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Two-Phase Fluid 2","两相流体 2"],\r
["p_init_2P2","Initial two-phase fluid 2 pressure","Initial two-phase fluid 2 pressure","0.101325","MPa",[],"Two-Phase Fluid 2","两相流体 2"],\r
["T_init_2P2","Initial two-phase fluid 2 temperature","Initial two-phase fluid 2 temperature","293.15","K",[],"Two-Phase Fluid 2","两相流体 2"],\r
["x_init_2P2","Initial two-phase fluid 2 vapor quality","Initial two-phase fluid 2 vapor quality","0.5","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["alpha_init_2P2","Initial two-phase fluid 2 vapor void fraction","Initial two-phase fluid 2 vapor void fraction","0.5","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["h_init_2P2","Initial two-phase fluid 2 specific enthalpy","Initial two-phase fluid 2 specific enthalpy","1500","kJ/kg",[],"Two-Phase Fluid 2","两相流体 2"],\r
["u_init_2P2","Initial two-phase fluid 2 specific internal energy","Initial two-phase fluid 2 specific internal energy","1500","kJ/kg",[],"Two-Phase Fluid 2","两相流体 2"],\r
["a_liq_2P1","a in Nu = a*Re^b*Pr^c for two-phase fluid 1 liquid","a in Nu = a*Re^b*Pr^c for two-phase fluid 1 liquid","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["a_mix_2P1","a in Nu = a*Re^b*Pr^c for two-phase fluid 1 mixture","a in Nu = a*Re^b*Pr^c for two-phase fluid 1 mixture","0.05","",[],"Correlation Coefficients","关联式系数"],\r
["a_vap_2P1","a in Nu = a*Re^b*Pr^c for two-phase fluid 1 vapor","a in Nu = a*Re^b*Pr^c for two-phase fluid 1 vapor","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_2P1","b in Nu = a*Re^b*Pr^c for two-phase fluid 1","b in Nu = a*Re^b*Pr^c for two-phase fluid 1","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_2P1","c in Nu = a*Re^b*Pr^c for two-phase fluid 1","c in Nu = a*Re^b*Pr^c for two-phase fluid 1","0.33","",[],"Correlation Coefficients","关联式系数"],\r
["a_liq_2P2","a in Nu = a*Re^b*Pr^c for two-phase fluid 2 liquid","a in Nu = a*Re^b*Pr^c for two-phase fluid 2 liquid","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["a_mix_2P2","a in Nu = a*Re^b*Pr^c for two-phase fluid 2 mixture","a in Nu = a*Re^b*Pr^c for two-phase fluid 2 mixture","0.05","",[],"Correlation Coefficients","关联式系数"],\r
["a_vap_2P2","a in Nu = a*Re^b*Pr^c for two-phase fluid 2 vapor","a in Nu = a*Re^b*Pr^c for two-phase fluid 2 vapor","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_2P2","b in Nu = a*Re^b*Pr^c for two-phase fluid 2","b in Nu = a*Re^b*Pr^c for two-phase fluid 2","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_2P2","c in Nu = a*Re^b*Pr^c for two-phase fluid 2","c in Nu = a*Re^b*Pr^c for two-phase fluid 2","0.33","",[],"Correlation Coefficients","关联式系数"]\r
],"states":[],"zh":"系统级换热器 (2P-2P)"},\r
{"name":"Condenser Evaporator (2P-G)","id":"fluids.heat_exchangers.two_phase_fluid_gas.condenser_evaporator_2P_G","path":"Simscape / Fluids / Heat Exchangers / Two-Phase Fluid - Gas","ports":[["A1","two_phase_fluid"],["B1","two_phase_fluid"],["Z","output"],["Q1","output"],["Q2","output"],["A2","gas"],["B2","gas"]],"params":[\r
["flow_arrangement","Flow arrangement","流动布置","Cross","",[["Parallel","Parallel flow","Parallel flow"],["Counter","Counter flow","Counter flow"],["Cross","Cross flow","Cross flow"]],"Configuration","配置"],\r
["cross_flow_arrangement","Cross flow arrangement","交叉流布置","UnmixedUnmixed","",[["MixedMixed","Both fluids mixed","两侧均混合"],["UnmixedUnmixed","Both fluids unmixed","两侧均不混合"],["MixedUnmixed","Two-Phase Fluid 1 mixed & Gas 2 unmixed","Two-Phase Fluid 1 mixed & Gas 2 unmixed"],["UnmixedMixed","Two-Phase Fluid 1 unmixed & Gas 2 mixed","Two-Phase Fluid 1 unmixed & Gas 2 mixed"]],"Configuration","配置"],\r
["R_wall","Wall thermal resistance","壁面热阻","0","K/kW",[],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["tube_num_2P","Number of tubes","管数","25","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_length_2P","Total length of each tube","每根管的总长","1","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_cross_section_2P","Tube cross section","管道截面","Circular","",[["Circular","Circular","Circular"],["Rectangular","Rectangular","Rectangular"],["Annular","Annular","Annular"],["Generic","Generic","通用"]],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_diameter_2P","Tube inner diameter","管内径","0.05","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_width_2P","Tube width","管宽","0.05","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_height_2P","Tube height","管高","0.05","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_inner_diameter_2P","Annulus inner diameter (heat transfer surface)","环隙内径（换热面）","0.05","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_outer_diameter_2P","Annulus outer diameter","环隙外径","0.1","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_flow_area_2P","Cross-sectional area per tube","单管横截面积","0.002","m^2",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_wetted_perimeter_2P","Wetted perimeter of tube cross section for pressure loss","压降计算用管道湿周","0.15","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_heat_perimeter_2P","Perimeter of tube cross section for heat transfer","传热计算用管道截面周长","0.15","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_pressure_loss_spec_2P","Pressure loss model","压降模型","Haaland","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"]],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_loss_coeff_2P","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_local_pressure_loss_spec_2P","Local resistance specification","局部阻力指定方式","AggregateLength","",[["AggregateLength","Aggregate equivalent length","总当量长度"],["LossCoefficient","Local loss coefficient","局部损失系数"]],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_length_add_2P","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_local_loss_coefficient_2P","Total local loss coefficient","总局部损失系数","0.1","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_roughness_pressure_2P","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_Re_lam_pressure_2P","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_Re_tur_pressure_2P","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_shape_factor_generic_2P","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_heat_coeff_spec_2P","Heat transfer coefficient model","换热系数模型","GneilinskiCavalliniZecchin","",[["Colburn","Colburn equation","科尔本方程"],["GneilinskiCavalliniZecchin","Correlation for flow inside tubes","管内流动关联式"]],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_colburn_coeff_liq_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in liquid zone","Coefficients [a, b, c] for a*Re^b*Pr^c in liquid zone","[.023, .8, .33]","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_colburn_coeff_mix_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in mixture zone","Coefficients [a, b, c] for a*Re^b*Pr^c in mixture zone","[.05, .8, .33]","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_colburn_coeff_vap_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in vapor zone","Coefficients [a, b, c] for a*Re^b*Pr^c in vapor zone","[.023, .8, .33]","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_roughness_heat_2P","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_Re_lam_heat_2P","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_Re_tur_heat_2P","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_Nu_lam_generic_2P","Laminar flow Nusselt number","层流努塞尔数","3.66","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["fouling_factor_2P","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Two-Phase Fluid 1","两相流体 1"],\r
["fin_area_2P","Total fin surface area","翅片总表面积","0","m^2",[],"Two-Phase Fluid 1","两相流体 1"],\r
["fin_efficiency_2P","Fin efficiency","翅片效率","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["energy_spec_2P","Initial fluid energy specification","Initial fluid energy specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Two-Phase Fluid 1","两相流体 1"],\r
["p_init_2P","Initial two-phase fluid pressure","Initial two-phase fluid pressure","0.101325","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_init_2P","Initial two-phase fluid temperature","Initial two-phase fluid temperature","293.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_init_2P","Initial two-phase fluid vapor quality","Initial two-phase fluid vapor quality","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["alpha_init_2P","Initial two-phase fluid vapor void fraction","Initial two-phase fluid vapor void fraction","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_init_2P","Initial two-phase fluid specific enthalpy","Initial two-phase fluid specific enthalpy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["u_init_2P","Initial two-phase fluid specific internal energy","Initial two-phase fluid specific internal energy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["flow_geometry_G","Flow geometry","流道几何形式","InsideTubes","",[["InsideTubes","Flow inside one or more tubes","单管或多管内流动"],["AcrossTubeBank","Flow perpendicular to bank of circular tubes","横掠圆管束"],["Generic","Generic","通用"]],"Gas 2","气体 2"],\r
["tube_num_G","Number of tubes","管数","25","",[],"Gas 2","气体 2"],\r
["tube_length_G","Total length of each tube","每根管的总长","1","m",[],"Gas 2","气体 2"],\r
["tube_cross_section_G","Tube cross section","管道截面","Circular","",[["Circular","Circular","Circular"],["Rectangular","Rectangular","Rectangular"],["Annular","Annular","Annular"],["Generic","Generic","通用"]],"Gas 2","气体 2"],\r
["tube_diameter_G","Tube inner diameter","管内径","0.05","m",[],"Gas 2","气体 2"],\r
["tube_width_G","Tube width","管宽","0.05","m",[],"Gas 2","气体 2"],\r
["tube_height_G","Tube height","管高","0.05","m",[],"Gas 2","气体 2"],\r
["tube_inner_diameter_G","Annulus inner diameter (heat transfer surface)","环隙内径（换热面）","0.05","m",[],"Gas 2","气体 2"],\r
["tube_outer_diameter_G","Annulus outer diameter","环隙外径","0.1","m",[],"Gas 2","气体 2"],\r
["tube_flow_area_G","Cross-sectional area per tube","单管横截面积","0.002","m^2",[],"Gas 2","气体 2"],\r
["tube_wetted_perimeter_G","Wetted perimeter of tube cross section for pressure loss","压降计算用管道湿周","0.15","m",[],"Gas 2","气体 2"],\r
["tube_heat_perimeter_G","Perimeter of tube cross section for heat transfer","传热计算用管道截面周长","0.15","m",[],"Gas 2","气体 2"],\r
["tube_pressure_loss_spec_G","Pressure loss model","压降模型","Haaland","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"]],"Gas 2","气体 2"],\r
["tube_loss_coeff_G","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Gas 2","气体 2"],\r
["tube_local_pressure_loss_spec_G","Local resistance specification","局部阻力指定方式","AggregateLength","",[["AggregateLength","Aggregate equivalent length","总当量长度"],["LossCoefficient","Local loss coefficient","局部损失系数"]],"Gas 2","气体 2"],\r
["tube_length_add_G","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Gas 2","气体 2"],\r
["tube_local_loss_coefficient_G","Total local loss coefficient","总局部损失系数","0.1","",[],"Gas 2","气体 2"],\r
["tube_roughness_pressure_G","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Gas 2","气体 2"],\r
["tube_Re_lam_pressure_G","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Gas 2","气体 2"],\r
["tube_Re_tur_pressure_G","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Gas 2","气体 2"],\r
["tube_shape_factor_generic_G","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Gas 2","气体 2"],\r
["tube_heat_coeff_spec_G","Heat transfer coefficient model","换热系数模型","Gneilinski","",[["Colburn","Colburn equation","科尔本方程"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"]],"Gas 2","气体 2"],\r
["tube_colburn_coeff_G","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.023, .8, .33]","",[],"Gas 2","气体 2"],\r
["tube_roughness_heat_G","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Gas 2","气体 2"],\r
["tube_Re_lam_heat_G","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Gas 2","气体 2"],\r
["tube_Re_tur_heat_G","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Gas 2","气体 2"],\r
["tube_Nu_lam_generic_G","Laminar flow Nusselt number","层流努塞尔数","3.66","",[],"Gas 2","气体 2"],\r
["bank_arrangement_G","Tube bank grid arrangement","管束排列方式","Inline","",[["Inline","Inline","顺列"],["Staggered","Staggered","错列"]],"Gas 2","气体 2"],\r
["bank_num_rows_G","Number of tube rows along flow direction","沿流向的管排数","5","",[],"Gas 2","气体 2"],\r
["bank_tubes_per_row_G","Number of tube segments in each tube row","每排管段数","5","",[],"Gas 2","气体 2"],\r
["bank_width_G","Length of each tube segment in a tube row","每排中单根管段长度","1","m",[],"Gas 2","气体 2"],\r
["bank_tube_diameter_G","Tube outer diameter","管外径","0.05","m",[],"Gas 2","气体 2"],\r
["bank_longitudinal_pitch_G","Longitudinal tube pitch (along flow direction)","纵向管间距（沿流向）","0.15","m",[],"Gas 2","气体 2"],\r
["bank_transverse_pitch_G","Transverse tube pitch (perpendicular to flow direction)","横向管间距（垂直于流向）","0.15","m",[],"Gas 2","气体 2"],\r
["bank_pressure_loss_spec_G","Pressure loss model","压降模型","Martin","",[["Euler","Euler number per tube row","每排管的欧拉数"],["Martin","Correlation for flow over tube bank","横掠管束关联式"]],"Gas 2","气体 2"],\r
["bank_euler_G","Euler number per tube row, delta_p/(N*0.5*rho*v^2)","每排管的欧拉数 Δp/(N·0.5ρv²)","10","",[],"Gas 2","气体 2"],\r
["bank_heat_coeff_spec_G","Heat transfer coefficient model","换热系数模型","Martin","",[["Colburn","Colburn equation","科尔本方程"],["Martin","Correlation for flow over tube bank","横掠管束关联式"]],"Gas 2","气体 2"],\r
["bank_colburn_coeff_G","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.27, .63, .36]","",[],"Gas 2","气体 2"],\r
["generic_flow_area_G","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Gas 2","气体 2"],\r
["generic_heat_area_G","Heat transfer surface area without fins","不含翅片的换热面积","2","m^2",[],"Gas 2","气体 2"],\r
["generic_volume_G","Gas volume inside heat exchanger","Gas volume inside heat exchanger","0.05","m^3",[],"Gas 2","气体 2"],\r
["generic_loss_coeff_G","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Gas 2","气体 2"],\r
["generic_colburn_coeff_G","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.023, .8, .33]","",[],"Gas 2","气体 2"],\r
["fouling_factor_G","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Gas 2","气体 2"],\r
["fin_area_G","Total fin surface area","翅片总表面积","0","m^2",[],"Gas 2","气体 2"],\r
["fin_efficiency_G","Fin efficiency","翅片效率","0.5","",[],"Gas 2","气体 2"],\r
["p_init_G","Initial gas pressure","Initial gas pressure","0.101325","MPa",[],"Gas 2","气体 2"],\r
["T_init_G","Initial gas temperature","Initial gas temperature","293.15","K",[],"Gas 2","气体 2"]\r
],"states":[],"zh":"冷凝器与蒸发器 (2P-G)"},\r
{"name":"System-Level Condenser Evaporator (2P-G)","id":"fluids.heat_exchangers.two_phase_fluid_gas.system_level_condenser_evaporator_2P_G","path":"Simscape / Fluids / Heat Exchangers / Two-Phase Fluid - Gas","ports":[["A1","two_phase_fluid"],["B1","two_phase_fluid"],["Q1","output"],["Q2","output"],["A2","gas"],["B2","gas"]],"params":[\r
["flow_arrangement","Flow arrangement at nominal operating conditions","Flow arrangement at nominal operating conditions","Counter","",[["Parallel","Parallel flow - Both fluids flow from A to B","Parallel flow - Both fluids flow from A to B"],["Counter","Counter flow - Two-Phase Fluid 1 flows from A to B, Gas 2 flows from B to A","Counter flow - Two-Phase Fluid 1 flows from A to B, Gas 2 flows from B to A"],["Cross","Cross flow - Both fluids flow from A to B","Cross flow - Both fluids flow from A to B"]],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["nominal_init_wall","Initialize wall temperature to nominal operating conditions","Initialize wall temperature to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["T_wall_init","Initial wall temperature","Initial wall temperature","293.15","K",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["operating_condition_2P","Nominal operating condition","Nominal operating condition","Condenser","",[["Condenser","Condenser - heat transfer from Two-Phase Fluid 1 to Gas 2","Condenser - heat transfer from Two-Phase Fluid 1 to Gas 2"],["Evaporator","Evaporator - heat transfer from Gas 2 to Two-Phase Fluid 1","Evaporator - heat transfer from Gas 2 to Two-Phase Fluid 1"]],"Two-Phase Fluid 1","两相流体 1"],\r
["mdot_nominal_2P","Nominal mass flow rate","Nominal mass flow rate","0.001","kg/s",[],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_p_nominal_2P","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["pressure_spec_cond_2P","Pressure specification","Pressure specification","InletPressure","",[["InletPressure","Inlet pressure","Inlet pressure"],["CondensingTemperature","Saturation pressure at specified condensing temperature","Saturation pressure at specified condensing temperature"]],"Two-Phase Fluid 1","两相流体 1"],\r
["pressure_spec_evap_2P","Pressure specification","Pressure specification","InletPressure","",[["InletPressure","Inlet pressure","Inlet pressure"],["EvaporatingTemperature","Saturation pressure at specified evaporating temperature","Saturation pressure at specified evaporating temperature"]],"Two-Phase Fluid 1","两相流体 1"],\r
["p_in_nominal_2P","Nominal inlet pressure","Nominal inlet pressure","1","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_cond_nominal_2P","Nominal condensing temperature","Nominal condensing temperature","313.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_evap_nominal_2P","Nominal evaporating temperature","Nominal evaporating temperature","243.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["inlet_spec_2P","Inlet condition specification","Inlet condition specification","Enthalpy","",[["Temperature","Temperature","Temperature"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["T_in_nominal_2P","Nominal inlet temperature","Nominal inlet temperature","333.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_in_nominal_2P","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","440","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_in_nominal_2P","Nominal inlet vapor quality","Nominal inlet vapor quality","1","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["capacity_spec_2P","Heat transfer capacity specification","Heat transfer capacity specification","HeatTransfer","",[["HeatTransfer","Rate of heat transfer","Rate of heat transfer"],["OutletCondition","Outlet condition","Outlet condition"]],"Two-Phase Fluid 1","两相流体 1"],\r
["Q_nominal","Nominal rate of heat transfer","Nominal rate of heat transfer","0.1","kW",[],"Two-Phase Fluid 1","两相流体 1"],\r
["outlet_spec_cond_2P","Outlet condition specification","Outlet condition specification","Enthalpy","",[["Subcooling","Subcooling","Subcooling"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["outlet_spec_evap_2P","Outlet condition specification","Outlet condition specification","Enthalpy","",[["Superheating","Superheating","Superheating"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_T_sub_nominal_2P","Nominal subcooling","Nominal subcooling","5","deltaK",[],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_T_sup_nominal_2P","Nominal superheating","Nominal superheating","5","deltaK",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_out_nominal_2P","Nominal outlet specific enthalpy","Nominal outlet specific enthalpy","250","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_out_nominal_2P","Nominal outlet vapor quality","Nominal outlet vapor quality","0","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["volume_2P","Two-phase fluid volume","Two-phase fluid volume","0.001","m^3",[],"Two-Phase Fluid 1","两相流体 1"],\r
["nominal_init_2P","Initialize two-phase fluid to nominal operating conditions","Initialize two-phase fluid to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Two-Phase Fluid 1","两相流体 1"],\r
["energy_spec_2P","Initial fluid energy specification","Initial fluid energy specification","enthalpy","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Two-Phase Fluid 1","两相流体 1"],\r
["p_init_2P","Initial two-phase fluid pressure","Initial two-phase fluid pressure","0.101325","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_init_2P","Initial two-phase fluid temperature","Initial two-phase fluid temperature","293.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_init_2P","Initial two-phase fluid vapor quality","Initial two-phase fluid vapor quality","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["alpha_init_2P","Initial two-phase fluid vapor void fraction","Initial two-phase fluid vapor void fraction","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_init_2P","Initial two-phase fluid specific enthalpy","Initial two-phase fluid specific enthalpy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["u_init_2P","Initial two-phase fluid specific internal energy","Initial two-phase fluid specific internal energy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["mdot_nominal_G","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Gas 2","气体 2"],\r
["delta_p_nominal_G","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Gas 2","气体 2"],\r
["p_in_nominal_G","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Gas 2","气体 2"],\r
["T_in_nominal_G","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Gas 2","气体 2"],\r
["volume_G","Gas volume","Gas volume","0.1","m^3",[],"Gas 2","气体 2"],\r
["nominal_init_G","Initialize gas to nominal operating conditions","Initialize gas to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Gas 2","气体 2"],\r
["p_init_G","Initial gas pressure","Initial gas pressure","0.101325","MPa",[],"Gas 2","气体 2"],\r
["T_init_G","Initial gas temperature","Initial gas temperature","293.15","K",[],"Gas 2","气体 2"],\r
["a_liq_2P","a in Nu = a*Re^b*Pr^c for two-phase fluid liquid","a in Nu = a*Re^b*Pr^c for two-phase fluid liquid","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["a_mix_2P","a in Nu = a*Re^b*Pr^c for two-phase fluid mixture","a in Nu = a*Re^b*Pr^c for two-phase fluid mixture","0.05","",[],"Correlation Coefficients","关联式系数"],\r
["a_vap_2P","a in Nu = a*Re^b*Pr^c for two-phase fluid vapor","a in Nu = a*Re^b*Pr^c for two-phase fluid vapor","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_2P","b in Nu = a*Re^b*Pr^c for two-phase fluid","b in Nu = a*Re^b*Pr^c for two-phase fluid","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_2P","c in Nu = a*Re^b*Pr^c for two-phase fluid","c in Nu = a*Re^b*Pr^c for two-phase fluid","0.33","",[],"Correlation Coefficients","关联式系数"],\r
["a_G","a in Nu = a*Re^b*Pr^c for gas","a in Nu = a*Re^b*Pr^c for gas","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_G","b in Nu = a*Re^b*Pr^c for gas","b in Nu = a*Re^b*Pr^c for gas","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_G","c in Nu = a*Re^b*Pr^c for gas","c in Nu = a*Re^b*Pr^c for gas","0.33","",[],"Correlation Coefficients","关联式系数"]\r
],"states":[],"zh":"系统级冷凝器与蒸发器 (2P-G)"},\r
{"name":"Condenser Evaporator (2P-MA)","id":"fluids.heat_exchangers.two_phase_fluid_moist_air.condenser_evaporator_2P_MA","path":"Simscape / Fluids / Heat Exchangers / Two-Phase Fluid - Moist Air","ports":[["A1","two_phase_fluid"],["Z","output"],["B1","two_phase_fluid"],["Q1","output"],["Q2","output"],["A2","moist_air"],["W","output"],["B2","moist_air"]],"params":[\r
["flow_arrangement","Flow arrangement","流动布置","Cross","",[["Parallel","Parallel flow","Parallel flow"],["Counter","Counter flow","Counter flow"],["Cross","Cross flow","Cross flow"]],"Configuration","配置"],\r
["cross_flow_arrangement","Cross flow arrangement","交叉流布置","UnmixedMixed","",[["MixedMixed","Both fluids mixed","两侧均混合"],["UnmixedUnmixed","Both fluids unmixed","两侧均不混合"],["MixedUnmixed","Two-Phase Fluid 1 mixed & Moist Air Fluid 2 unmixed","Two-Phase Fluid 1 mixed & Moist Air Fluid 2 unmixed"],["UnmixedMixed","Two-Phase Fluid 1 unmixed & Moist Air Fluid 2 mixed","Two-Phase Fluid 1 unmixed & Moist Air Fluid 2 mixed"]],"Configuration","配置"],\r
["R_wall","Wall thermal resistance","壁面热阻","0","K/kW",[],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["tube_num_2P","Number of tubes","管数","25","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_length_2P","Total length of each tube","每根管的总长","1","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_cross_section_2P","Tube cross section","管道截面","Circular","",[["Circular","Circular","Circular"],["Rectangular","Rectangular","Rectangular"],["Annular","Annular","Annular"],["Generic","Generic","通用"]],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_diameter_2P","Tube inner diameter","管内径","0.05","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_width_2P","Tube width","管宽","0.05","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_height_2P","Tube height","管高","0.05","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_inner_diameter_2P","Annulus inner diameter (heat transfer surface)","环隙内径（换热面）","0.05","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_outer_diameter_2P","Annulus outer diameter","环隙外径","0.1","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_flow_area_2P","Cross-sectional area per tube","单管横截面积","0.002","m^2",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_wetted_perimeter_2P","Wetted perimeter of tube cross section for pressure loss","压降计算用管道湿周","0.15","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_heat_perimeter_2P","Perimeter of tube cross section for heat transfer","传热计算用管道截面周长","0.15","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_pressure_loss_spec_2P","Pressure loss model","压降模型","Haaland","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"]],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_loss_coeff_2P","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_local_pressure_loss_spec_2P","Local resistance specification","局部阻力指定方式","AggregateLength","",[["AggregateLength","Aggregate equivalent length","总当量长度"],["LossCoefficient","Local loss coefficient","局部损失系数"]],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_length_add_2P","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_local_loss_coefficient_2P","Total local loss coefficient","总局部损失系数","0.1","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_roughness_pressure_2P","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_Re_lam_pressure_2P","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_Re_tur_pressure_2P","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_shape_factor_generic_2P","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_heat_coeff_spec_2P","Heat transfer coefficient model","换热系数模型","GneilinskiCavalliniZecchin","",[["Colburn","Colburn equation","科尔本方程"],["GneilinskiCavalliniZecchin","Correlation for flow inside tubes","管内流动关联式"]],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_colburn_coeff_liq_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in liquid zone","Coefficients [a, b, c] for a*Re^b*Pr^c in liquid zone","[.023, .8, .33]","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_colburn_coeff_mix_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in mixture zone","Coefficients [a, b, c] for a*Re^b*Pr^c in mixture zone","[.05, .8, .33]","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_colburn_coeff_vap_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in vapor zone","Coefficients [a, b, c] for a*Re^b*Pr^c in vapor zone","[.023, .8, .33]","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_roughness_heat_2P","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_Re_lam_heat_2P","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_Re_tur_heat_2P","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["tube_Nu_lam_generic_2P","Laminar flow Nusselt number","层流努塞尔数","3.66","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["fouling_factor_2P","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Two-Phase Fluid 1","两相流体 1"],\r
["fin_area_2P","Total fin surface area","翅片总表面积","0","m^2",[],"Two-Phase Fluid 1","两相流体 1"],\r
["fin_efficiency_2P","Fin efficiency","翅片效率","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["energy_spec_2P","Initial fluid energy specification","Initial fluid energy specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Two-Phase Fluid 1","两相流体 1"],\r
["p_init_2P","Initial two-phase fluid pressure","Initial two-phase fluid pressure","0.101325","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_init_2P","Initial two-phase fluid temperature","Initial two-phase fluid temperature","293.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_init_2P","Initial two-phase fluid vapor quality","Initial two-phase fluid vapor quality","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["alpha_init_2P","Initial two-phase fluid vapor void fraction","Initial two-phase fluid vapor void fraction","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_init_2P","Initial two-phase fluid specific enthalpy","Initial two-phase fluid specific enthalpy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["u_init_2P","Initial two-phase fluid specific internal energy","Initial two-phase fluid specific internal energy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["flow_geometry_MA","Flow geometry","流道几何形式","AcrossTubeBank","",[["InsideTubes","Flow inside one or more tubes","单管或多管内流动"],["AcrossTubeBank","Flow perpendicular to bank of circular tubes","横掠圆管束"],["Generic","Generic","通用"]],"Moist Air 2","湿空气 2"],\r
["tube_num_MA","Number of tubes","管数","25","",[],"Moist Air 2","湿空气 2"],\r
["tube_length_MA","Total length of each tube","每根管的总长","1","m",[],"Moist Air 2","湿空气 2"],\r
["tube_cross_section_MA","Tube cross section","管道截面","Circular","",[["Circular","Circular","Circular"],["Rectangular","Rectangular","Rectangular"],["Annular","Annular","Annular"],["Generic","Generic","通用"]],"Moist Air 2","湿空气 2"],\r
["tube_diameter_MA","Tube inner diameter","管内径","0.05","m",[],"Moist Air 2","湿空气 2"],\r
["tube_width_MA","Tube width","管宽","0.05","m",[],"Moist Air 2","湿空气 2"],\r
["tube_height_MA","Tube height","管高","0.05","m",[],"Moist Air 2","湿空气 2"],\r
["tube_inner_diameter_MA","Annulus inner diameter (heat transfer surface)","环隙内径（换热面）","0.05","m",[],"Moist Air 2","湿空气 2"],\r
["tube_outer_diameter_MA","Annulus outer diameter","环隙外径","0.1","m",[],"Moist Air 2","湿空气 2"],\r
["tube_flow_area_MA","Cross-sectional area per tube","单管横截面积","0.002","m^2",[],"Moist Air 2","湿空气 2"],\r
["tube_wetted_perimeter_MA","Wetted perimeter of tube cross section for pressure loss","压降计算用管道湿周","0.15","m",[],"Moist Air 2","湿空气 2"],\r
["tube_heat_perimeter_MA","Perimeter of tube cross section for heat transfer","传热计算用管道截面周长","0.15","m",[],"Moist Air 2","湿空气 2"],\r
["tube_pressure_loss_spec_MA","Pressure loss model","压降模型","Haaland","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"]],"Moist Air 2","湿空气 2"],\r
["tube_loss_coeff_MA","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Moist Air 2","湿空气 2"],\r
["tube_local_pressure_loss_spec_MA","Local resistance specification","局部阻力指定方式","AggregateLength","",[["AggregateLength","Aggregate equivalent length","总当量长度"],["LossCoefficient","Local loss coefficient","局部损失系数"]],"Moist Air 2","湿空气 2"],\r
["tube_length_add_MA","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Moist Air 2","湿空气 2"],\r
["tube_local_loss_coefficient_MA","Total local loss coefficient","总局部损失系数","0.1","",[],"Moist Air 2","湿空气 2"],\r
["tube_roughness_pressure_MA","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Moist Air 2","湿空气 2"],\r
["tube_Re_lam_pressure_MA","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Moist Air 2","湿空气 2"],\r
["tube_Re_tur_pressure_MA","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Moist Air 2","湿空气 2"],\r
["tube_shape_factor_generic_MA","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Moist Air 2","湿空气 2"],\r
["tube_heat_coeff_spec_MA","Heat transfer coefficient model","换热系数模型","Gneilinski","",[["Colburn","Colburn equation","科尔本方程"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"]],"Moist Air 2","湿空气 2"],\r
["tube_colburn_coeff_MA","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.023, .8, .33]","",[],"Moist Air 2","湿空气 2"],\r
["tube_roughness_heat_MA","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Moist Air 2","湿空气 2"],\r
["tube_Re_lam_heat_MA","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Moist Air 2","湿空气 2"],\r
["tube_Re_tur_heat_MA","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Moist Air 2","湿空气 2"],\r
["tube_Nu_lam_generic_MA","Laminar flow Nusselt number","层流努塞尔数","3.66","",[],"Moist Air 2","湿空气 2"],\r
["bank_arrangement_MA","Tube bank grid arrangement","管束排列方式","Inline","",[["Inline","Inline","顺列"],["Staggered","Staggered","错列"]],"Moist Air 2","湿空气 2"],\r
["bank_num_rows_MA","Number of tube rows along flow direction","沿流向的管排数","5","",[],"Moist Air 2","湿空气 2"],\r
["bank_tubes_per_row_MA","Number of tube segments in each tube row","每排管段数","5","",[],"Moist Air 2","湿空气 2"],\r
["bank_width_MA","Length of each tube segment in a tube row","每排中单根管段长度","1","m",[],"Moist Air 2","湿空气 2"],\r
["bank_tube_diameter_MA","Tube outer diameter","管外径","0.05","m",[],"Moist Air 2","湿空气 2"],\r
["bank_longitudinal_pitch_MA","Longitudinal tube pitch (along flow direction)","纵向管间距（沿流向）","0.15","m",[],"Moist Air 2","湿空气 2"],\r
["bank_transverse_pitch_MA","Transverse tube pitch (perpendicular to flow direction)","横向管间距（垂直于流向）","0.15","m",[],"Moist Air 2","湿空气 2"],\r
["bank_pressure_loss_spec_MA","Pressure loss model","压降模型","Martin","",[["Euler","Euler number per tube row","每排管的欧拉数"],["Martin","Correlation for flow over tube bank","横掠管束关联式"]],"Moist Air 2","湿空气 2"],\r
["bank_euler_MA","Euler number per tube row, delta_p/(N*0.5*rho*v^2)","每排管的欧拉数 Δp/(N·0.5ρv²)","10","",[],"Moist Air 2","湿空气 2"],\r
["bank_heat_coeff_spec_MA","Heat transfer coefficient model","换热系数模型","Martin","",[["Colburn","Colburn equation","科尔本方程"],["Martin","Correlation for flow over tube bank","横掠管束关联式"]],"Moist Air 2","湿空气 2"],\r
["bank_colburn_coeff_MA","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.27, .63, .36]","",[],"Moist Air 2","湿空气 2"],\r
["generic_flow_area_MA","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Moist Air 2","湿空气 2"],\r
["generic_heat_area_MA","Heat transfer surface area without fins","不含翅片的换热面积","2","m^2",[],"Moist Air 2","湿空气 2"],\r
["generic_volume_MA","Moist air volume inside heat exchanger","换热器内湿空气体积","0.05","m^3",[],"Moist Air 2","湿空气 2"],\r
["generic_loss_coeff_MA","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Moist Air 2","湿空气 2"],\r
["generic_colburn_coeff_MA","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.023, .8, .33]","",[],"Moist Air 2","湿空气 2"],\r
["fouling_factor_MA","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Moist Air 2","湿空气 2"],\r
["fin_area_MA","Total fin surface area","翅片总表面积","0","m^2",[],"Moist Air 2","湿空气 2"],\r
["fin_efficiency_MA","Fin efficiency","翅片效率","0.5","",[],"Moist Air 2","湿空气 2"],\r
["p_init_MA","Initial moist air pressure","湿空气初始压力","0.101325","MPa",[],"Moist Air 2","湿空气 2"],\r
["T_init_MA","Initial moist air temperature","湿空气初始温度","293.15","K",[],"Moist Air 2","湿空气 2"],\r
["humidity_spec_MA","Initial humidity specification","初始湿度指定方式","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["RH_init_MA","Initial moist air relative humidity","湿空气初始相对湿度","0.5","",[],"Moist Air 2","湿空气 2"],\r
["x_w_init_MA","Initial moist air specific humidity","湿空气初始比湿","0.01","",[],"Moist Air 2","湿空气 2"],\r
["y_w_init_MA","Initial moist air water vapor mole fraction","湿空气初始水蒸气摩尔分数","0.01","",[],"Moist Air 2","湿空气 2"],\r
["HR_init_MA","Initial moist air humidity ratio","湿空气初始含湿比","0.01","",[],"Moist Air 2","湿空气 2"],\r
["Tw_init_MA","Initial moist air wet-bulb temperature","湿空气初始湿球温度","287","K",[],"Moist Air 2","湿空气 2"],\r
["trace_gas_spec_MA","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 2","湿空气 2"],\r
["x_g_init_MA","Initial moist air trace gas mass fraction","湿空气初始微量气体质量分数","0.001","",[],"Moist Air 2","湿空气 2"],\r
["y_g_init_MA","Initial moist air trace gas mole fraction","湿空气初始微量气体摩尔分数","0.001","",[],"Moist Air 2","湿空气 2"],\r
["r_d_init_MA","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Moist Air 2","湿空气 2"],\r
["RH_ws_MA","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Moist Air 2","湿空气 2"],\r
["time_constant_cond_MA","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["time_constant_evap_MA","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["fraction_entrained_MA","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Moist Air 2","湿空气 2"]\r
],"states":[],"zh":"冷凝器与蒸发器 (2P-MA)"},\r
{"name":"System-Level Condenser Evaporator (2P-MA)","id":"fluids.heat_exchangers.two_phase_fluid_moist_air.system_level_condenser_evaporator_2P_MA","path":"Simscape / Fluids / Heat Exchangers / Two-Phase Fluid - Moist Air","ports":[["A1","two_phase_fluid"],["B1","two_phase_fluid"],["Q1","output"],["Q2","output"],["W","output"],["A2","moist_air"],["B2","moist_air"]],"params":[\r
["flow_arrangement","Flow arrangement at nominal operating condition","Flow arrangement at nominal operating condition","Counter","",[["Parallel","Parallel flow - Both fluids flow from A to B","Parallel flow - Both fluids flow from A to B"],["Counter","Counter flow - Two-Phase Fluid 1 flows from A to B, Moist Air 2 flows from B to A","Counter flow - Two-Phase Fluid 1 flows from A to B, Moist Air 2 flows from B to A"],["Cross","Cross flow - Both fluids flow from A to B","Cross flow - Both fluids flow from A to B"]],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["nominal_init_wall","Initialize wall temperature to nominal operating conditions","Initialize wall temperature to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["T_wall_init","Initial wall temperature","Initial wall temperature","293.15","K",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["operating_condition_2P","Nominal operating condition","Nominal operating condition","Condenser","",[["Condenser","Condenser - heat transfer from Two-Phase Fluid 1 to Moist Air 2","Condenser - heat transfer from Two-Phase Fluid 1 to Moist Air 2"],["Evaporator","Evaporator - heat transfer from Moist Air 2 to Two-Phase Fluid 1","Evaporator - heat transfer from Moist Air 2 to Two-Phase Fluid 1"]],"Two-Phase Fluid 1","两相流体 1"],\r
["mdot_nominal_2P","Nominal mass flow rate","Nominal mass flow rate","0.001","kg/s",[],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_p_nominal_2P","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["pressure_spec_cond_2P","Pressure specification","Pressure specification","InletPressure","",[["InletPressure","Inlet pressure","Inlet pressure"],["CondensingTemperature","Saturation pressure at specified condensing temperature","Saturation pressure at specified condensing temperature"]],"Two-Phase Fluid 1","两相流体 1"],\r
["pressure_spec_evap_2P","Pressure specification","Pressure specification","InletPressure","",[["InletPressure","Inlet pressure","Inlet pressure"],["EvaporatingTemperature","Saturation pressure at specified evaporating temperature","Saturation pressure at specified evaporating temperature"]],"Two-Phase Fluid 1","两相流体 1"],\r
["p_in_nominal_2P","Nominal inlet pressure","Nominal inlet pressure","1","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_cond_nominal_2P","Nominal condensing temperature","Nominal condensing temperature","313.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_evap_nominal_2P","Nominal evaporating temperature","Nominal evaporating temperature","243.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["inlet_spec_2P","Inlet condition specification","Inlet condition specification","Enthalpy","",[["Temperature","Temperature","Temperature"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["T_in_nominal_2P","Nominal inlet temperature","Nominal inlet temperature","333.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_in_nominal_2P","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","440","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_in_nominal_2P","Nominal inlet vapor quality","Nominal inlet vapor quality","1","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["capacity_spec_2P","Heat transfer capacity specification","Heat transfer capacity specification","HeatTransfer","",[["HeatTransfer","Rate of heat transfer","Rate of heat transfer"],["OutletCondition","Outlet condition","Outlet condition"]],"Two-Phase Fluid 1","两相流体 1"],\r
["Q_nominal","Nominal rate of heat transfer","Nominal rate of heat transfer","0.1","kW",[],"Two-Phase Fluid 1","两相流体 1"],\r
["outlet_spec_cond_2P","Outlet condition specification","Outlet condition specification","Enthalpy","",[["Subcooling","Subcooling","Subcooling"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["outlet_spec_evap_2P","Outlet condition specification","Outlet condition specification","Enthalpy","",[["Superheating","Superheating","Superheating"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_T_sub_nominal_2P","Nominal subcooling","Nominal subcooling","5","deltaK",[],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_T_sup_nominal_2P","Nominal superheating","Nominal superheating","5","deltaK",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_out_nominal_2P","Nominal outlet specific enthalpy","Nominal outlet specific enthalpy","250","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_out_nominal_2P","Nominal outlet vapor quality","Nominal outlet vapor quality","0","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["volume_2P","Two-phase fluid volume","Two-phase fluid volume","0.001","m^3",[],"Two-Phase Fluid 1","两相流体 1"],\r
["nominal_init_2P","Initialize two-phase fluid to nominal operating conditions","Initialize two-phase fluid to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Two-Phase Fluid 1","两相流体 1"],\r
["energy_spec_2P","Initial fluid energy specification","Initial fluid energy specification","enthalpy","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Two-Phase Fluid 1","两相流体 1"],\r
["p_init_2P","Initial two-phase fluid pressure","Initial two-phase fluid pressure","0.101325","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_init_2P","Initial two-phase fluid temperature","Initial two-phase fluid temperature","293.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_init_2P","Initial two-phase fluid vapor quality","Initial two-phase fluid vapor quality","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["alpha_init_2P","Initial two-phase fluid vapor void fraction","Initial two-phase fluid vapor void fraction","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_init_2P","Initial two-phase fluid specific enthalpy","Initial two-phase fluid specific enthalpy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["u_init_2P","Initial two-phase fluid specific internal energy","Initial two-phase fluid specific internal energy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["mdot_nominal_MA","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Moist Air 2","湿空气 2"],\r
["delta_p_nominal_MA","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Moist Air 2","湿空气 2"],\r
["p_in_nominal_MA","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Moist Air 2","湿空气 2"],\r
["T_in_nominal_MA","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Moist Air 2","湿空气 2"],\r
["inlet_humidity_spec_MA","Inlet humidity specification","Inlet humidity specification","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["RH_in_nominal_MA","Nominal inlet relative humidity","Nominal inlet relative humidity","0.5","",[],"Moist Air 2","湿空气 2"],\r
["x_w_in_nominal_MA","Nominal inlet specific humidity","Nominal inlet specific humidity","0.01","",[],"Moist Air 2","湿空气 2"],\r
["y_w_in_nominal_MA","Nominal inlet water vapor mole fraction","Nominal inlet water vapor mole fraction","0.01","",[],"Moist Air 2","湿空气 2"],\r
["HR_in_nominal_MA","Nominal inlet humidity ratio","Nominal inlet humidity ratio","0.01","",[],"Moist Air 2","湿空气 2"],\r
["Tw_in_nominal_MA","Nominal inlet wet-bulb temperature","Nominal inlet wet-bulb temperature","287","K",[],"Moist Air 2","湿空气 2"],\r
["inlet_trace_gas_spec_MA","Inlet trace gas specification","Inlet trace gas specification","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 2","湿空气 2"],\r
["x_g_in_nominal_MA","Nominal inlet trace gas mass fraction","Nominal inlet trace gas mass fraction","0.001","",[],"Moist Air 2","湿空气 2"],\r
["y_g_in_nominal_MA","Nominal inlet trace gas mole fraction","Nominal inlet trace gas mole fraction","0.001","",[],"Moist Air 2","湿空气 2"],\r
["volume_MA","Moist air volume","Moist air volume","0.1","m^3",[],"Moist Air 2","湿空气 2"],\r
["nominal_init_MA","Initialize moist air to nominal operating conditions","Initialize moist air to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Moist Air 2","湿空气 2"],\r
["p_init_MA","Initial moist air pressure","湿空气初始压力","0.101325","MPa",[],"Moist Air 2","湿空气 2"],\r
["T_init_MA","Initial moist air temperature","湿空气初始温度","293.15","K",[],"Moist Air 2","湿空气 2"],\r
["humidity_spec_MA","Initial humidity specification","初始湿度指定方式","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Moist Air 2","湿空气 2"],\r
["RH_init_MA","Initial moist air relative humidity","湿空气初始相对湿度","0.5","",[],"Moist Air 2","湿空气 2"],\r
["x_w_init_MA","Initial moist air specific humidity","湿空气初始比湿","0.01","",[],"Moist Air 2","湿空气 2"],\r
["y_w_init_MA","Initial moist air water vapor mole fraction","湿空气初始水蒸气摩尔分数","0.01","",[],"Moist Air 2","湿空气 2"],\r
["HR_init_MA","Initial moist air humidity ratio","湿空气初始含湿比","0.01","",[],"Moist Air 2","湿空气 2"],\r
["Tw_init_MA","Initial moist air wet-bulb temperature","湿空气初始湿球温度","287","K",[],"Moist Air 2","湿空气 2"],\r
["trace_gas_spec_MA","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Moist Air 2","湿空气 2"],\r
["x_g_init_MA","Initial moist air trace gas mass fraction","湿空气初始微量气体质量分数","0.001","",[],"Moist Air 2","湿空气 2"],\r
["y_g_init_MA","Initial moist air trace gas mole fraction","湿空气初始微量气体摩尔分数","0.001","",[],"Moist Air 2","湿空气 2"],\r
["r_d_init_MA","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Moist Air 2","湿空气 2"],\r
["RH_ws_MA","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Moist Air 2","湿空气 2"],\r
["time_constant_cond_MA","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["time_constant_evap_MA","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Moist Air 2","湿空气 2"],\r
["fraction_entrained_MA","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Moist Air 2","湿空气 2"],\r
["a_liq_2P","a in Nu = a*Re^b*Pr^c for two-phase fluid liquid","a in Nu = a*Re^b*Pr^c for two-phase fluid liquid","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["a_mix_2P","a in Nu = a*Re^b*Pr^c for two-phase fluid mixture","a in Nu = a*Re^b*Pr^c for two-phase fluid mixture","0.05","",[],"Correlation Coefficients","关联式系数"],\r
["a_vap_2P","a in Nu = a*Re^b*Pr^c for two-phase fluid vapor","a in Nu = a*Re^b*Pr^c for two-phase fluid vapor","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_2P","b in Nu = a*Re^b*Pr^c for two-phase fluid","b in Nu = a*Re^b*Pr^c for two-phase fluid","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_2P","c in Nu = a*Re^b*Pr^c for two-phase fluid","c in Nu = a*Re^b*Pr^c for two-phase fluid","0.33","",[],"Correlation Coefficients","关联式系数"],\r
["a_MA","a in Nu = a*Re^b*Pr^c for moist air","a in Nu = a*Re^b*Pr^c for moist air","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_MA","b in Nu = a*Re^b*Pr^c for moist air","b in Nu = a*Re^b*Pr^c for moist air","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_MA","c in Nu = a*Re^b*Pr^c for moist air","c in Nu = a*Re^b*Pr^c for moist air","0.33","",[],"Correlation Coefficients","关联式系数"]\r
],"states":[],"zh":"系统级冷凝器与蒸发器 (2P-MA)"},\r
{"name":"Condenser Evaporator (TL-2P)","id":"fluids.heat_exchangers.two_phase_fluid_thermal_liquid.condenser_evaporator_TL_2P","path":"Simscape / Fluids / Heat Exchangers / Two-Phase Fluid - Thermal Liquid","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["Q2","output"],["Z","output"],["A2","two_phase_fluid"],["B2","two_phase_fluid"]],"params":[\r
["flow_arrangement","Flow arrangement","流动布置","Cross","",[["Parallel","Parallel flow","Parallel flow"],["Counter","Counter flow","Counter flow"],["Cross","Cross flow","Cross flow"]],"Configuration","配置"],\r
["cross_flow_arrangement","Cross flow arrangement","交叉流布置","UnmixedUnmixed","",[["MixedMixed","Both fluids mixed","两侧均混合"],["UnmixedUnmixed","Both fluids unmixed","两侧均不混合"],["MixedUnmixed","Thermal Liquid 1 mixed & Two-Phase Fluid 2 unmixed","Thermal Liquid 1 mixed & Two-Phase Fluid 2 unmixed"],["UnmixedMixed","Thermal Liquid 1 unmixed & Two-Phase Fluid 2 mixed","Thermal Liquid 1 unmixed & Two-Phase Fluid 2 mixed"]],"Configuration","配置"],\r
["R_wall","Wall thermal resistance","壁面热阻","0","K/kW",[],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["flow_geometry_TL","Flow geometry","流道几何形式","InsideTubes","",[["InsideTubes","Flow inside one or more tubes","单管或多管内流动"],["AcrossTubeBank","Flow perpendicular to bank of circular tubes","横掠圆管束"],["Generic","Generic","通用"]],"Thermal Liquid 1","热液体 1"],\r
["tube_num_TL","Number of tubes","管数","25","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_length_TL","Total length of each tube","每根管的总长","1","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_cross_section_TL","Tube cross section","管道截面","Circular","",[["Circular","Circular","Circular"],["Rectangular","Rectangular","Rectangular"],["Annular","Annular","Annular"],["Generic","Generic","通用"]],"Thermal Liquid 1","热液体 1"],\r
["tube_diameter_TL","Tube inner diameter","管内径","0.05","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_width_TL","Tube width","管宽","0.05","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_height_TL","Tube height","管高","0.05","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_inner_diameter_TL","Annulus inner diameter (heat transfer surface)","环隙内径（换热面）","0.05","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_outer_diameter_TL","Annulus outer diameter","环隙外径","0.1","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_flow_area_TL","Cross-sectional area per tube","单管横截面积","0.002","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["tube_wetted_perimeter_TL","Wetted perimeter of tube cross section for pressure loss","压降计算用管道湿周","0.15","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_heat_perimeter_TL","Perimeter of tube cross section for heat transfer","传热计算用管道截面周长","0.15","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_pressure_loss_spec_TL","Pressure loss model","压降模型","Haaland","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"]],"Thermal Liquid 1","热液体 1"],\r
["tube_loss_coeff_TL","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_local_pressure_loss_spec_TL","Local resistance specification","局部阻力指定方式","AggregateLength","",[["AggregateLength","Aggregate equivalent length","总当量长度"],["LossCoefficient","Local loss coefficient","局部损失系数"]],"Thermal Liquid 1","热液体 1"],\r
["tube_length_add_TL","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_local_loss_coefficient_TL","Total local loss coefficient","总局部损失系数","0.1","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_roughness_pressure_TL","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_Re_lam_pressure_TL","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_Re_tur_pressure_TL","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_shape_factor_generic_TL","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_heat_coeff_spec_TL","Heat transfer coefficient model","换热系数模型","Gneilinski","",[["Colburn","Colburn equation","科尔本方程"],["Gneilinski","Correlation for flow inside tubes","管内流动关联式"]],"Thermal Liquid 1","热液体 1"],\r
["tube_colburn_coeff_TL","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.023, .8, .33]","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_roughness_heat_TL","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Thermal Liquid 1","热液体 1"],\r
["tube_Re_lam_heat_TL","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_Re_tur_heat_TL","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Thermal Liquid 1","热液体 1"],\r
["tube_Nu_lam_generic_TL","Laminar flow Nusselt number","层流努塞尔数","3.66","",[],"Thermal Liquid 1","热液体 1"],\r
["bank_arrangement_TL","Tube bank grid arrangement","管束排列方式","Inline","",[["Inline","Inline","顺列"],["Staggered","Staggered","错列"]],"Thermal Liquid 1","热液体 1"],\r
["bank_num_rows_TL","Number of tube rows along flow direction","沿流向的管排数","5","",[],"Thermal Liquid 1","热液体 1"],\r
["bank_tubes_per_row_TL","Number of tube segments in each tube row","每排管段数","5","",[],"Thermal Liquid 1","热液体 1"],\r
["bank_width_TL","Length of each tube segment in a tube row","每排中单根管段长度","1","m",[],"Thermal Liquid 1","热液体 1"],\r
["bank_tube_diameter_TL","Tube outer diameter","管外径","0.05","m",[],"Thermal Liquid 1","热液体 1"],\r
["bank_longitudinal_pitch_TL","Longitudinal tube pitch (along flow direction)","纵向管间距（沿流向）","0.15","m",[],"Thermal Liquid 1","热液体 1"],\r
["bank_transverse_pitch_TL","Transverse tube pitch (perpendicular to flow direction)","横向管间距（垂直于流向）","0.15","m",[],"Thermal Liquid 1","热液体 1"],\r
["bank_pressure_loss_spec_TL","Pressure loss model","压降模型","Martin","",[["Euler","Euler number per tube row","每排管的欧拉数"],["Martin","Correlation for flow over tube bank","横掠管束关联式"]],"Thermal Liquid 1","热液体 1"],\r
["bank_euler_TL","Euler number per tube row, delta_p/(N*0.5*rho*v^2)","每排管的欧拉数 Δp/(N·0.5ρv²)","10","",[],"Thermal Liquid 1","热液体 1"],\r
["bank_heat_coeff_spec_TL","Heat transfer coefficient model","换热系数模型","Martin","",[["Colburn","Colburn equation","科尔本方程"],["Martin","Correlation for flow over tube bank","横掠管束关联式"]],"Thermal Liquid 1","热液体 1"],\r
["bank_colburn_coeff_TL","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.27, .63, .36]","",[],"Thermal Liquid 1","热液体 1"],\r
["generic_flow_area_TL","Minimum free-flow area","最小流通面积","0.01","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["generic_heat_area_TL","Heat transfer surface area without fins","不含翅片的换热面积","2","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["generic_volume_TL","Thermal liquid volume inside heat exchanger","换热器内热液体体积","0.05","m^3",[],"Thermal Liquid 1","热液体 1"],\r
["generic_loss_coeff_TL","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Thermal Liquid 1","热液体 1"],\r
["generic_colburn_coeff_TL","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.023, .8, .33]","",[],"Thermal Liquid 1","热液体 1"],\r
["fouling_factor_TL","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Thermal Liquid 1","热液体 1"],\r
["fin_area_TL","Total fin surface area","翅片总表面积","0","m^2",[],"Thermal Liquid 1","热液体 1"],\r
["fin_efficiency_TL","Fin efficiency","翅片效率","0.5","",[],"Thermal Liquid 1","热液体 1"],\r
["p_init_TL","Initial thermal liquid pressure","热液体初始压力","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_init_TL","Initial thermal liquid temperature","热液体初始温度","293.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["tube_num_2P","Number of tubes","管数","25","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_length_2P","Total length of each tube","每根管的总长","1","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_cross_section_2P","Tube cross section","管道截面","Circular","",[["Circular","Circular","Circular"],["Rectangular","Rectangular","Rectangular"],["Annular","Annular","Annular"],["Generic","Generic","通用"]],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_diameter_2P","Tube inner diameter","管内径","0.05","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_width_2P","Tube width","管宽","0.05","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_height_2P","Tube height","管高","0.05","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_inner_diameter_2P","Annulus inner diameter (heat transfer surface)","环隙内径（换热面）","0.05","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_outer_diameter_2P","Annulus outer diameter","环隙外径","0.1","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_flow_area_2P","Cross-sectional area per tube","单管横截面积","0.002","m^2",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_wetted_perimeter_2P","Wetted perimeter of tube cross section for pressure loss","压降计算用管道湿周","0.15","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_heat_perimeter_2P","Perimeter of tube cross section for heat transfer","传热计算用管道截面周长","0.15","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_pressure_loss_spec_2P","Pressure loss model","压降模型","Haaland","",[["LossCoeff","Pressure loss coefficient","压降系数"],["Haaland","Correlation for flow inside tubes","管内流动关联式"]],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_loss_coeff_2P","Pressure loss coefficient, delta_p/(0.5*rho*v^2)","压降系数 Δp/(0.5ρv²)","10","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_local_pressure_loss_spec_2P","Local resistance specification","局部阻力指定方式","AggregateLength","",[["AggregateLength","Aggregate equivalent length","总当量长度"],["LossCoefficient","Local loss coefficient","局部损失系数"]],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_length_add_2P","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_local_loss_coefficient_2P","Total local loss coefficient","总局部损失系数","0.1","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_roughness_pressure_2P","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_Re_lam_pressure_2P","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_Re_tur_pressure_2P","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_shape_factor_generic_2P","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_heat_coeff_spec_2P","Heat transfer coefficient model","换热系数模型","GneilinskiCavalliniZecchin","",[["Colburn","Colburn equation","科尔本方程"],["GneilinskiCavalliniZecchin","Correlation for flow inside tubes","管内流动关联式"]],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_colburn_coeff_liq_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in liquid zone","Coefficients [a, b, c] for a*Re^b*Pr^c in liquid zone","[.023, .8, .33]","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_colburn_coeff_mix_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in mixture zone","Coefficients [a, b, c] for a*Re^b*Pr^c in mixture zone","[.05, .8, .33]","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_colburn_coeff_vap_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in vapor zone","Coefficients [a, b, c] for a*Re^b*Pr^c in vapor zone","[.023, .8, .33]","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_roughness_heat_2P","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_Re_lam_heat_2P","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_Re_tur_heat_2P","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["tube_Nu_lam_generic_2P","Laminar flow Nusselt number","层流努塞尔数","3.66","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["fouling_factor_2P","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Two-Phase Fluid 2","两相流体 2"],\r
["fin_area_2P","Total fin surface area","翅片总表面积","0","m^2",[],"Two-Phase Fluid 2","两相流体 2"],\r
["fin_efficiency_2P","Fin efficiency","翅片效率","0.5","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["energy_spec_2P","Initial fluid energy specification","Initial fluid energy specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Two-Phase Fluid 2","两相流体 2"],\r
["p_init_2P","Initial two-phase fluid pressure","Initial two-phase fluid pressure","0.101325","MPa",[],"Two-Phase Fluid 2","两相流体 2"],\r
["T_init_2P","Initial two-phase fluid temperature","Initial two-phase fluid temperature","293.15","K",[],"Two-Phase Fluid 2","两相流体 2"],\r
["x_init_2P","Initial two-phase fluid vapor quality","Initial two-phase fluid vapor quality","0.5","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["alpha_init_2P","Initial two-phase fluid vapor void fraction","Initial two-phase fluid vapor void fraction","0.5","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["h_init_2P","Initial two-phase fluid specific enthalpy","Initial two-phase fluid specific enthalpy","1500","kJ/kg",[],"Two-Phase Fluid 2","两相流体 2"],\r
["u_init_2P","Initial two-phase fluid specific internal energy","Initial two-phase fluid specific internal energy","1500","kJ/kg",[],"Two-Phase Fluid 2","两相流体 2"]\r
],"states":[],"zh":"冷凝器与蒸发器 (TL-2P)"},\r
{"name":"Plate Condenser Evaporator (TL-2P)","id":"fluids.heat_exchangers.two_phase_fluid_thermal_liquid.plate_condenser_evaporator_TL_2P","path":"Simscape / Fluids / Heat Exchangers / Two-Phase Fluid - Thermal Liquid","ports":[["A1","thermal_liquid"],["B1","thermal_liquid"],["Q1","output"],["Q2","output"],["Z","output"],["A2","two_phase_fluid"],["B2","two_phase_fluid"]],"params":[\r
["flow_arrangement","Flow arrangement","流动布置","Counter","",[["Parallel","Parallel flow","Parallel flow"],["Counter","Counter flow","Counter flow"]],"Configuration","配置"],\r
["plate_num","Number of plates","Number of plates","25","",[],"Configuration","配置"],\r
["plate_length","Plate length","Plate length","1","m",[],"Configuration","配置"],\r
["plate_width","Plate width","Plate width","0.5","m",[],"Configuration","配置"],\r
["plate_spacing","Spacing between plates","Spacing between plates","5e-3","m",[],"Configuration","配置"],\r
["plate_corrugation_spec","Corrugation pattern specification","Corrugation pattern specification","EnlargementFactor","",[["EnlargementFactor","Surface area enlargement factor","Surface area enlargement factor"],["ChevronGeometry","Chevron geometry","Chevron geometry"]],"Configuration","配置"],\r
["plate_enlargement_factor","Surface area enlargement factor","Surface area enlargement factor","1.17","",[],"Configuration","配置"],\r
["plate_chevron_angle","Corrugation chevron angle","Corrugation chevron angle","60","deg",[],"Configuration","配置"],\r
["plate_depth_pitch_ratio","Corrugation depth to pitch ratio","Corrugation depth to pitch ratio","0.28","",[],"Configuration","配置"],\r
["plate_thermal_resistance","Plate thermal resistance","Plate thermal resistance","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["plate_thermal_mass","Enable plate thermal mass","Enable plate thermal mass","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["plate_thickness","Plate thickness","Plate thickness","5e-4","m",[],"Configuration","配置"],\r
["plate_thermal_conductivity","Plate thermal conductivity","Plate thermal conductivity","15","W/(K*m)",[],"Configuration","配置"],\r
["plate_density","Plate density","Plate density","7800","kg/m^3",[],"Configuration","配置"],\r
["plate_specific_heat","Plate specific heat","Plate specific heat","490","J/(K*kg)",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["plate_pressure_loss_spec_TL","Pressure loss model","压降模型","Martin","",[["FrictionFactor","Friction Factor","Friction Factor"],["Martin","Correlation for flow between corrugated plates","Correlation for flow between corrugated plates"]],"Thermal Liquid 1","热液体 1"],\r
["plate_friction_factor_TL","Darcy friction factor for flow between corrugated plates","Darcy friction factor for flow between corrugated plates","1.7","",[],"Thermal Liquid 1","热液体 1"],\r
["plate_manifold_loss_coeff_TL","Loss coefficient for inlet and outlet manifolds and ports","Loss coefficient for inlet and outlet manifolds and ports","1.5","",[],"Thermal Liquid 1","热液体 1"],\r
["plate_heat_coeff_spec_TL","Heat transfer coefficient model","换热系数模型","Martin","",[["Colburn","Colburn equation","科尔本方程"],["Martin","Correlation for flow between corrugated plates","Correlation for flow between corrugated plates"]],"Thermal Liquid 1","热液体 1"],\r
["plate_colburn_coeff_TL","Coefficients [a, b, c] for a*Re^b*Pr^c","a·Re^b·Pr^c 的系数 [a, b, c]","[.141, .748, .333]","",[],"Thermal Liquid 1","热液体 1"],\r
["plate_martin_coeff_TL","Coefficients for Martin correlation","Coefficients for Martin correlation","[.122, .374, .333]","",[],"Thermal Liquid 1","热液体 1"],\r
["fouling_factor_TL","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Thermal Liquid 1","热液体 1"],\r
["p_init_TL","Initial thermal liquid pressure","热液体初始压力","0.101325","MPa",[],"Thermal Liquid 1","热液体 1"],\r
["T_init_TL","Initial thermal liquid temperature","热液体初始温度","293.15","K",[],"Thermal Liquid 1","热液体 1"],\r
["plate_pressure_loss_spec_2P","Pressure loss model","压降模型","Martin","",[["FrictionFactor","Friction Factor","Friction Factor"],["Martin","Correlation for flow between corrugated plates","Correlation for flow between corrugated plates"]],"Two-Phase Fluid 2","两相流体 2"],\r
["plate_friction_factor_2P","Darcy friction factor for flow between corrugated plates","Darcy friction factor for flow between corrugated plates","1.7","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["plate_manifold_loss_coeff_2P","Loss coefficient for inlet and outlet manifolds and ports","Loss coefficient for inlet and outlet manifolds and ports","1.5","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["plate_heat_coeff_spec_2P","Heat transfer coefficient model","换热系数模型","MartinLongo","",[["Colburn","Colburn equation","科尔本方程"],["MartinLongo","Correlation for flow between corrugated plates","Correlation for flow between corrugated plates"]],"Two-Phase Fluid 2","两相流体 2"],\r
["plate_colburn_coeff_liq_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in liquid zone","Coefficients [a, b, c] for a*Re^b*Pr^c in liquid zone","[.141, .748, .333]","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["plate_colburn_coeff_mix_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in mixture zone","Coefficients [a, b, c] for a*Re^b*Pr^c in mixture zone","[1.875, .445, .333]","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["plate_colburn_coeff_vap_2P","Coefficients [a, b, c] for a*Re^b*Pr^c in vapor zone","Coefficients [a, b, c] for a*Re^b*Pr^c in vapor zone","[.141, .748, .333]","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["plate_martin_longo_coeff_liq_2P","Coefficients for Martin correlation in liquid zone","Coefficients for Martin correlation in liquid zone","[.122, .374, .333]","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["plate_martin_longo_coeff_mix_2P","Coefficients for Longo correlation in mixture zone","Coefficients for Longo correlation in mixture zone","[1.875, .445, .333]","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["plate_martin_longo_coeff_vap_2P","Coefficients for Martin correlation in vapor zone","Coefficients for Martin correlation in vapor zone","[.122, .374, .333]","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["fouling_factor_2P","Fouling factor","污垢热阻系数","0.1","K*m^2/kW",[],"Two-Phase Fluid 2","两相流体 2"],\r
["energy_spec_2P","Initial fluid energy specification","Initial fluid energy specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Two-Phase Fluid 2","两相流体 2"],\r
["p_init_2P","Initial two-phase fluid pressure","Initial two-phase fluid pressure","0.101325","MPa",[],"Two-Phase Fluid 2","两相流体 2"],\r
["T_init_2P","Initial two-phase fluid temperature","Initial two-phase fluid temperature","293.15","K",[],"Two-Phase Fluid 2","两相流体 2"],\r
["x_init_2P","Initial two-phase fluid vapor quality","Initial two-phase fluid vapor quality","0.5","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["alpha_init_2P","Initial two-phase fluid vapor void fraction","Initial two-phase fluid vapor void fraction","0.5","",[],"Two-Phase Fluid 2","两相流体 2"],\r
["h_init_2P","Initial two-phase fluid specific enthalpy","Initial two-phase fluid specific enthalpy","1500","kJ/kg",[],"Two-Phase Fluid 2","两相流体 2"],\r
["u_init_2P","Initial two-phase fluid specific internal energy","Initial two-phase fluid specific internal energy","1500","kJ/kg",[],"Two-Phase Fluid 2","两相流体 2"]\r
],"states":[],"zh":"板式冷凝器与蒸发器 (TL-2P)"},\r
{"name":"System-Level Condenser Evaporator (2P-TL)","id":"fluids.heat_exchangers.two_phase_fluid_thermal_liquid.system_level_condenser_evaporator_2P_TL","path":"Simscape / Fluids / Heat Exchangers / Two-Phase Fluid - Thermal Liquid","ports":[["A1","two_phase_fluid"],["B1","two_phase_fluid"],["Q1","output"],["Q2","output"],["A2","thermal_liquid"],["B2","thermal_liquid"]],"params":[\r
["flow_arrangement","Flow arrangement at nominal operating conditions","Flow arrangement at nominal operating conditions","Counter","",[["Parallel","Parallel flow - Both fluids flow from A to B","Parallel flow - Both fluids flow from A to B"],["Counter","Counter flow - Two-Phase Fluid 1 flows from A to B, Thermal Liquid 2 flows from B to A","Counter flow - Two-Phase Fluid 1 flows from A to B, Thermal Liquid 2 flows from B to A"],["Cross","Cross flow - Both fluids flow from A to B","Cross flow - Both fluids flow from A to B"]],"Configuration","配置"],\r
["wall_thermal_mass","Enable wall thermal mass","启用壁面热容","false","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["mass_wall","Wall mass","壁面质量","1","kg",[],"Configuration","配置"],\r
["cp_wall","Wall specific heat","壁面比热容","490","J/(K*kg)",[],"Configuration","配置"],\r
["nominal_init_wall","Initialize wall temperature to nominal operating conditions","Initialize wall temperature to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Configuration","配置"],\r
["T_wall_init","Initial wall temperature","Initial wall temperature","293.15","K",[],"Configuration","配置"],\r
["area_A1","Cross-sectional area at port A1","端口 A1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B1","Cross-sectional area at port B1","端口 B1 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_A2","Cross-sectional area at port A2","端口 A2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["area_B2","Cross-sectional area at port B2","端口 B2 横截面积","0.01","m^2",[],"Configuration","配置"],\r
["operating_condition_2P","Nominal operating condition","Nominal operating condition","Condenser","",[["Condenser","Condenser - heat transfer from Two-Phase Fluid 1 to Thermal Liquid 2","Condenser - heat transfer from Two-Phase Fluid 1 to Thermal Liquid 2"],["Evaporator","Evaporator - heat transfer from Thermal Liquid 2 to Two-Phase Fluid 1","Evaporator - heat transfer from Thermal Liquid 2 to Two-Phase Fluid 1"]],"Two-Phase Fluid 1","两相流体 1"],\r
["mdot_nominal_2P","Nominal mass flow rate","Nominal mass flow rate","0.001","kg/s",[],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_p_nominal_2P","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["pressure_spec_cond_2P","Pressure specification","Pressure specification","InletPressure","",[["InletPressure","Inlet pressure","Inlet pressure"],["CondensingTemperature","Saturation pressure at specified condensing temperature","Saturation pressure at specified condensing temperature"]],"Two-Phase Fluid 1","两相流体 1"],\r
["pressure_spec_evap_2P","Pressure specification","Pressure specification","InletPressure","",[["InletPressure","Inlet pressure","Inlet pressure"],["EvaporatingTemperature","Saturation pressure at specified evaporating temperature","Saturation pressure at specified evaporating temperature"]],"Two-Phase Fluid 1","两相流体 1"],\r
["p_in_nominal_2P","Nominal inlet pressure","Nominal inlet pressure","1","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_cond_nominal_2P","Nominal condensing temperature","Nominal condensing temperature","313.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_evap_nominal_2P","Nominal evaporating temperature","Nominal evaporating temperature","243.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["inlet_spec_2P","Inlet condition specification","Inlet condition specification","Enthalpy","",[["Temperature","Temperature","Temperature"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["T_in_nominal_2P","Nominal inlet temperature","Nominal inlet temperature","333.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_in_nominal_2P","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","440","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_in_nominal_2P","Nominal inlet vapor quality","Nominal inlet vapor quality","1","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["capacity_spec_2P","Heat transfer capacity specification","Heat transfer capacity specification","HeatTransfer","",[["HeatTransfer","Rate of heat transfer","Rate of heat transfer"],["OutletCondition","Outlet condition","Outlet condition"]],"Two-Phase Fluid 1","两相流体 1"],\r
["Q_nominal","Nominal rate of heat transfer","Nominal rate of heat transfer","0.1","kW",[],"Two-Phase Fluid 1","两相流体 1"],\r
["outlet_spec_cond_2P","Outlet condition specification","Outlet condition specification","Enthalpy","",[["Subcooling","Subcooling","Subcooling"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["outlet_spec_evap_2P","Outlet condition specification","Outlet condition specification","Enthalpy","",[["Superheating","Superheating","Superheating"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_T_sub_nominal_2P","Nominal subcooling","Nominal subcooling","5","deltaK",[],"Two-Phase Fluid 1","两相流体 1"],\r
["delta_T_sup_nominal_2P","Nominal superheating","Nominal superheating","5","deltaK",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_out_nominal_2P","Nominal outlet specific enthalpy","Nominal outlet specific enthalpy","250","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_out_nominal_2P","Nominal outlet vapor quality","Nominal outlet vapor quality","0","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["volume_2P","Two-phase fluid volume","Two-phase fluid volume","0.001","m^3",[],"Two-Phase Fluid 1","两相流体 1"],\r
["nominal_init_2P","Initialize two-phase fluid to nominal operating conditions","Initialize two-phase fluid to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Two-Phase Fluid 1","两相流体 1"],\r
["energy_spec_2P","Initial fluid energy specification","Initial fluid energy specification","enthalpy","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Two-Phase Fluid 1","两相流体 1"],\r
["p_init_2P","Initial two-phase fluid pressure","Initial two-phase fluid pressure","0.101325","MPa",[],"Two-Phase Fluid 1","两相流体 1"],\r
["T_init_2P","Initial two-phase fluid temperature","Initial two-phase fluid temperature","293.15","K",[],"Two-Phase Fluid 1","两相流体 1"],\r
["x_init_2P","Initial two-phase fluid vapor quality","Initial two-phase fluid vapor quality","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["alpha_init_2P","Initial two-phase fluid vapor void fraction","Initial two-phase fluid vapor void fraction","0.5","",[],"Two-Phase Fluid 1","两相流体 1"],\r
["h_init_2P","Initial two-phase fluid specific enthalpy","Initial two-phase fluid specific enthalpy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["u_init_2P","Initial two-phase fluid specific internal energy","Initial two-phase fluid specific internal energy","1500","kJ/kg",[],"Two-Phase Fluid 1","两相流体 1"],\r
["mdot_nominal_TL","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Thermal Liquid 2","热液体 2"],\r
["delta_p_nominal_TL","Nominal pressure drop","Nominal pressure drop","0.01","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["p_in_nominal_TL","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["T_in_nominal_TL","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Thermal Liquid 2","热液体 2"],\r
["volume_TL","Thermal liquid volume","Thermal liquid volume","0.001","m^3",[],"Thermal Liquid 2","热液体 2"],\r
["nominal_init_TL","Initialize thermal liquid to nominal operating conditions","Initialize thermal liquid to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Thermal Liquid 2","热液体 2"],\r
["p_init_TL","Initial thermal liquid pressure","热液体初始压力","0.101325","MPa",[],"Thermal Liquid 2","热液体 2"],\r
["T_init_TL","Initial thermal liquid temperature","热液体初始温度","293.15","K",[],"Thermal Liquid 2","热液体 2"],\r
["a_liq_2P","a in Nu = a*Re^b*Pr^c for two-phase fluid liquid","a in Nu = a*Re^b*Pr^c for two-phase fluid liquid","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["a_mix_2P","a in Nu = a*Re^b*Pr^c for two-phase fluid mixture","a in Nu = a*Re^b*Pr^c for two-phase fluid mixture","0.05","",[],"Correlation Coefficients","关联式系数"],\r
["a_vap_2P","a in Nu = a*Re^b*Pr^c for two-phase fluid vapor","a in Nu = a*Re^b*Pr^c for two-phase fluid vapor","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_2P","b in Nu = a*Re^b*Pr^c for two-phase fluid","b in Nu = a*Re^b*Pr^c for two-phase fluid","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_2P","c in Nu = a*Re^b*Pr^c for two-phase fluid","c in Nu = a*Re^b*Pr^c for two-phase fluid","0.33","",[],"Correlation Coefficients","关联式系数"],\r
["a_TL","a in Nu = a*Re^b*Pr^c for thermal liquid","a in Nu = a*Re^b*Pr^c for thermal liquid","0.023","",[],"Correlation Coefficients","关联式系数"],\r
["b_TL","b in Nu = a*Re^b*Pr^c for thermal liquid","b in Nu = a*Re^b*Pr^c for thermal liquid","0.8","",[],"Correlation Coefficients","关联式系数"],\r
["c_TL","c in Nu = a*Re^b*Pr^c for thermal liquid","c in Nu = a*Re^b*Pr^c for thermal liquid","0.33","",[],"Correlation Coefficients","关联式系数"]\r
],"states":[],"zh":"系统级冷凝器与蒸发器 (2P-TL)"}\r
]`}));export{n,t};