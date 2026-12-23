import{n as e}from"./rolldown-runtime-CacB07dV.js";var t,n=e((()=>{t=`[\r
{"name":"Double-Acting Actuator (MA)","id":"fluids.moist_air.actuators.double_actuator","path":"Simscape / Fluids / Moist Air / Actuators","ports":[["HA","thermal"],["C","translational"],["A","moist_air"],["p_out","output"],["HB","thermal"],["R","translational"],["B","moist_air"]],"params":[\r
["single_fluid","Same fluid on both sides","Same fluid on both sides","true","",[["true","true","true"],["false","false","false"]],"Actuator","执行器"],\r
["mech_orientation","Mechanical orientation","Mechanical orientation","Positive","",[["Positive","Pressure at A causes positive displacement of R relative to C","A 处的压力产生 R 相对于 C 的正位移"],["Negative","Pressure at A causes negative displacement of R relative to C","A 处的压力产生 R 相对于 C 的负位移"]],"Actuator","执行器"],\r
["piston_area_A","Piston cross-sectional area in chamber A","Piston cross-sectional area in chamber A","0.01","m^2",[],"Actuator","执行器"],\r
["piston_area_B","Piston cross-sectional area in chamber B","Piston cross-sectional area in chamber B","0.01","m^2",[],"Actuator","执行器"],\r
["stroke","Piston stroke","Piston stroke","0.1","m",[],"Actuator","执行器"],\r
["dead_volume_A","Dead volume in chamber A","Dead volume in chamber A","1e-5","m^3",[],"Actuator","执行器"],\r
["dead_volume_B","Dead volume in chamber B","Dead volume in chamber B","1e-5","m^3",[],"Actuator","执行器"],\r
["area_A","Cross-sectional area at port A","Cross-sectional area at port A","0.01","m^2",[],"Actuator","执行器"],\r
["area_B","Cross-sectional area at port B","Cross-sectional area at port B","0.01","m^2",[],"Actuator","执行器"],\r
["environment_spec","Environment pressure specification","Environment pressure specification","atmospheric","",[["atmospheric","Atmospheric pressure","大气压"],["specified","Specified pressure","指定压力"]],"Actuator","执行器"],\r
["environment_pressure","Environment pressure","Environment pressure","0.101325","MPa",[],"Actuator","执行器"],\r
["hardstop_model","Hard-stop model","Hard-stop model","smooth","",[["smooth","Stiffness and damping applied smoothly through transition region, damped rebound","在过渡区域平滑施加刚度和阻尼，有阻尼回弹"],["fullundamped","Full stiffness and damping applied at bounds, undamped rebound","在边界处施加全刚度和阻尼，无阻尼回弹"],["fulldamped","Full stiffness and damping applied at bounds, damped rebound","在边界处施加全刚度和阻尼，有阻尼回弹"],["modechart","Based on coefficient of restitution","基于恢复系数"]],"Hard Stop","硬限位"],\r
["stiff_coeff","Hard-stop stiffness coefficient","Hard-stop stiffness coefficient","1e10","N/m",[],"Hard Stop","硬限位"],\r
["damping_coeff","Hard-stop damping coefficient","Hard-stop damping coefficient","150","N*s/m",[],"Hard Stop","硬限位"],\r
["transition","Transition region","Transition region","0.1","mm",[],"Hard Stop","硬限位"],\r
["coeff_rest","Coefficient of restitution","Coefficient of restitution","0.7","",[],"Hard Stop","硬限位"],\r
["v_tol","Static contact speed threshold","Static contact speed threshold","0.001","m/s",[],"Hard Stop","硬限位"],\r
["f_tol","Static contact release force threshold","Static contact release force threshold","0.001","N",[],"Hard Stop","硬限位"],\r
["displacement_spec","Piston displacement from chamber A cap","Piston displacement from chamber A cap","Calculate","",[["Calculate","Calculate from velocity of port R relative to port C","根据端口 R 相对于端口 C 的速度计算"],["InputSignal","Provide input signal from Multibody joint","从 Multibody 关节提供输入信号"]],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["x0","Initial piston displacement from chamber A cap","Initial piston displacement from chamber A cap","0","m",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["p_init_A","Initial pressure in chamber A","Initial pressure in chamber A","0.101325","MPa",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["T_init_A","Initial temperature in chamber A","Initial temperature in chamber A","293.15","K",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["humidity_spec_A","Initial humidity specification in chamber A","Initial humidity specification in chamber A","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["RH_init_A","Initial relative humidity in chamber A","Initial relative humidity in chamber A","0.5","",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["x_w_init_A","Initial specific humidity in chamber A","Initial specific humidity in chamber A","0.01","",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["y_w_init_A","Initial water vapor mole fraction in chamber A","Initial water vapor mole fraction in chamber A","0.01","",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["HR_init_A","Initial humidity ratio in chamber A","Initial humidity ratio in chamber A","0.01","",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["Tw_init_A","Initial wet-bulb temperature in chamber A","Initial wet-bulb temperature in chamber A","287","K",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["trace_gas_spec_A","Initial trace gas specification in chamber A","Initial trace gas specification in chamber A","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["x_g_init_A","Initial trace gas mass fraction in chamber A","Initial trace gas mass fraction in chamber A","0.001","",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["y_g_init_A","Initial trace gas mole fraction in chamber A","Initial trace gas mole fraction in chamber A","0.001","",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["r_d_init_A","Initial mass ratio of water droplets to moist air in chamber A","Initial mass ratio of water droplets to moist air in chamber A","0","",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["RH_ws_A","Relative humidity at saturation in chamber A","Relative humidity at saturation in chamber A","1","",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["time_constant_cond_A","Water vapor condensation time constant in chamber A","Water vapor condensation time constant in chamber A","1e-3","s",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["time_constant_evap_A","Water droplets evaporation time constant in chamber A","Water droplets evaporation time constant in chamber A","1e-3","s",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["fraction_entrained_A","Fraction of condensate entrained as water droplets in chamber A","Fraction of condensate entrained as water droplets in chamber A","1","",[],"Effects and Initial Conditions for Chamber A","腔室 A 的效应和初始条件"],\r
["p_init_B","Initial pressure in chamber B","Initial pressure in chamber B","0.101325","MPa",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["T_init_B","Initial temperature in chamber B","Initial temperature in chamber B","293.15","K",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["humidity_spec_B","Initial humidity specification in chamber B","Initial humidity specification in chamber B","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["RH_init_B","Initial relative humidity in chamber B","Initial relative humidity in chamber B","0.5","",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["x_w_init_B","Initial specific humidity in chamber B","Initial specific humidity in chamber B","0.01","",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["y_w_init_B","Initial water vapor mole fraction in chamber B","Initial water vapor mole fraction in chamber B","0.01","",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["HR_init_B","Initial humidity ratio in chamber B","Initial humidity ratio in chamber B","0.01","",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["Tw_init_B","Initial wet-bulb temperature in chamber B","Initial wet-bulb temperature in chamber B","287","K",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["trace_gas_spec_B","Initial trace gas specification in chamber B","Initial trace gas specification in chamber B","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["x_g_init_B","Initial trace gas mass fraction in chamber B","Initial trace gas mass fraction in chamber B","0.001","",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["y_g_init_B","Initial trace gas mole fraction in chamber B","Initial trace gas mole fraction in chamber B","0.001","",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["r_d_init_B","Initial mass ratio of water droplets to moist air in chamber B","Initial mass ratio of water droplets to moist air in chamber B","0","",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["RH_ws_B","Relative humidity at saturation in chamber B","Relative humidity at saturation in chamber B","1","",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["time_constant_cond_B","Water vapor condensation time constant in chamber B","Water vapor condensation time constant in chamber B","1e-3","s",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["time_constant_evap_B","Water droplets evaporation time constant in chamber B","Water droplets evaporation time constant in chamber B","1e-3","s",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"],\r
["fraction_entrained_B","Fraction of condensate entrained as water droplets in chamber B","Fraction of condensate entrained as water droplets in chamber B","1","",[],"Effects and Initial Conditions for Chamber B","腔室 B 的效应和初始条件"]\r
],"states":[],"zh":"双作用执行器 (MA)"},\r
{"name":"Single-Acting Actuator (MA)","id":"fluids.moist_air.actuators.single_actuator","path":"Simscape / Fluids / Moist Air / Actuators","ports":[["H","thermal"],["C","translational"],["A","moist_air"],["p_out","output"],["R","translational"]],"params":[\r
["mech_orientation","Mechanical orientation","Mechanical orientation","Positive","",[["Positive","Pressure at A causes positive displacement of R relative to C","A 处的压力产生 R 相对于 C 的正位移"],["Negative","Pressure at A causes negative displacement of R relative to C","A 处的压力产生 R 相对于 C 的负位移"]],"Actuator","执行器"],\r
["piston_area","Piston cross-sectional area","Piston cross-sectional area","0.01","m^2",[],"Actuator","执行器"],\r
["stroke","Piston stroke","Piston stroke","0.1","m",[],"Actuator","执行器"],\r
["dead_volume","Dead volume","Dead volume","1e-5","m^3",[],"Actuator","执行器"],\r
["area_A","Cross-sectional area at port A","Cross-sectional area at port A","0.01","m^2",[],"Actuator","执行器"],\r
["environment_spec","Environment pressure specification","Environment pressure specification","atmospheric","",[["atmospheric","Atmospheric pressure","大气压"],["specified","Specified pressure","指定压力"]],"Actuator","执行器"],\r
["environment_pressure","Environment pressure","Environment pressure","0.101325","MPa",[],"Actuator","执行器"],\r
["hardstop_model","Hard-stop model","Hard-stop model","smooth","",[["smooth","Stiffness and damping applied smoothly through transition region, damped rebound","在过渡区域平滑施加刚度和阻尼，有阻尼回弹"],["fullundamped","Full stiffness and damping applied at bounds, undamped rebound","在边界处施加全刚度和阻尼，无阻尼回弹"],["fulldamped","Full stiffness and damping applied at bounds, damped rebound","在边界处施加全刚度和阻尼，有阻尼回弹"],["modechart","Based on coefficient of restitution","基于恢复系数"]],"Hard Stop","硬限位"],\r
["stiff_coeff","Hard-stop stiffness coefficient","Hard-stop stiffness coefficient","1e10","N/m",[],"Hard Stop","硬限位"],\r
["damping_coeff","Hard-stop damping coefficient","Hard-stop damping coefficient","150","N*s/m",[],"Hard Stop","硬限位"],\r
["transition","Transition region","Transition region","0.1","mm",[],"Hard Stop","硬限位"],\r
["coeff_rest","Coefficient of restitution","Coefficient of restitution","0.7","",[],"Hard Stop","硬限位"],\r
["v_tol","Static contact speed threshold","Static contact speed threshold","0.001","m/s",[],"Hard Stop","硬限位"],\r
["f_tol","Static contact release force threshold","Static contact release force threshold","0.001","N",[],"Hard Stop","硬限位"],\r
["displacement_spec","Piston displacement","Piston displacement","Calculate","",[["Calculate","Calculate from velocity of port R relative to port C","根据端口 R 相对于端口 C 的速度计算"],["InputSignal","Provide input signal from Multibody joint","从 Multibody 关节提供输入信号"]],"Effects and Initial Conditions","效应和初始条件"],\r
["x0","Initial piston displacement","Initial piston displacement","0","m",[],"Effects and Initial Conditions","效应和初始条件"],\r
["p_init","Initial pressure","Initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_init","Initial temperature","Initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["humidity_spec","Initial humidity specification","初始湿度指定方式","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Effects and Initial Conditions","效应和初始条件"],\r
["RH_init","Initial relative humidity","Initial relative humidity","0.5","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["x_w_init","Initial specific humidity","Initial specific humidity","0.01","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["y_w_init","Initial water vapor mole fraction","Initial water vapor mole fraction","0.01","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["HR_init","Initial humidity ratio","Initial humidity ratio","0.01","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["Tw_init","Initial wet-bulb temperature","Initial wet-bulb temperature","287","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["trace_gas_spec","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Effects and Initial Conditions","效应和初始条件"],\r
["x_g_init","Initial trace gas mass fraction","Initial trace gas mass fraction","0.001","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["y_g_init","Initial trace gas mole fraction","Initial trace gas mole fraction","0.001","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["r_d_init","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["RH_ws","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["time_constant_cond","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Effects and Initial Conditions","效应和初始条件"],\r
["time_constant_evap","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Effects and Initial Conditions","效应和初始条件"],\r
["fraction_entrained","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"单作用执行器 (MA)"},\r
{"name":"Cross-Junction (MA)","id":"fluids.moist_air.pipes_fittings.cross_junction","path":"Simscape / Fluids / Moist Air / Pipes & Fittings","ports":[["A","moist_air"],["B","moist_air"],["C","moist_air"],["D","moist_air"]],"params":[\r
["area_main","Main line area (A,C)","Main line area (A,C)","0.01","m^2",[],"Junction Properties","接头属性"],\r
["area_side","Branch line area (B,D)","Branch line area (B,D)","0.01","m^2",[],"Junction Properties","接头属性"],\r
["junction_spec","Loss coefficient model","Loss coefficient model","Idelchik","",[["Idelchik","Idel'chik correlation","Idel'chik correlation"],["Custom","Custom","Custom"]],"Junction Properties","接头属性"],\r
["tau","Loss coefficient configuration change time constant","Loss coefficient configuration change time constant","0.0001","s",[],"Junction Properties","接头属性"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Junction Properties","接头属性"],\r
["B_0","Zero-flow threshold pressure ratio","Zero-flow threshold pressure ratio","0.999999","",[],"Junction Properties","接头属性"],\r
["saturation_ratio","Minimum valid flow ratio for coefficient calculation","Minimum valid flow ratio for coefficient calculation","0.2","",[],"Junction Properties","接头属性"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Junction Properties","接头属性"],\r
["flow_configuration_check","Report when flow configuration is invalid","Report when flow configuration is invalid","none","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Junction Properties","接头属性"],\r
["inertia","Fluid inertia","Fluid inertia","false","",[["true","true","true"],["false","false","false"]],"Junction Properties","接头属性"],\r
["set_initial_config","Set initial flow configuration","Set initial flow configuration","false","",[["true","true","true"],["false","false","false"]],"Junction Properties","接头属性"],\r
["initial_config","Initial flow configuration","Initial flow configuration","DivergingFromA","",[["DivergingFromA","Diverging from A","Diverging from A"],["DivergingFromB","Diverging from B","Diverging from B"],["DivergingFromC","Diverging from C","Diverging from C"],["DivergingFromD","Diverging from D","Diverging from D"],["ConvergingToA","Converging to A","Converging to A"],["ConvergingToB","Converging to B","Converging to B"],["ConvergingToC","Converging to C","Converging to C"],["ConvergingToD","Converging to D","Converging to D"],["PerpendicularAInFirst","Perpendicular flow with main entry at A","Perpendicular flow with main entry at A"],["PerpendicularBInFirst","Perpendicular flow with main entry at B","Perpendicular flow with main entry at B"],["PerpendicularCInFirst","Perpendicular flow with main entry at C","Perpendicular flow with main entry at C"],["PerpendicularDInFirst","Perpendicular flow with main entry at D","Perpendicular flow with main entry at D"],["CollidingToBranch","Colliding flow entry at main","Colliding flow entry at main"],["CollidingToMain","Colliding flow entry at branch","Colliding flow entry at branch"]],"Junction Properties","接头属性"],\r
["enable_diverging","Diverging flow loss coefficients","Diverging flow loss coefficients","true","",[["true","true","true"],["false","false","false"]],"Junction Properties","接头属性"],\r
["enable_converging","Converging flow loss coefficients","Converging flow loss coefficients","true","",[["true","true","true"],["false","false","false"]],"Junction Properties","接头属性"],\r
["enable_perpendicular","Perpendicular flow loss coefficients","Perpendicular flow loss coefficients","false","",[["true","true","true"],["false","false","false"]],"Junction Properties","接头属性"],\r
["enable_colliding","Colliding flow loss coefficients","Colliding flow loss coefficients","false","",[["true","true","true"],["false","false","false"]],"Junction Properties","接头属性"],\r
["k_diverging_straight","Diverging flow straight loss coefficient","Diverging flow straight loss coefficient","[1.12, 1.12]","",[],"Junction Properties","接头属性"],\r
["k_diverging_turning","Diverging flow turning loss coefficient","Diverging flow turning loss coefficient","[1.12, 1.12]","",[],"Junction Properties","接头属性"],\r
["k_converging_straight","Converging flow straight loss coefficient","Converging flow straight loss coefficient","[1.12, 1.12]","",[],"Junction Properties","接头属性"],\r
["k_converging_turning","Converging flow turning loss coefficient","Converging flow turning loss coefficient","[1.12, 1.12]","",[],"Junction Properties","接头属性"],\r
["k_perpendicular_straight","Perpendicular flow straight loss coefficient","Perpendicular flow straight loss coefficient","[1.12, 1.12]","",[],"Junction Properties","接头属性"],\r
["k_perpendicular_turning_in","Perpendicular flow turning to inflow loss coefficient","Perpendicular flow turning to inflow loss coefficient","[1.12, 1.12]","",[],"Junction Properties","接头属性"],\r
["k_perpendicular_turning_out","Perpendicular flow turning to outflow loss coefficient","Perpendicular flow turning to outflow loss coefficient","[1.12, 1.12]","",[],"Junction Properties","接头属性"],\r
["k_colliding_straight","Colliding flow straight loss coefficient","Colliding flow straight loss coefficient","[1.12, 1.12]","",[],"Junction Properties","接头属性"],\r
["k_colliding_turning","Colliding flow turning loss coefficient","Colliding flow turning loss coefficient","[1.12, 1.12]","",[],"Junction Properties","接头属性"]\r
],"states":[],"zh":"四通接头 (MA)"},\r
{"name":"Elbow (MA)","id":"fluids.moist_air.pipes_fittings.elbow","path":"Simscape / Fluids / Moist Air / Pipes & Fittings","ports":[["A","moist_air"],["B","moist_air"]],"params":[\r
["elbow_type","Elbow type","Elbow type","Smooth","",[["Smooth","Smoothly curved","Smoothly curved"],["Sharp","Sharp-edged (Miter)","Sharp-edged (Miter)"]],"Parameters","参数"],\r
["diameter_elbow","Elbow internal diameter","Elbow internal diameter","0.1","m",[],"Parameters","参数"],\r
["angle_elbow","Elbow angle","Elbow angle","90","deg",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"]\r
],"states":[],"zh":"弯头 (MA)"},\r
{"name":"Local Resistance (MA)","id":"fluids.moist_air.pipes_fittings.local_resistance","path":"Simscape / Fluids / Moist Air / Pipes & Fittings","ports":[["A","moist_air"],["B","moist_air"]],"params":[\r
["resistance_loss_spec","Local loss parameterization","Local loss parameterization","Constant","",[["Constant","Constant","Constant"],["Table1DRe","Tabulated data - loss coefficient vs. Reynolds number","Tabulated data - loss coefficient vs. Reynolds number"]],"Parameters","参数"],\r
["loss_coeff_AB","Forward flow loss coefficient (from A to B)","Forward flow loss coefficient (from A to B)","1","",[],"Parameters","参数"],\r
["loss_coeff_BA","Reverse flow loss coefficient (from B to A)","Reverse flow loss coefficient (from B to A)","1","",[],"Parameters","参数"],\r
["Re_TLU","Reynolds number vector","Reynolds number vector","[-500, -200, -100, -50, -40, -30, -20, -10, 10, 20, 30, 40, 50, 100, 200, 500, 1000, 2000]","",[],"Parameters","参数"],\r
["loss_coeff_TLU","Loss coefficient vector","Loss coefficient vector","[.65, .75, .9, 1.15, 1.35, 1.65, 2.3, 3.1, 4, 2.7, 1.8, 1.46, 1.3, .9, .65, .42, .3, .2]","",[],"Parameters","参数"],\r
["flow_area","Flow area","Flow area","0.01","m^2",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"]\r
],"states":[],"zh":"局部阻力 (MA)"},\r
{"name":"Pipe Bend (MA)","id":"fluids.moist_air.pipes_fittings.pipe_bend","path":"Simscape / Fluids / Moist Air / Pipes & Fittings","ports":[["A","moist_air"],["B","moist_air"]],"params":[\r
["diameter_bend","Pipe diameter","Pipe diameter","0.1","m",[],"Main","主要"],\r
["bend_radius","Bend radius","Bend radius","0.04","m",[],"Main","主要"],\r
["angle_bend","Bend angle","Bend angle","90","deg",[],"Main","主要"],\r
["roughness","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Main","主要"],\r
["p_init","Initial pressure","Initial pressure","0.101325","MPa",[],"Main","主要"],\r
["p_init_priority","Initial pressure priority","Initial pressure priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Main","主要"],\r
["T_init","Initial temperature","Initial temperature","293.15","K",[],"Main","主要"],\r
["T_init_priority","Initial temperature priority","Initial temperature priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Main","主要"],\r
["humidity_spec","Initial humidity specification","初始湿度指定方式","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Main","主要"],\r
["RH_init","Initial relative humidity","Initial relative humidity","0.5","",[],"Main","主要"],\r
["RH_init_priority","Initial relative humidity priority","Initial relative humidity priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Main","主要"],\r
["x_w_init","Initial specific humidity","Initial specific humidity","0.01","",[],"Main","主要"],\r
["x_w_init_priority","Initial specific humidity priority","Initial specific humidity priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Main","主要"],\r
["y_w_init","Initial water vapor mole fraction","Initial water vapor mole fraction","0.01","",[],"Main","主要"],\r
["y_w_init_priority","Initial water vapor mole fraction priority","Initial water vapor mole fraction priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Main","主要"],\r
["HR_init","Initial humidity ratio","Initial humidity ratio","0.01","",[],"Main","主要"],\r
["HR_init_priority","Initial humidity ratio priority","Initial humidity ratio priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Main","主要"],\r
["Tw_init","Initial wet-bulb temperature","Initial wet-bulb temperature","287","K",[],"Main","主要"],\r
["Tw_init_priority","Initial wet-bulb temperature priority","Initial wet-bulb temperature priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Main","主要"],\r
["trace_gas_spec","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Main","主要"],\r
["x_g_init","Initial trace gas mass fraction","Initial trace gas mass fraction","0.001","",[],"Main","主要"],\r
["x_g_init_priority","Initial trace gas mass fraction priority","Initial trace gas mass fraction priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Main","主要"],\r
["y_g_init","Initial trace gas mole fraction","Initial trace gas mole fraction","0.001","",[],"Main","主要"],\r
["y_g_init_priority","Initial trace gas mole fraction priority","Initial trace gas mole fraction priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Main","主要"],\r
["r_d_init","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Main","主要"],\r
["r_d_init_priority","Initial mass ratio of water droplets to moist air priority","Initial mass ratio of water droplets to moist air priority","High","",[["High","High","高"],["Low","Low","低"],["None","None","无"]],"Main","主要"],\r
["RH_ws","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Main","主要"],\r
["time_constant_cond","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Main","主要"],\r
["time_constant_evap","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Main","主要"],\r
["fraction_entrained","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Main","主要"]\r
],"states":[],"zh":"弯管 (MA)"},\r
{"name":"T-Junction (MA)","id":"fluids.moist_air.pipes_fittings.t_junction","path":"Simscape / Fluids / Moist Air / Pipes & Fittings","ports":[["A","moist_air"],["B","moist_air"],["C","moist_air"]],"params":[\r
["area_main","Main branch area (A-B)","Main branch area (A-B)","0.01","m^2",[],"Parameters","参数"],\r
["area_branch","Side branch area (A-C, B-C)","Side branch area (A-C, B-C)","0.01","m^2",[],"Parameters","参数"],\r
["junction_spec","Loss coefficient model","Loss coefficient model","Crane","",[["Crane","Crane correlation","Crane correlation"],["Rennels","Rennels correlation","Rennels correlation"],["Custom","Custom","Custom"],["Constant","Constant coefficients","Constant coefficients"]],"Parameters","参数"],\r
["k_main_converge","Main branch converging loss coefficient","Main branch converging loss coefficient","1.12","",[],"Parameters","参数"],\r
["k_main_diverge","Main branch diverging loss coefficient","Main branch diverging loss coefficient","1.12","",[],"Parameters","参数"],\r
["k_branch_converge","Side branch converging loss coefficient","Side branch converging loss coefficient","1.12","",[],"Parameters","参数"],\r
["k_branch_diverge","Side branch diverging loss coefficient","Side branch diverging loss coefficient","1.12","",[],"Parameters","参数"],\r
["loss_coeff_A","Loss coefficient A","Loss coefficient A","1","",[],"Parameters","参数"],\r
["loss_coeff_B","Loss coefficient B","Loss coefficient B","1","",[],"Parameters","参数"],\r
["loss_coeff_C","Loss coefficient C","Loss coefficient C","1","",[],"Parameters","参数"],\r
["radius","Junction radius of curvature","Junction radius of curvature","0.001","m",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["B_0","Zero-flow threshold pressure ratio","Zero-flow threshold pressure ratio","0.999999","",[],"Parameters","参数"],\r
["tau","Loss coefficient configuration change time constant","Loss coefficient configuration change time constant","0.0001","s",[],"Parameters","参数"],\r
["saturation_ratio","Minimum valid flow ratio for coefficient calculation","Minimum valid flow ratio for coefficient calculation","0.2","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["inertia","Fluid inertia","Fluid inertia","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["set_initial_config","Set initial flow configuration","Set initial flow configuration","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["initial_config","Initial flow configuration","Initial flow configuration","DivergingFromA","",[["DivergingFromA","Diverging from A","Diverging from A"],["DivergingFromB","Diverging from B","Diverging from B"],["DivergingFromC","Diverging from C","Diverging from C"],["ConvergingToA","Converging to A","Converging to A"],["ConvergingToB","Converging to B","Converging to B"],["ConvergingToC","Converging to C","Converging to C"]],"Parameters","参数"]\r
],"states":[],"zh":"T 形三通 (MA)"},\r
{"name":"Y-Junction (MA)","id":"fluids.moist_air.pipes_fittings.y_junction","path":"Simscape / Fluids / Moist Air / Pipes & Fittings","ports":[["A","moist_air"],["B","moist_air"],["C","moist_air"]],"params":[\r
["area_main","Main branch area (A,B)","Main branch area (A,B)","0.01","m^2",[],"Parameters","参数"],\r
["area_branch","Side branch area (C)","Side branch area (C)","0.004","m^2",[],"Parameters","参数"],\r
["junction_spec","Loss coefficient model","Loss coefficient model","Idelchik","",[["Idelchik","Idel'chik correlation","Idel'chik correlation"],["Custom","Custom","Custom"]],"Parameters","参数"],\r
["tau","Loss coefficient configuration change time constant","Loss coefficient configuration change time constant","0.0001","s",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["B_0","Zero-flow threshold pressure ratio","Zero-flow threshold pressure ratio","0.999999","",[],"Parameters","参数"],\r
["angle","Junction angle between (A-C)","Junction angle between (A-C)","45","deg",[],"Parameters","参数"],\r
["k_main_converge","Main branch converging loss coefficient","Main branch converging loss coefficient","1.12","",[],"Parameters","参数"],\r
["k_main_diverge","Main branch diverging loss coefficient","Main branch diverging loss coefficient","1.12","",[],"Parameters","参数"],\r
["k_branch_converge","Side branch converging loss coefficient","Side branch converging loss coefficient","1.12","",[],"Parameters","参数"],\r
["k_branch_diverge","Side branch diverging loss coefficient","Side branch diverging loss coefficient","1.12","",[],"Parameters","参数"],\r
["saturation_ratio","Minimum valid flow ratio for coefficient calculation","Minimum valid flow ratio for coefficient calculation","0.2","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["flow_configuration_check","Report when flow configuration is invalid","Report when flow configuration is invalid","none","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"],\r
["inertia","Fluid inertia","Fluid inertia","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["set_initial_config","Set initial flow configuration","Set initial flow configuration","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["initial_config","Initial flow configuration","Initial flow configuration","ConvergingToB","",[["DivergingFromB","Diverging from B","Diverging from B"],["ConvergingToB","Converging to B","Converging to B"]],"Parameters","参数"]\r
],"states":[],"zh":"Y 形三通 (MA)"},\r
{"name":"Compressor (MA)","id":"fluids.moist_air.turbomachinery.compressor","path":"Simscape / Fluids / Moist Air / Turbomachinery","ports":[["A","moist_air"],["C","rotational"],["B","moist_air"],["R","rotational"]],"params":[\r
["parameterization","Parameterization","Parameterization","Analytical","",[["Analytical","Analytical","Analytical"],["Tabulated","Tabulated","Tabulated"]],"Compressor Map","压缩机特性图"],\r
["NDes","Corrected speed at design point","Corrected speed at design point","10000","rpm",[],"Compressor Map","压缩机特性图"],\r
["piDes","Pressure ratio at design point","Pressure ratio at design point","7.5","",[],"Compressor Map","压缩机特性图"],\r
["mdotDes","Corrected mass flow rate at design point","Corrected mass flow rate at design point","33","kg/s",[],"Compressor Map","压缩机特性图"],\r
["efficiencyType","Efficiency specification","Efficiency specification","Analytical","",[["Constant","Constant","Constant"],["Analytical","Analytical","Analytical"]],"Compressor Map","压缩机特性图"],\r
["efficiencyValue","Constant isentropic efficiency","Constant isentropic efficiency","0.8","",[],"Compressor Map","压缩机特性图"],\r
["etaMax","Maximum isentropic efficiency","Maximum isentropic efficiency","0.887","",[],"Compressor Map","压缩机特性图"],\r
["etaMin","Minimum isentropic efficiency","Minimum isentropic efficiency","0.5","",[],"Compressor Map","压缩机特性图"],\r
["mdotMaxEff","Corrected mass flow rate at maximum efficiency point","Corrected mass flow rate at maximum efficiency point","30","kg/s",[],"Compressor Map","压缩机特性图"],\r
["piMaxEff","Pressure ratio at maximum efficiency point","Pressure ratio at maximum efficiency point","7","",[],"Compressor Map","压缩机特性图"],\r
["omega_TLU","Corrected speed index vector, N","Corrected speed index vector, N","[5000, 6000, 7000, 7500, 8000, 8500, 9000, 9500, 10000, 11000]","rpm",[],"Compressor Map","压缩机特性图"],\r
["beta_TLU","Beta index vector, beta","Beta index vector, beta","0 : 1 / 6 : 1","",[],"Compressor Map","压缩机特性图"],\r
["pr_TLU","Pressure ratio table, pr(N,beta)","Pressure ratio table, pr(N,beta)","…","",[],"Compressor Map","压缩机特性图"],\r
["mdot_TLU","Corrected mass flow rate table, mdot(N,beta)","Corrected mass flow rate table, mdot(N,beta)","…","kg/s",[],"Compressor Map","压缩机特性图"],\r
["eta_TLU","Isentropic efficiency table, eta(N,beta)","Isentropic efficiency table, eta(N,beta)","…","",[],"Compressor Map","压缩机特性图"],\r
["SMFault","Report when surge margin is negative","Report when surge margin is negative","none","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Compressor Map","压缩机特性图"],\r
["a","Spine shape, a","Spine shape, a","1.5","",[],"Map Coefficients","特性图系数"],\r
["b","Speed line spread, b","Speed line spread, b","5","",[],"Map Coefficients","特性图系数"],\r
["k","Speed line roundness, k","Speed line roundness, k","0.03","",[],"Map Coefficients","特性图系数"],\r
["c","Efficiency peak flatness orthogonal to spine, c","Efficiency peak flatness orthogonal to spine, c","3","",[],"Map Coefficients","特性图系数"],\r
["d","Efficiency peak flatness along spine, d","Efficiency peak flatness along spine, d","4","",[],"Map Coefficients","特性图系数"],\r
["cCap","Efficiency contour gradient orthogonal to spine, C","Efficiency contour gradient orthogonal to spine, C","15","",[],"Map Coefficients","特性图系数"],\r
["dCap","Efficiency contour gradient along spine, D","Efficiency contour gradient along spine, D","1","",[],"Map Coefficients","特性图系数"],\r
["p_reference","Reference pressure for corrected flow","Reference pressure for corrected flow","0.101325","MPa",[],"Parameters","参数"],\r
["T_reference","Reference temperature for corrected flow","Reference temperature for corrected flow","288.15","K",[],"Parameters","参数"],\r
["RH_reference","Reference relative humidity for corrected flow","Reference relative humidity for corrected flow","0","",[],"Parameters","参数"],\r
["mechanical_efficiency","Mechanical efficiency","Mechanical efficiency","0.9","",[],"Parameters","参数"],\r
["model_evap","Model water droplets evaporation","Model water droplets evaporation","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["RH_ws","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Parameters","参数"],\r
["area_A","Inlet area at port A","Inlet area at port A","1","m^2",[],"Parameters","参数"],\r
["area_B","Outlet area at port B","Outlet area at port B","1","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"压缩机 (MA)"},\r
{"name":"Ejector (MA)","id":"fluids.moist_air.turbomachinery.ejector","path":"Simscape / Fluids / Moist Air / Turbomachinery","ports":[["A","moist_air"],["B","moist_air"],["S","moist_air"]],"params":[\r
["area_throat","Primary nozzle throat area","Primary nozzle throat area","1e-4","m^2",[],"Parameters","参数"],\r
["area_ratio_nozzle","Area ratio of nozzle exit to throat","Area ratio of nozzle exit to throat","3","",[],"Parameters","参数"],\r
["area_ratio_mixing","Area ratio of mixing chamber to throat","Area ratio of mixing chamber to throat","8","",[],"Parameters","参数"],\r
["min_area_ratio_secondary","Minimum area ratio of secondary throat to primary throat","Minimum area ratio of secondary throat to primary throat","0.1","",[],"Parameters","参数"],\r
["area_secondary_check","Report when secondary throat area falls below minimum","Report when secondary throat area falls below minimum","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"],\r
["loss_primary","Efficiency for primary flow through nozzle","Efficiency for primary flow through nozzle","0.95","",[],"Parameters","参数"],\r
["loss_secondary","Efficiency for secondary suction flow","Efficiency for secondary suction flow","0.85","",[],"Parameters","参数"],\r
["loss_expansion","Efficiency for primary flow expansion","Efficiency for primary flow expansion","0.88","",[],"Parameters","参数"],\r
["loss_mixing","Efficiency for mixing","Efficiency for mixing","0.84","",[],"Parameters","参数"],\r
["area_A","Cross-sectional area at port A","Cross-sectional area at port A","0.01","m^2",[],"Parameters","参数"],\r
["area_B","Cross-sectional area at port B","Cross-sectional area at port B","0.01","m^2",[],"Parameters","参数"],\r
["area_S","Cross-sectional area at port S","Cross-sectional area at port S","0.01","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"引射器 (MA)"},\r
{"name":"Fan (MA)","id":"fluids.moist_air.turbomachinery.fan","path":"Simscape / Fluids / Moist Air / Turbomachinery","ports":[["A","moist_air"],["C","rotational"],["B","moist_air"],["R","rotational"]],"params":[\r
["fan_parameterization","Fan parameterization","Fan parameterization","Nominal","",[["Nominal","Static pressure and flow rate at reference shaft speed","Static pressure and flow rate at reference shaft speed"],["Table1D","1D tabulated data - static pressure vs. flow rate at reference shaft speed","1D tabulated data - static pressure vs. flow rate at reference shaft speed"],["Table2DPressure","2D tabulated data - static pressure vs. shaft speed and flow rate","2D tabulated data - static pressure vs. shaft speed and flow rate"],["Table2DFlowRate","2D tabulated data - flow rate vs. shaft speed and static pressure","2D tabulated data - flow rate vs. shaft speed and static pressure"]],"Parameters","参数"],\r
["mechanical_power_spec","Shaft power specification","Shaft power specification","Efficiency","",[["Efficiency","Fan efficiency","Fan efficiency"],["Power","Brake power","Brake power"]],"Parameters","参数"],\r
["flow_rate_nominal","Nominal volumetric flow rate","Nominal volumetric flow rate","0.12","m^3/s",[],"Parameters","参数"],\r
["pressure_nominal","Nominal static pressure gain","Nominal static pressure gain","5400","Pa",[],"Parameters","参数"],\r
["eta_nominal","Nominal efficiency","Nominal efficiency","0.40","",[],"Parameters","参数"],\r
["power_nominal","Nominal mechanical power","Nominal mechanical power","1620","W",[],"Parameters","参数"],\r
["pressure_max","Maximum static pressure gain at zero flow","Maximum static pressure gain at zero flow","6400","Pa",[],"Parameters","参数"],\r
["flow_rate_max","Maximum volumetric flow rate at zero pressure","Maximum volumetric flow rate at zero pressure","0.24","m^3/s",[],"Parameters","参数"],\r
["omega_ref_nominal","Reference shaft speed","Reference shaft speed","3000","rpm",[],"Parameters","参数"],\r
["flow_rate_1D_TLU","Volumetric flow rate vector","Volumetric flow rate vector","[.0278, .0556, .0833, .111, .139, .167]","m^3/s",[],"Parameters","参数"],\r
["pressure_1D_TLU","Static pressure gain vector","Static pressure gain vector","[6410, 6375, 6018, 5366, 4501, 3609]","Pa",[],"Parameters","参数"],\r
["eta_1D_TLU","Efficiency vector","Efficiency vector","[.257, .394, .453, .47, .459, .415]","",[],"Parameters","参数"],\r
["power_1D_TLU","Mechanical power vector","Mechanical power vector","[693, 900, 1107, 1267, 1363, 1452]","W",[],"Parameters","参数"],\r
["omega_ref_1D","Reference shaft speed","Reference shaft speed","3000","rpm",[],"Parameters","参数"],\r
["rho_ref_1D","Reference density","Reference density","1.2","kg/m^3",[],"Parameters","参数"],\r
["omega_threshold_factor","Minimum shaft speed threshold as fraction of reference","Minimum shaft speed threshold as fraction of reference","1e-2","",[],"Parameters","参数"],\r
["omega_dp_TLU","Shaft speed vector, w","Shaft speed vector, w","[2400; 3000; 3600]","rpm",[],"Parameters","参数"],\r
["flow_rate_dp_TLU","Volumetric flow rate vector, q","Volumetric flow rate vector, q","[.0278, .0556, .0833, .111, .139, .167]","m^3/s",[],"Parameters","参数"],\r
["pressure_dp_TLU","Static pressure gain table, dp(w,q)","Static pressure gain table, dp(w,q)","[4111, 4010, 3551, 2881, 2167, 1453; 6410, 6375, 6018, 5366, 4501, 3609; 9217, 9285, 9022, 8428, 7552, 6482]","Pa",[],"Parameters","参数"],\r
["eta_dp_TLU","Efficiency table, eta(w,q)","Efficiency table, eta(w,q)","[.3, .434, .468, .459, .4, .3; .257, .394, .453, .47, .459, .415; .225, .359, .434, .461, .47, .459]","",[],"Parameters","参数"],\r
["power_dp_TLU","Mechanical power table, W(w,q)","Mechanical power table, W(w,q)","[381, 514, 632, 697, 753, 809; 693, 900, 1107, 1267, 1363, 1452; 1139, 1438, 1732, 2029, 2233, 2358]","W",[],"Parameters","参数"],\r
["rho_ref_dp","Reference density","Reference density","1.2","kg/m^3",[],"Parameters","参数"],\r
["omega_q_TLU","Shaft speed vector, w","Shaft speed vector, w","[2990; 3450; 3867]","rpm",[],"Parameters","参数"],\r
["pressure_q_TLU","Static pressure gain vector, dp","Static pressure gain vector, dp","[31, 62, 93, 124]","Pa",[],"Parameters","参数"],\r
["flow_rate_q_TLU","Volumetric flow rate table, q(w,dp)","Volumetric flow rate table, q(w,dp)","[.802, .759, .703, .611; .936, .902, .862, .81; 1.056, 1.027, .994, .956]","m^3/s",[],"Parameters","参数"],\r
["eta_q_TLU","Efficiency table, eta(w,dp)","Efficiency table, eta(w,dp)","[.088, .162, .22, .261; .068, .128, .18, .222; .055, .105, .148, .188]","",[],"Parameters","参数"],\r
["power_q_TLU","Mechanical power table, W(w,dp)","Mechanical power table, W(w,dp)","[283, 290, 297, 290; 427, 437, 445, 452; 595, 606, 625, 631]","W",[],"Parameters","参数"],\r
["rho_ref_q","Reference density","Reference density","1.2","kg/m^3",[],"Parameters","参数"],\r
["diameter_ratio","Fan diameter scale factor","Fan diameter scale factor","1","",[],"Parameters","参数"],\r
["mech_orientation","Mechanical orientation","Mechanical orientation","Positive","",[["Positive","Positive angular velocity of port R relative to port C corresponds to normal fan operation","Positive angular velocity of port R relative to port C corresponds to normal fan operation"],["Negative","Negative angular velocity of port R relative to port C corresponds to normal fan operation","Negative angular velocity of port R relative to port C corresponds to normal fan operation"]],"Parameters","参数"],\r
["area_A","Inlet flow area (port A)","Inlet flow area (port A)","0.01","m^2",[],"Parameters","参数"],\r
["area_B","Outlet flow area (port B)","Outlet flow area (port B)","0.01","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"风机 (MA)"},\r
{"name":"Positive-Displacement Compressor (MA)","id":"fluids.moist_air.turbomachinery.positive_displacement_compressor","path":"Simscape / Fluids / Moist Air / Turbomachinery","ports":[["A","moist_air"],["C","rotational"],["B","moist_air"],["R","rotational"]],"params":[\r
["dispSpec","Displacement specification","Displacement specification","Displacement","",[["Displacement","Volumetric displacement","Volumetric displacement"],["FlowSpeed","Nominal mass flow rate and shaft speed","Nominal mass flow rate and shaft speed"]],"Displacement","排量"],\r
["v_disp","Displacement volume","Displacement volume","130","cm^3/rev",[],"Displacement","排量"],\r
["mdot_nom","Nominal mass flow rate","Nominal mass flow rate","0.01","kg/s",[],"Displacement","排量"],\r
["omega_nom","Nominal shaft speed","Nominal shaft speed","1000","rpm",[],"Displacement","排量"],\r
["efficiencySpec","Efficiency specification","Efficiency specification","Analytical","",[["Analytical","Analytical","Analytical"],["Tabulated","Tabulated","Tabulated"]],"Efficiency","效率"],\r
["thermodynamicModelSpec","Thermodynamic model","Thermodynamic model","Polytropic","",[["Polytropic","Polytropic","Polytropic"],["Isentropic","Isentropic","Isentropic"]],"Efficiency","效率"],\r
["n","Polytropic exponent","Polytropic exponent","1.2","",[],"Efficiency","效率"],\r
["eta_isen","Isentropic efficiency","Isentropic efficiency","0.65","",[],"Efficiency","效率"],\r
["eta_isen_TLU","Isentropic efficiency table, eta_isen(pr,w)","Isentropic efficiency table, eta_isen(pr,w)","[.95, .9, .85, .8, .75; .925, .875, .825, .775, .725; .875, .825, .775, .725, .675; .75, .7, .65, .6, .55]","",[],"Efficiency","效率"],\r
["eta_vol_nom","Nominal volumetric efficiency","Nominal volumetric efficiency","0.95","",[],"Efficiency","效率"],\r
["pr_TLU","Pressure ratio vector, pr","Pressure ratio vector, pr","[2, 4, 6, 8]","",[],"Efficiency","效率"],\r
["omega_TLU","Shaft speed vector, w","Shaft speed vector, w","[800, 1500, 2800, 3300, 4000]","rpm",[],"Efficiency","效率"],\r
["eta_vol_TLU","Volumetric efficiency table, eta_vol(pr,w)","Volumetric efficiency table, eta_vol(pr,w)","[.95, .9, .85, .8, .75; .925, .875, .825, .775, .725; .875, .825, .775, .725, .675; .75, .7, .65, .6, .55]","",[],"Efficiency","效率"],\r
["pr_nom","Nominal pressure ratio","Nominal pressure ratio","5","",[],"Nominal Conditions","额定工况"],\r
["p_in_nominal","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Nominal Conditions","额定工况"],\r
["T_in_nominal","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Nominal Conditions","额定工况"],\r
["inlet_humidity_spec","Inlet humidity specification","Inlet humidity specification","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Nominal Conditions","额定工况"],\r
["RH_in_nominal","Nominal inlet relative humidity","Nominal inlet relative humidity","0.5","",[],"Nominal Conditions","额定工况"],\r
["x_w_in_nominal","Nominal inlet specific humidity","Nominal inlet specific humidity","0.01","",[],"Nominal Conditions","额定工况"],\r
["y_w_in_nominal","Nominal inlet water vapor mole fraction","Nominal inlet water vapor mole fraction","0.01","",[],"Nominal Conditions","额定工况"],\r
["HR_in_nominal","Nominal inlet humidity ratio","Nominal inlet humidity ratio","0.01","",[],"Nominal Conditions","额定工况"],\r
["Tw_in_nominal","Nominal inlet wet-bulb temperature","Nominal inlet wet-bulb temperature","287","K",[],"Nominal Conditions","额定工况"],\r
["inlet_trace_gas_spec","Inlet trace gas specification","Inlet trace gas specification","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Nominal Conditions","额定工况"],\r
["x_g_in_nominal","Nominal inlet trace gas mass fraction","Nominal inlet trace gas mass fraction","0.001","",[],"Nominal Conditions","额定工况"],\r
["y_g_in_nominal","Nominal inlet trace gas mole fraction","Nominal inlet trace gas mole fraction","0.001","",[],"Nominal Conditions","额定工况"],\r
["r_d_in_nominal","Nominal inlet mass ratio of water droplets to moist air","Nominal inlet mass ratio of water droplets to moist air","0","",[],"Nominal Conditions","额定工况"],\r
["mechanical_efficiency","Mechanical efficiency","Mechanical efficiency","0.9","",[],"Parameters","参数"],\r
["model_evap","Model water droplets evaporation","Model water droplets evaporation","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["RH_ws","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Parameters","参数"],\r
["area_A","Inlet area at port A","Inlet area at port A","0.01","m^2",[],"Parameters","参数"],\r
["area_B","Outlet area at port B","Outlet area at port B","0.01","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"容积式压缩机 (MA)"},\r
{"name":"Turbine (MA)","id":"fluids.moist_air.turbomachinery.turbine","path":"Simscape / Fluids / Moist Air / Turbomachinery","ports":[["A","moist_air"],["R","rotational"],["B","moist_air"],["C","rotational"]],"params":[\r
["parameterization","Turbine map parameterization","Turbine map parameterization","Analytical","",[["Analytical","Analytical - nominal pressure ratio and corrected mass flow rate","Analytical - nominal pressure ratio and corrected mass flow rate"],["Tabulated1D","Tabulated data - flow rate and efficiency vs. pressure ratio","Tabulated data - flow rate and efficiency vs. pressure ratio"],["Tabulated2D","Tabulated data - flow rate and efficiency vs. corrected speed and pressure ratio","Tabulated data - flow rate and efficiency vs. corrected speed and pressure ratio"]],"Turbine Map","涡轮特性图"],\r
["omega_TLU_2","Corrected speed index vector, N","Corrected speed index vector, N","[5000, 6000, 7000, 8000, 9000, 10000, 11000]","rpm",[],"Turbine Map","涡轮特性图"],\r
["variable_nozzle","Model variable nozzle","Model variable nozzle","false","",[["true","true","true"],["false","false","false"]],"Turbine Map","涡轮特性图"],\r
["min_nozzle_opening","Minimum nozzle opening fraction","Minimum nozzle opening fraction","1e-3","",[],"Turbine Map","涡轮特性图"],\r
["max_nozzle_opening","Maximum nozzle opening fraction","Maximum nozzle opening fraction","1","",[],"Turbine Map","涡轮特性图"],\r
["pr_nom","Nominal pressure ratio","Nominal pressure ratio","2","",[],"Flow Rate Data","流量数据"],\r
["mdot_nom","Nominal corrected mass flow rate","Nominal corrected mass flow rate","48","kg/s",[],"Flow Rate Data","流量数据"],\r
["pr_mdot_TLU","Pressure ratio vector, pr","Pressure ratio vector, pr","[1.251, 1.345, 1.442, 1.521, 1.596, 1.692, 1.849, 1.972, 2.1, 2.173, 2.259, 2.3424]","",[],"Flow Rate Data","流量数据"],\r
["mdot_TLU","Corrected mass flow rate vector, mdot(pr)","Corrected mass flow rate vector, mdot(pr)","[39.439, 43.01, 45.556, 46.801, 47.792, 48.388, 48.634, 48.67, 48.689, 48.747, 48.825, 48.912]","kg/s",[],"Flow Rate Data","流量数据"],\r
["pr_mdot_TLU_2","Pressure ratio table, pr(N,beta)","Pressure ratio table, pr(N,beta)","…","",[],"Flow Rate Data","流量数据"],\r
["mdot_TLU_2","Corrected mass flow rate table, mdot(N,beta)","Corrected mass flow rate table, mdot(N,beta)","…","kg/s",[],"Flow Rate Data","流量数据"],\r
["efficiency_constant","Constant isentropic efficiency","Constant isentropic efficiency","0.8","",[],"Efficiency Data","效率数据"],\r
["pr_eta_TLU","Pressure ratio vector, pr","Pressure ratio vector, pr","[1.252, 1.328, 1.425, 1.544, 1.642, 1.757, 1.873, 2.005, 2.1, 2.204, 2.248, 2.28]","",[],"Efficiency Data","效率数据"],\r
["eta_TLU","Isentropic efficiency vector, eta(pr)","Isentropic efficiency vector, eta(pr)","[.559, .61, .673, .741, .788, .835, .869, .895, .908, .899, .854, .751]","",[],"Efficiency Data","效率数据"],\r
["pr_eta_TLU_2","Pressure ratio table, pr(N,beta)","Pressure ratio table, pr(N,beta)","…","",[],"Efficiency Data","效率数据"],\r
["eta_TLU_2","Isentropic efficiency table, eta(N,beta)","Isentropic efficiency table, eta(N,beta)","…","",[],"Efficiency Data","效率数据"],\r
["p_reference","Reference pressure for corrected flow","Reference pressure for corrected flow","0.101325","MPa",[],"Parameters","参数"],\r
["T_reference","Reference temperature for corrected flow","Reference temperature for corrected flow","288.15","K",[],"Parameters","参数"],\r
["RH_reference","Reference relative humidity for corrected flow","Reference relative humidity for corrected flow","0","",[],"Parameters","参数"],\r
["mechanical_efficiency","Mechanical efficiency","Mechanical efficiency","0.9","",[],"Parameters","参数"],\r
["model_cond","Model water vapor condensation","Model water vapor condensation","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["RH_ws","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Parameters","参数"],\r
["fraction_entrained","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Parameters","参数"],\r
["area_A","Inlet area at port A","Inlet area at port A","1","m^2",[],"Parameters","参数"],\r
["area_B","Outlet area at port B","Outlet area at port B","1","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"涡轮机 (MA)"},\r
{"name":"2-Way Directional Valve (MA)","id":"fluids.moist_air.valves_orifices.directional_control_valves.directional_valve_2_way","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Directional Control Valves","ports":[["S","input"],["A","moist_air"],["B","moist_air"]],"params":[\r
["valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Model Parameterization","模型参数化"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Model Parameterization","模型参数化"],\r
["S_max","Spool position at maximum orifice area","Spool position at maximum orifice area","5e-3","m",[],"Model Parameterization","模型参数化"],\r
["del_S_max","Spool travel between closed and open orifice","Spool travel between closed and open orifice","0.005","m",[],"Model Parameterization","模型参数化"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Model Parameterization","模型参数化"],\r
["del_S_Cv_TLU","Spool travel vector","Spool travel vector","[0, .003, .006, .009, .012, .015]","m",[],"Model Parameterization","模型参数化"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Model Parameterization","模型参数化"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Model Parameterization","模型参数化"],\r
["del_S_Kv_TLU","Spool travel vector","Spool travel vector","[0, .003, .006, .009, .012, .015]","m",[],"Model Parameterization","模型参数化"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Model Parameterization","模型参数化"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Model Parameterization","模型参数化"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Model Parameterization","模型参数化"],\r
["del_S_C_TLU","Spool travel vector","Spool travel vector","[0, .003, .006, .009, .012, .015]","m",[],"Model Parameterization","模型参数化"],\r
["C_TLU","Sonic conductance vector","Sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"Model Parameterization","模型参数化"],\r
["B_crit_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 6)","",[],"Model Parameterization","模型参数化"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Model Parameterization","模型参数化"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Model Parameterization","模型参数化"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Model Parameterization","模型参数化"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Model Parameterization","模型参数化"],\r
["del_S_orifice_area_TLU","Spool travel vector","Spool travel vector","[0, .003, .006, .009, .012, .015]","m",[],"Model Parameterization","模型参数化"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Model Parameterization","模型参数化"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Model Parameterization","模型参数化"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Model Parameterization","模型参数化"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Model Parameterization","模型参数化"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Model Parameterization","模型参数化"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Model Parameterization","模型参数化"]\r
],"states":[],"zh":"二通方向阀 (MA)"},\r
{"name":"3-Way Directional Valve (MA)","id":"fluids.moist_air.valves_orifices.directional_control_valves.directional_valve_3_way","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Directional Control Valves","ports":[["S","input"],["A","moist_air"],["P","moist_air"],["T","moist_air"]],"params":[\r
["open_orifices_pos","Positive spool position open connections","Positive spool position open connections","PA","",[["all_closed","All closed","All closed"],["PA_AT_PT","P-A, A-T, P-T","P-A, A-T, P-T"],["PA","P-A","P-A"],["AT","A-T","A-T"],["PT","P-T","P-T"]],"Model Parameterization","模型参数化"],\r
["open_orifices_neg","Negative spool position open connections","Negative spool position open connections","AT","",[["all_closed","All closed","All closed"],["PA_AT_PT","P-A, A-T, P-T","P-A, A-T, P-T"],["PA","P-A","P-A"],["AT","A-T","A-T"],["PT","P-T","P-T"]],"Model Parameterization","模型参数化"],\r
["area_spec","Area characteristics","Area characteristics","Identical","",[["Identical","Identical for all flow paths","Identical for all flow paths"],["Different","Different for each flow path","Different for each flow path"]],"Model Parameterization","模型参数化"],\r
["valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Model Parameterization","模型参数化"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Model Parameterization","模型参数化"],\r
["del_S_max","Spool travel between closed and open orifice","Spool travel between closed and open orifice","0.005","m",[],"Model Parameterization","模型参数化"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Model Parameterization","模型参数化"],\r
["del_S_Cv_TLU","Spool travel vector","Spool travel vector","[0, .003, .006, .009, .012, .015]","m",[],"Model Parameterization","模型参数化"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Model Parameterization","模型参数化"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Model Parameterization","模型参数化"],\r
["del_S_Kv_TLU","Spool travel vector","Spool travel vector","[0, .003, .006, .009, .012, .015]","m",[],"Model Parameterization","模型参数化"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Model Parameterization","模型参数化"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Model Parameterization","模型参数化"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Model Parameterization","模型参数化"],\r
["del_S_C_TLU","Spool travel vector","Spool travel vector","[0, .003, .006, .009, .012, .015]","m",[],"Model Parameterization","模型参数化"],\r
["C_TLU","Sonic conductance vector","Sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"Model Parameterization","模型参数化"],\r
["B_crit_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 6)","",[],"Model Parameterization","模型参数化"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Model Parameterization","模型参数化"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Model Parameterization","模型参数化"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Model Parameterization","模型参数化"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Model Parameterization","模型参数化"],\r
["del_S_orifice_area_TLU","Spool travel vector","Spool travel vector","[0, .003, .006, .009, .012, .015]","m",[],"Model Parameterization","模型参数化"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Model Parameterization","模型参数化"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Model Parameterization","模型参数化"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Model Parameterization","模型参数化"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Model Parameterization","模型参数化"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Model Parameterization","模型参数化"],\r
["area","Cross-sectional area at ports A, P, and T","Cross-sectional area at ports A, P, and T","0.01","m^2",[],"Model Parameterization","模型参数化"],\r
["S_max_PA","Spool position at maximum P-A orifice area","Spool position at maximum P-A orifice area","4.5e-3","m",[],"P-A Orifice","P-A 节流口"],\r
["del_S_max_PA","P-A spool travel between closed and open orifice","P-A spool travel between closed and open orifice","0.005","m",[],"P-A Orifice","P-A 节流口"],\r
["Cv_max_PA","P-A orifice maximum Cv flow coefficient","P-A orifice maximum Cv flow coefficient","4","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_Cv_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["Cv_TLU_PA","P-A orifice Cv flow coefficient vector","P-A orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-A Orifice","P-A 节流口"],\r
["xT_Cv_PA","P-A orifice xT pressure differential ratio factor at choked flow","P-A orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-A Orifice","P-A 节流口"],\r
["Kv_max_PA","P-A orifice maximum Kv flow coefficient","P-A orifice maximum Kv flow coefficient","3.6","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_Kv_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["Kv_TLU_PA","P-A orifice Kv flow coefficient vector","P-A orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-A Orifice","P-A 节流口"],\r
["xT_Kv_PA","P-A orifice xT pressure differential ratio factor at choked flow","P-A orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-A Orifice","P-A 节流口"],\r
["C_max_PA","P-A orifice maximum sonic conductance","P-A orifice maximum sonic conductance","12","l/(bar*s)",[],"P-A Orifice","P-A 节流口"],\r
["B_crit_linear_PA","P-A orifice critical pressure ratio","P-A orifice critical pressure ratio","0.3","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_C_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["C_TLU_PA","P-A orifice sonic conductance vector","P-A orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"P-A Orifice","P-A 节流口"],\r
["B_crit_TLU_PA","P-A orifice critical pressure ratio vector","P-A orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"P-A Orifice","P-A 节流口"],\r
["m_PA","P-A orifice subsonic index","P-A orifice subsonic index","0.5","",[],"P-A Orifice","P-A 节流口"],\r
["T_ref_C_PA","P-A orifice ISO reference temperature","P-A orifice ISO reference temperature","293.15","K",[],"P-A Orifice","P-A 节流口"],\r
["rho_ref_C_PA","P-A orifice ISO reference density","P-A orifice ISO reference density","1.185","kg/m^3",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_max_PA","P-A maximum orifice area","P-A maximum orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["del_S_orifice_area_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_TLU_PA","P-A orifice area vector","P-A orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-A Orifice","P-A 节流口"],\r
["S_max_AT","Spool position at maximum A-T orifice area","Spool position at maximum A-T orifice area","-4.5e-3","m",[],"A-T Orifice","A-T 节流口"],\r
["del_S_max_AT","A-T spool travel between closed and open orifice","A-T spool travel between closed and open orifice","0.005","m",[],"A-T Orifice","A-T 节流口"],\r
["Cv_max_AT","A-T orifice maximum Cv flow coefficient","A-T orifice maximum Cv flow coefficient","4","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_Cv_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["Cv_TLU_AT","A-T orifice Cv flow coefficient vector","A-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"A-T Orifice","A-T 节流口"],\r
["xT_Cv_AT","A-T orifice xT pressure differential ratio factor at choked flow","A-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-T Orifice","A-T 节流口"],\r
["Kv_max_AT","A-T orifice maximum Kv flow coefficient","A-T orifice maximum Kv flow coefficient","3.6","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_Kv_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["Kv_TLU_AT","A-T orifice Kv flow coefficient vector","A-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"A-T Orifice","A-T 节流口"],\r
["xT_Kv_AT","A-T orifice xT pressure differential ratio factor at choked flow","A-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-T Orifice","A-T 节流口"],\r
["C_max_AT","A-T orifice maximum sonic conductance","A-T orifice maximum sonic conductance","12","l/(bar*s)",[],"A-T Orifice","A-T 节流口"],\r
["B_crit_linear_AT","A-T orifice critical pressure ratio","A-T orifice critical pressure ratio","0.3","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_C_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["C_TLU_AT","A-T orifice sonic conductance vector","A-T orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"A-T Orifice","A-T 节流口"],\r
["B_crit_TLU_AT","A-T orifice critical pressure ratio vector","A-T orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"A-T Orifice","A-T 节流口"],\r
["m_AT","A-T orifice subsonic index","A-T orifice subsonic index","0.5","",[],"A-T Orifice","A-T 节流口"],\r
["T_ref_C_AT","A-T orifice ISO reference temperature","A-T orifice ISO reference temperature","293.15","K",[],"A-T Orifice","A-T 节流口"],\r
["rho_ref_C_AT","A-T orifice ISO reference density","A-T orifice ISO reference density","1.185","kg/m^3",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_max_AT","A-T maximum orifice area","A-T maximum orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["del_S_orifice_area_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_TLU_AT","A-T orifice area vector","A-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"A-T Orifice","A-T 节流口"],\r
["S_max_PT","Spool position at maximum P-T orifice area","Spool position at maximum P-T orifice area","4.5e-3","m",[],"P-T Orifice","P-T 节流口"],\r
["del_S_max_PT","P-T spool travel between closed and open orifice","P-T spool travel between closed and open orifice","0.005","m",[],"P-T Orifice","P-T 节流口"],\r
["Cv_max_PT","P-T orifice maximum Cv flow coefficient","P-T orifice maximum Cv flow coefficient","4","",[],"P-T Orifice","P-T 节流口"],\r
["del_S_Cv_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["Cv_TLU_PT","P-T orifice Cv flow coefficient vector","P-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-T Orifice","P-T 节流口"],\r
["xT_Cv_PT","P-T orifice xT pressure differential ratio factor at choked flow","P-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-T Orifice","P-T 节流口"],\r
["Kv_max_PT","P-T orifice maximum Kv flow coefficient","P-T orifice maximum Kv flow coefficient","3.6","",[],"P-T Orifice","P-T 节流口"],\r
["del_S_Kv_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["Kv_TLU_PT","P-T orifice Kv flow coefficient vector","P-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-T Orifice","P-T 节流口"],\r
["xT_Kv_PT","P-T orifice xT pressure differential ratio factor at choked flow","P-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-T Orifice","P-T 节流口"],\r
["C_max_PT","P-T orifice maximum sonic conductance","P-T orifice maximum sonic conductance","12","l/(bar*s)",[],"P-T Orifice","P-T 节流口"],\r
["B_crit_linear_PT","P-T orifice critical pressure ratio","P-T orifice critical pressure ratio","0.3","",[],"P-T Orifice","P-T 节流口"],\r
["del_S_C_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["C_TLU_PT","P-T orifice sonic conductance vector","P-T orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"P-T Orifice","P-T 节流口"],\r
["B_crit_TLU_PT","P-T orifice critical pressure ratio vector","P-T orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"P-T Orifice","P-T 节流口"],\r
["m_PT","P-T orifice subsonic index","P-T orifice subsonic index","0.5","",[],"P-T Orifice","P-T 节流口"],\r
["T_ref_C_PT","P-T orifice ISO reference temperature","P-T orifice ISO reference temperature","293.15","K",[],"P-T Orifice","P-T 节流口"],\r
["rho_ref_C_PT","P-T orifice ISO reference density","P-T orifice ISO reference density","1.185","kg/m^3",[],"P-T Orifice","P-T 节流口"],\r
["orifice_area_max_PT","P-T maximum orifice area","P-T maximum orifice area","1e-4","m^2",[],"P-T Orifice","P-T 节流口"],\r
["del_S_orifice_area_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["orifice_area_TLU_PT","P-T orifice area vector","P-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-T Orifice","P-T 节流口"]\r
],"states":[],"zh":"三通方向阀 (MA)"},\r
{"name":"4-Way 2-Position Directional Valve (MA)","id":"fluids.moist_air.valves_orifices.directional_control_valves.directional_valve_4_way_2_position","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Directional Control Valves","ports":[["S","input"],["A","moist_air"],["B","moist_air"],["P","moist_air"],["T","moist_air"]],"params":[\r
["open_orifices_pos","Positive spool position open connections","Positive spool position open connections","PA_BT","",[["AllClosed","All closed","All closed"],["PA_BT","P-A, B-T","P-A, B-T"],["PA_PB","P-A, P-B","P-A, P-B"],["PB_AT","P-B, A-T","P-B, A-T"],["PA","P-A","P-A"],["PB","P-B","P-B"],["PA_PB_AT_BT","P-A, P-B, A-T, B-T","P-A, P-B, A-T, B-T"]],"Valve Configuration","阀门配置"],\r
["open_orifices_neg","Negative spool position open connections","Negative spool position open connections","PB_AT","",[["AllClosed","All closed","All closed"],["PA_BT","P-A, B-T","P-A, B-T"],["PA_PB","P-A, P-B","P-A, P-B"],["PB_AT","P-B, A-T","P-B, A-T"],["PA","P-A","P-A"],["PB","P-B","P-B"],["PA_PB_AT_BT","P-A, P-B, A-T, B-T","P-A, P-B, A-T, B-T"]],"Valve Configuration","阀门配置"],\r
["area_spec","Area characteristics","Area characteristics","Identical","",[["Identical","Identical for all flow paths","Identical for all flow paths"],["Different","Different for each flow path","Different for each flow path"]],"Model Parameterization","模型参数化"],\r
["valve_parameterization","Orifice parameterization","Orifice parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Model Parameterization","模型参数化"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Model Parameterization","模型参数化"],\r
["del_S_max","Spool travel between closed and open orifice","Spool travel between closed and open orifice","0.005","m",[],"Model Parameterization","模型参数化"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Model Parameterization","模型参数化"],\r
["del_S_Cv_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Model Parameterization","模型参数化"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Model Parameterization","模型参数化"],\r
["del_S_Kv_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Model Parameterization","模型参数化"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Model Parameterization","模型参数化"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Model Parameterization","模型参数化"],\r
["del_S_C_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["C_TLU","Sonic conductance vector","Sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"Model Parameterization","模型参数化"],\r
["B_crit_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 6)","",[],"Model Parameterization","模型参数化"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Model Parameterization","模型参数化"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Model Parameterization","模型参数化"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Model Parameterization","模型参数化"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Model Parameterization","模型参数化"],\r
["del_S_orifice_area_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Model Parameterization","模型参数化"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Model Parameterization","模型参数化"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Model Parameterization","模型参数化"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Model Parameterization","模型参数化"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Model Parameterization","模型参数化"],\r
["area","Cross-sectional area at ports P, T, A, and B","Cross-sectional area at ports P, T, A, and B","0.01","m^2",[],"Model Parameterization","模型参数化"],\r
["S_max_PA","Spool position at maximum P-A orifice area","Spool position at maximum P-A orifice area","5e-3","m",[],"P-A Orifice","P-A 节流口"],\r
["del_S_max_PA","P-A spool travel between closed and open orifice","P-A spool travel between closed and open orifice","0.005","m",[],"P-A Orifice","P-A 节流口"],\r
["Cv_const_PA","P-A constant orifice Cv flow coefficient","P-A constant orifice Cv flow coefficient","4","",[],"P-A Orifice","P-A 节流口"],\r
["Cv_max_PA","P-A orifice maximum Cv flow coefficient","P-A orifice maximum Cv flow coefficient","4","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_Cv_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["Cv_TLU_PA","P-A orifice Cv flow coefficient vector","P-A orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-A Orifice","P-A 节流口"],\r
["xT_Cv_PA","P-A orifice xT pressure differential ratio factor at choked flow","P-A orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-A Orifice","P-A 节流口"],\r
["Kv_const_PA","P-A constant orifice Kv flow coefficient","P-A constant orifice Kv flow coefficient","3.6","",[],"P-A Orifice","P-A 节流口"],\r
["Kv_max_PA","P-A orifice maximum Kv flow coefficient","P-A orifice maximum Kv flow coefficient","3.6","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_Kv_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["Kv_TLU_PA","P-A orifice Kv flow coefficient vector","P-A orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-A Orifice","P-A 节流口"],\r
["xT_Kv_PA","P-A orifice xT pressure differential ratio factor at choked flow","P-A orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-A Orifice","P-A 节流口"],\r
["C_const_PA","P-A constant orifice sonic conductance","P-A constant orifice sonic conductance","12","l/(bar*s)",[],"P-A Orifice","P-A 节流口"],\r
["C_max_PA","P-A orifice maximum sonic conductance","P-A orifice maximum sonic conductance","12","l/(bar*s)",[],"P-A Orifice","P-A 节流口"],\r
["B_crit_const_PA","P-A constant orifice critical pressure ratio","P-A constant orifice critical pressure ratio","0.3","",[],"P-A Orifice","P-A 节流口"],\r
["B_crit_linear_PA","P-A orifice critical pressure ratio","P-A orifice critical pressure ratio","0.3","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_C_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["C_TLU_PA","P-A orifice sonic conductance vector","P-A orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"P-A Orifice","P-A 节流口"],\r
["B_crit_TLU_PA","P-A orifice critical pressure ratio vector","P-A orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"P-A Orifice","P-A 节流口"],\r
["m_PA","P-A orifice subsonic index","P-A orifice subsonic index","0.5","",[],"P-A Orifice","P-A 节流口"],\r
["T_ref_C_PA","P-A orifice ISO reference temperature","P-A orifice ISO reference temperature","293.15","K",[],"P-A Orifice","P-A 节流口"],\r
["rho_ref_C_PA","P-A orifice ISO reference density","P-A orifice ISO reference density","1.185","kg/m^3",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_const_PA","P-A constant orifice area","P-A constant orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_max_PA","P-A maximum orifice area","P-A maximum orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["del_S_orifice_area_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_TLU_PA","P-A orifice area vector","P-A orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-A Orifice","P-A 节流口"],\r
["S_max_PB","Spool position at maximum P-B orifice area","Spool position at maximum P-B orifice area","-5e-3","m",[],"P-B Orifice","P-B 节流口"],\r
["del_S_max_PB","P-B spool travel between closed and open orifice","P-B spool travel between closed and open orifice","0.005","m",[],"P-B Orifice","P-B 节流口"],\r
["Cv_const_PB","P-B constant orifice Cv flow coefficient","P-B constant orifice Cv flow coefficient","4","",[],"P-B Orifice","P-B 节流口"],\r
["Cv_max_PB","P-B orifice maximum Cv flow coefficient","P-B orifice maximum Cv flow coefficient","4","",[],"P-B Orifice","P-B 节流口"],\r
["del_S_Cv_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["Cv_TLU_PB","P-B orifice Cv flow coefficient vector","P-B orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-B Orifice","P-B 节流口"],\r
["xT_Cv_PB","P-B orifice xT pressure differential ratio factor at choked flow","P-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-B Orifice","P-B 节流口"],\r
["Kv_const_PB","P-B constant orifice Kv flow coefficient","P-B constant orifice Kv flow coefficient","3.6","",[],"P-B Orifice","P-B 节流口"],\r
["Kv_max_PB","P-B orifice maximum Kv flow coefficient","P-B orifice maximum Kv flow coefficient","3.6","",[],"P-B Orifice","P-B 节流口"],\r
["del_S_Kv_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["Kv_TLU_PB","P-B orifice Kv flow coefficient vector","P-B orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-B Orifice","P-B 节流口"],\r
["xT_Kv_PB","P-B orifice xT pressure differential ratio factor at choked flow","P-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-B Orifice","P-B 节流口"],\r
["C_const_PB","P-B constant orifice sonic conductance","P-B constant orifice sonic conductance","12","l/(bar*s)",[],"P-B Orifice","P-B 节流口"],\r
["C_max_PB","P-B orifice maximum sonic conductance","P-B orifice maximum sonic conductance","12","l/(bar*s)",[],"P-B Orifice","P-B 节流口"],\r
["B_crit_const_PB","P-B constant orifice critical pressure ratio","P-B constant orifice critical pressure ratio","0.3","",[],"P-B Orifice","P-B 节流口"],\r
["B_crit_linear_PB","P-B orifice critical pressure ratio","P-B orifice critical pressure ratio","0.3","",[],"P-B Orifice","P-B 节流口"],\r
["del_S_C_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["C_TLU_PB","P-B orifice sonic conductance vector","P-B orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"P-B Orifice","P-B 节流口"],\r
["B_crit_TLU_PB","P-B orifice critical pressure ratio vector","P-B orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"P-B Orifice","P-B 节流口"],\r
["m_PB","P-B orifice subsonic index","P-B orifice subsonic index","0.5","",[],"P-B Orifice","P-B 节流口"],\r
["T_ref_C_PB","P-B orifice ISO reference temperature","P-B orifice ISO reference temperature","293.15","K",[],"P-B Orifice","P-B 节流口"],\r
["rho_ref_C_PB","P-B orifice ISO reference density","P-B orifice ISO reference density","1.185","kg/m^3",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_const_PB","P-B constant orifice area","P-B constant orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_max_PB","P-B maximum orifice area","P-B maximum orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["del_S_orifice_area_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_TLU_PB","P-B orifice area vector","P-B orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-B Orifice","P-B 节流口"],\r
["S_max_AT","Spool position at maximum A-T orifice area","Spool position at maximum A-T orifice area","-5e-3","m",[],"A-T Orifice","A-T 节流口"],\r
["del_S_max_AT","A-T spool travel between closed and open orifice","A-T spool travel between closed and open orifice","0.005","m",[],"A-T Orifice","A-T 节流口"],\r
["Cv_const_AT","A-T constant orifice Cv flow coefficient","A-T constant orifice Cv flow coefficient","4","",[],"A-T Orifice","A-T 节流口"],\r
["Cv_max_AT","A-T orifice maximum Cv flow coefficient","A-T orifice maximum Cv flow coefficient","4","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_Cv_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["Cv_TLU_AT","A-T orifice Cv flow coefficient vector","A-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"A-T Orifice","A-T 节流口"],\r
["xT_Cv_AT","A-T orifice xT pressure differential ratio factor at choked flow","A-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-T Orifice","A-T 节流口"],\r
["Kv_const_AT","A-T constant orifice Kv flow coefficient","A-T constant orifice Kv flow coefficient","3.6","",[],"A-T Orifice","A-T 节流口"],\r
["Kv_max_AT","A-T orifice maximum Kv flow coefficient","A-T orifice maximum Kv flow coefficient","3.6","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_Kv_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["Kv_TLU_AT","A-T orifice Kv flow coefficient vector","A-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"A-T Orifice","A-T 节流口"],\r
["xT_Kv_AT","A-T orifice xT pressure differential ratio factor at choked flow","A-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-T Orifice","A-T 节流口"],\r
["C_const_AT","A-T constant orifice sonic conductance","A-T constant orifice sonic conductance","12","l/(bar*s)",[],"A-T Orifice","A-T 节流口"],\r
["C_max_AT","A-T orifice maximum sonic conductance","A-T orifice maximum sonic conductance","12","l/(bar*s)",[],"A-T Orifice","A-T 节流口"],\r
["B_crit_const_AT","A-T constant orifice critical pressure ratio","A-T constant orifice critical pressure ratio","0.3","",[],"A-T Orifice","A-T 节流口"],\r
["B_crit_linear_AT","A-T orifice critical pressure ratio","A-T orifice critical pressure ratio","0.3","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_C_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["C_TLU_AT","A-T orifice sonic conductance vector","A-T orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"A-T Orifice","A-T 节流口"],\r
["B_crit_TLU_AT","A-T orifice critical pressure ratio vector","A-T orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"A-T Orifice","A-T 节流口"],\r
["m_AT","A-T orifice subsonic index","A-T orifice subsonic index","0.5","",[],"A-T Orifice","A-T 节流口"],\r
["T_ref_C_AT","A-T orifice ISO reference temperature","A-T orifice ISO reference temperature","293.15","K",[],"A-T Orifice","A-T 节流口"],\r
["rho_ref_C_AT","A-T orifice ISO reference density","A-T orifice ISO reference density","1.185","kg/m^3",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_const_AT","A-T constant orifice area","A-T constant orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_max_AT","A-T maximum orifice area","A-T maximum orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["del_S_orifice_area_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_TLU_AT","A-T orifice area vector","A-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"A-T Orifice","A-T 节流口"],\r
["S_max_BT","Spool position at maximum B-T orifice area","Spool position at maximum B-T orifice area","5e-3","m",[],"B-T Orifice","B-T 节流口"],\r
["del_S_max_BT","B-T spool travel between closed and open orifice","B-T spool travel between closed and open orifice","0.005","m",[],"B-T Orifice","B-T 节流口"],\r
["Cv_const_BT","B-T constant orifice Cv flow coefficient","B-T constant orifice Cv flow coefficient","4","",[],"B-T Orifice","B-T 节流口"],\r
["Cv_max_BT","B-T orifice maximum Cv flow coefficient","B-T orifice maximum Cv flow coefficient","4","",[],"B-T Orifice","B-T 节流口"],\r
["del_S_Cv_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["Cv_TLU_BT","B-T orifice Cv flow coefficient vector","B-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"B-T Orifice","B-T 节流口"],\r
["xT_Cv_BT","B-T orifice xT pressure differential ratio factor at choked flow","B-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"B-T Orifice","B-T 节流口"],\r
["Kv_const_BT","B-T constant orifice Kv flow coefficient","B-T constant orifice Kv flow coefficient","3.6","",[],"B-T Orifice","B-T 节流口"],\r
["Kv_max_BT","B-T orifice maximum Kv flow coefficient","B-T orifice maximum Kv flow coefficient","3.6","",[],"B-T Orifice","B-T 节流口"],\r
["del_S_Kv_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["Kv_TLU_BT","B-T orifice Kv flow coefficient vector","B-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"B-T Orifice","B-T 节流口"],\r
["xT_Kv_BT","B-T orifice xT pressure differential ratio factor at choked flow","B-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"B-T Orifice","B-T 节流口"],\r
["C_const_BT","B-T constant orifice sonic conductance","B-T constant orifice sonic conductance","12","l/(bar*s)",[],"B-T Orifice","B-T 节流口"],\r
["C_max_BT","B-T orifice maximum sonic conductance","B-T orifice maximum sonic conductance","12","l/(bar*s)",[],"B-T Orifice","B-T 节流口"],\r
["B_crit_const_BT","B-T constant orifice critical pressure ratio","B-T constant orifice critical pressure ratio","0.3","",[],"B-T Orifice","B-T 节流口"],\r
["B_crit_linear_BT","B-T orifice critical pressure ratio","B-T orifice critical pressure ratio","0.3","",[],"B-T Orifice","B-T 节流口"],\r
["del_S_C_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["C_TLU_BT","B-T orifice sonic conductance vector","B-T orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"B-T Orifice","B-T 节流口"],\r
["B_crit_TLU_BT","B-T orifice critical pressure ratio vector","B-T orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"B-T Orifice","B-T 节流口"],\r
["m_BT","B-T orifice subsonic index","B-T orifice subsonic index","0.5","",[],"B-T Orifice","B-T 节流口"],\r
["T_ref_C_BT","B-T orifice ISO reference temperature","B-T orifice ISO reference temperature","293.15","K",[],"B-T Orifice","B-T 节流口"],\r
["rho_ref_C_BT","B-T orifice ISO reference density","B-T orifice ISO reference density","1.185","kg/m^3",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_const_BT","B-T constant orifice area","B-T constant orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_max_BT","B-T maximum orifice area","B-T maximum orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["del_S_orifice_area_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_TLU_BT","B-T orifice area vector","B-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"B-T Orifice","B-T 节流口"]\r
],"states":[],"zh":"二位四通方向阀 (MA)"},\r
{"name":"4-Way 3-Position Directional Valve (MA)","id":"fluids.moist_air.valves_orifices.directional_control_valves.directional_valve_4_way_3_position","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Directional Control Valves","ports":[["S","input"],["A","moist_air"],["B","moist_air"],["P","moist_air"],["T","moist_air"]],"params":[\r
["open_orifices_pos","Positive spool position open connections","Positive spool position open connections","PA_BT","",[["PA_BT","P-A, B-T","P-A, B-T"],["PA_PB","P-A, P-B","P-A, P-B"],["PB_AT","P-B, A-T","P-B, A-T"],["PA","P-A","P-A"],["PB","P-B","P-B"],["PA_PB_AB","P-A, P-B, A-B","P-A, P-B, A-B"]],"Valve Configuration","阀门配置"],\r
["open_orifices_neu","Neutral spool position open connections","Neutral spool position open connections","AllClosed","",[["AllClosed","All closed","All closed"],["PA_PB_AT_BT","P-A, P-B, A-T, B-T","P-A, P-B, A-T, B-T"],["AT_BT","A-T, B-T","A-T, B-T"],["PA_AT","P-A, A-T","P-A, A-T"],["PA_BT","P-A, B-T","P-A, B-T"],["PA_PB","P-A, P-B","P-A, P-B"],["PB_AT","P-B, A-T","P-B, A-T"],["PB_BT","P-B, B-T","P-B, B-T"],["AT","A-T","A-T"],["BT","B-T","B-T"],["PA","P-A","P-A"],["PB","P-B","P-B"],["PT","P-T","P-T"],["PA_AT_PT","P-A, A-T, P-T","P-A, A-T, P-T"],["PA_PB_AB","P-A, P-B, A-B","P-A, P-B, A-B"],["PB_BT_PT","P-B, B-T, P-T","P-B, B-T, P-T"],["PA_PB_AT_BT_PT","P-A, P-B, A-T, B-T, P-T","P-A, P-B, A-T, B-T, P-T"]],"Valve Configuration","阀门配置"],\r
["open_orifices_neg","Negative spool position open connections","Negative spool position open connections","PB_AT","",[["PA_BT","P-A, B-T","P-A, B-T"],["PA_PB","P-A, P-B","P-A, P-B"],["PB_AT","P-B, A-T","P-B, A-T"],["PA","P-A","P-A"],["PB","P-B","P-B"],["PA_PB_AB","P-A, P-B, A-B","P-A, P-B, A-B"]],"Valve Configuration","阀门配置"],\r
["neutral_assert_action","Consistency check for neutral spool position open connections","Consistency check for neutral spool position open connections","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Valve Configuration","阀门配置"],\r
["area_spec","Area characteristics","Area characteristics","Identical","",[["Identical","Identical for all flow paths","Identical for all flow paths"],["Different","Different for each flow path","Different for each flow path"]],"Model Parameterization","模型参数化"],\r
["valve_parameterization","Orifice parameterization","Orifice parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Model Parameterization","模型参数化"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Model Parameterization","模型参数化"],\r
["del_S_max","Spool travel between closed and open orifice","Spool travel between closed and open orifice","0.005","m",[],"Model Parameterization","模型参数化"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Model Parameterization","模型参数化"],\r
["del_S_Cv_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Model Parameterization","模型参数化"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Model Parameterization","模型参数化"],\r
["del_S_Kv_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Model Parameterization","模型参数化"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Model Parameterization","模型参数化"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Model Parameterization","模型参数化"],\r
["del_S_C_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["C_TLU","Sonic conductance vector","Sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"Model Parameterization","模型参数化"],\r
["B_crit_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 6)","",[],"Model Parameterization","模型参数化"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Model Parameterization","模型参数化"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Model Parameterization","模型参数化"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Model Parameterization","模型参数化"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Model Parameterization","模型参数化"],\r
["del_S_orifice_area_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Model Parameterization","模型参数化"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Model Parameterization","模型参数化"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Model Parameterization","模型参数化"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Model Parameterization","模型参数化"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Model Parameterization","模型参数化"],\r
["area","Cross-sectional area at ports P, T, A, and B","Cross-sectional area at ports P, T, A, and B","0.01","m^2",[],"Model Parameterization","模型参数化"],\r
["S_max_PA","Spool position at maximum P-A orifice area","Spool position at maximum P-A orifice area","7.5e-3","m",[],"P-A Orifice","P-A 节流口"],\r
["del_S_max_PA","P-A spool travel between closed and open orifice","P-A spool travel between closed and open orifice","0.005","m",[],"P-A Orifice","P-A 节流口"],\r
["Cv_const_PA","P-A constant orifice Cv flow coefficient","P-A constant orifice Cv flow coefficient","4","",[],"P-A Orifice","P-A 节流口"],\r
["Cv_max_PA","P-A orifice maximum Cv flow coefficient","P-A orifice maximum Cv flow coefficient","4","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_Cv_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["Cv_TLU_PA","P-A orifice Cv flow coefficient vector","P-A orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-A Orifice","P-A 节流口"],\r
["xT_Cv_PA","P-A orifice xT pressure differential ratio factor at choked flow","P-A orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-A Orifice","P-A 节流口"],\r
["Kv_const_PA","P-A constant orifice Kv flow coefficient","P-A constant orifice Kv flow coefficient","3.6","",[],"P-A Orifice","P-A 节流口"],\r
["Kv_max_PA","P-A orifice maximum Kv flow coefficient","P-A orifice maximum Kv flow coefficient","3.6","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_Kv_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["Kv_TLU_PA","P-A orifice Kv flow coefficient vector","P-A orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-A Orifice","P-A 节流口"],\r
["xT_Kv_PA","P-A orifice xT pressure differential ratio factor at choked flow","P-A orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-A Orifice","P-A 节流口"],\r
["C_const_PA","P-A constant orifice sonic conductance","P-A constant orifice sonic conductance","12","l/(bar*s)",[],"P-A Orifice","P-A 节流口"],\r
["C_max_PA","P-A orifice maximum sonic conductance","P-A orifice maximum sonic conductance","12","l/(bar*s)",[],"P-A Orifice","P-A 节流口"],\r
["B_crit_const_PA","P-A constant orifice critical pressure ratio","P-A constant orifice critical pressure ratio","0.3","",[],"P-A Orifice","P-A 节流口"],\r
["B_crit_linear_PA","P-A orifice critical pressure ratio","P-A orifice critical pressure ratio","0.3","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_C_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["C_TLU_PA","P-A orifice sonic conductance vector","P-A orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"P-A Orifice","P-A 节流口"],\r
["B_crit_TLU_PA","P-A orifice critical pressure ratio vector","P-A orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"P-A Orifice","P-A 节流口"],\r
["m_PA","P-A orifice subsonic index","P-A orifice subsonic index","0.5","",[],"P-A Orifice","P-A 节流口"],\r
["T_ref_C_PA","P-A orifice ISO reference temperature","P-A orifice ISO reference temperature","293.15","K",[],"P-A Orifice","P-A 节流口"],\r
["rho_ref_C_PA","P-A orifice ISO reference density","P-A orifice ISO reference density","1.185","kg/m^3",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_const_PA","P-A constant orifice area","P-A constant orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_max_PA","P-A maximum orifice area","P-A maximum orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["del_S_orifice_area_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_TLU_PA","P-A orifice area vector","P-A orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-A Orifice","P-A 节流口"],\r
["S_max_PB","Spool position at maximum P-B orifice area","Spool position at maximum P-B orifice area","-7.5e-3","m",[],"P-B Orifice","P-B 节流口"],\r
["del_S_max_PB","P-B spool travel between closed and open orifice","P-B spool travel between closed and open orifice","0.005","m",[],"P-B Orifice","P-B 节流口"],\r
["Cv_const_PB","P-B constant orifice Cv flow coefficient","P-B constant orifice Cv flow coefficient","4","",[],"P-B Orifice","P-B 节流口"],\r
["Cv_max_PB","P-B orifice maximum Cv flow coefficient","P-B orifice maximum Cv flow coefficient","4","",[],"P-B Orifice","P-B 节流口"],\r
["del_S_Cv_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["Cv_TLU_PB","P-B orifice Cv flow coefficient vector","P-B orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-B Orifice","P-B 节流口"],\r
["xT_Cv_PB","P-B orifice xT pressure differential ratio factor at choked flow","P-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-B Orifice","P-B 节流口"],\r
["Kv_const_PB","P-B constant orifice Kv flow coefficient","P-B constant orifice Kv flow coefficient","3.6","",[],"P-B Orifice","P-B 节流口"],\r
["Kv_max_PB","P-B orifice maximum Kv flow coefficient","P-B orifice maximum Kv flow coefficient","3.6","",[],"P-B Orifice","P-B 节流口"],\r
["del_S_Kv_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["Kv_TLU_PB","P-B orifice Kv flow coefficient vector","P-B orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-B Orifice","P-B 节流口"],\r
["xT_Kv_PB","P-B orifice xT pressure differential ratio factor at choked flow","P-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-B Orifice","P-B 节流口"],\r
["C_const_PB","P-B constant orifice sonic conductance","P-B constant orifice sonic conductance","12","l/(bar*s)",[],"P-B Orifice","P-B 节流口"],\r
["C_max_PB","P-B orifice maximum sonic conductance","P-B orifice maximum sonic conductance","12","l/(bar*s)",[],"P-B Orifice","P-B 节流口"],\r
["B_crit_const_PB","P-B constant orifice critical pressure ratio","P-B constant orifice critical pressure ratio","0.3","",[],"P-B Orifice","P-B 节流口"],\r
["B_crit_linear_PB","P-B orifice critical pressure ratio","P-B orifice critical pressure ratio","0.3","",[],"P-B Orifice","P-B 节流口"],\r
["del_S_C_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["C_TLU_PB","P-B orifice sonic conductance vector","P-B orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"P-B Orifice","P-B 节流口"],\r
["B_crit_TLU_PB","P-B orifice critical pressure ratio vector","P-B orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"P-B Orifice","P-B 节流口"],\r
["m_PB","P-B orifice subsonic index","P-B orifice subsonic index","0.5","",[],"P-B Orifice","P-B 节流口"],\r
["T_ref_C_PB","P-B orifice ISO reference temperature","P-B orifice ISO reference temperature","293.15","K",[],"P-B Orifice","P-B 节流口"],\r
["rho_ref_C_PB","P-B orifice ISO reference density","P-B orifice ISO reference density","1.185","kg/m^3",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_const_PB","P-B constant orifice area","P-B constant orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_max_PB","P-B maximum orifice area","P-B maximum orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["del_S_orifice_area_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_TLU_PB","P-B orifice area vector","P-B orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-B Orifice","P-B 节流口"],\r
["S_max_AB","Spool position at maximum A-B orifice area","Spool position at maximum A-B orifice area","7.5e-3","m",[],"A-B Orifice","A-B 节流口"],\r
["del_S_max_AB","A-B spool travel between closed and open orifice","A-B spool travel between closed and open orifice","0.005","m",[],"A-B Orifice","A-B 节流口"],\r
["Cv_const_AB","A-B constant orifice Cv flow coefficient","A-B constant orifice Cv flow coefficient","4","",[],"A-B Orifice","A-B 节流口"],\r
["Cv_max_AB","A-B orifice maximum Cv flow coefficient","A-B orifice maximum Cv flow coefficient","4","",[],"A-B Orifice","A-B 节流口"],\r
["del_S_Cv_TLU_AB","A-B orifice spool travel vector","A-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-B Orifice","A-B 节流口"],\r
["Cv_TLU_AB","A-B orifice Cv flow coefficient vector","A-B orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"A-B Orifice","A-B 节流口"],\r
["xT_Cv_AB","A-B orifice xT pressure differential ratio factor at choked flow","A-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-B Orifice","A-B 节流口"],\r
["Kv_const_AB","A-B constant orifice Kv flow coefficient","A-B constant orifice Kv flow coefficient","3.6","",[],"A-B Orifice","A-B 节流口"],\r
["Kv_max_AB","A-B orifice maximum Kv flow coefficient","A-B orifice maximum Kv flow coefficient","3.6","",[],"A-B Orifice","A-B 节流口"],\r
["del_S_Kv_TLU_AB","A-B orifice spool travel vector","A-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-B Orifice","A-B 节流口"],\r
["Kv_TLU_AB","A-B orifice Kv flow coefficient vector","A-B orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"A-B Orifice","A-B 节流口"],\r
["xT_Kv_AB","A-B orifice xT pressure differential ratio factor at choked flow","A-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-B Orifice","A-B 节流口"],\r
["C_const_AB","A-B constant orifice sonic conductance","A-B constant orifice sonic conductance","12","l/(bar*s)",[],"A-B Orifice","A-B 节流口"],\r
["C_max_AB","A-B orifice maximum sonic conductance","A-B orifice maximum sonic conductance","12","l/(bar*s)",[],"A-B Orifice","A-B 节流口"],\r
["B_crit_const_AB","A-B constant orifice critical pressure ratio","A-B constant orifice critical pressure ratio","0.3","",[],"A-B Orifice","A-B 节流口"],\r
["B_crit_linear_AB","A-B orifice critical pressure ratio","A-B orifice critical pressure ratio","0.3","",[],"A-B Orifice","A-B 节流口"],\r
["del_S_C_TLU_AB","A-B orifice spool travel vector","A-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-B Orifice","A-B 节流口"],\r
["C_TLU_AB","A-B orifice sonic conductance vector","A-B orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"A-B Orifice","A-B 节流口"],\r
["B_crit_TLU_AB","A-B orifice critical pressure ratio vector","A-B orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"A-B Orifice","A-B 节流口"],\r
["m_AB","A-B orifice subsonic index","A-B orifice subsonic index","0.5","",[],"A-B Orifice","A-B 节流口"],\r
["T_ref_C_AB","A-B orifice ISO reference temperature","A-B orifice ISO reference temperature","293.15","K",[],"A-B Orifice","A-B 节流口"],\r
["rho_ref_C_AB","A-B orifice ISO reference density","A-B orifice ISO reference density","1.185","kg/m^3",[],"A-B Orifice","A-B 节流口"],\r
["orifice_area_const_AB","A-B constant orifice area","A-B constant orifice area","1e-4","m^2",[],"A-B Orifice","A-B 节流口"],\r
["orifice_area_max_AB","A-B maximum orifice area","A-B maximum orifice area","1e-4","m^2",[],"A-B Orifice","A-B 节流口"],\r
["del_S_orifice_area_TLU_AB","A-B orifice spool travel vector","A-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-B Orifice","A-B 节流口"],\r
["orifice_area_TLU_AB","A-B orifice area vector","A-B orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"A-B Orifice","A-B 节流口"],\r
["S_max_AT","Spool position at maximum A-T orifice area","Spool position at maximum A-T orifice area","-7.5e-3","m",[],"A-T Orifice","A-T 节流口"],\r
["del_S_max_AT","A-T spool travel between closed and open orifice","A-T spool travel between closed and open orifice","0.005","m",[],"A-T Orifice","A-T 节流口"],\r
["Cv_const_AT","A-T constant orifice Cv flow coefficient","A-T constant orifice Cv flow coefficient","4","",[],"A-T Orifice","A-T 节流口"],\r
["Cv_max_AT","A-T orifice maximum Cv flow coefficient","A-T orifice maximum Cv flow coefficient","4","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_Cv_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["Cv_TLU_AT","A-T orifice Cv flow coefficient vector","A-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"A-T Orifice","A-T 节流口"],\r
["xT_Cv_AT","A-T orifice xT pressure differential ratio factor at choked flow","A-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-T Orifice","A-T 节流口"],\r
["Kv_const_AT","A-T constant orifice Kv flow coefficient","A-T constant orifice Kv flow coefficient","3.6","",[],"A-T Orifice","A-T 节流口"],\r
["Kv_max_AT","A-T orifice maximum Kv flow coefficient","A-T orifice maximum Kv flow coefficient","3.6","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_Kv_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["Kv_TLU_AT","A-T orifice Kv flow coefficient vector","A-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"A-T Orifice","A-T 节流口"],\r
["xT_Kv_AT","A-T orifice xT pressure differential ratio factor at choked flow","A-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-T Orifice","A-T 节流口"],\r
["C_const_AT","A-T constant orifice sonic conductance","A-T constant orifice sonic conductance","12","l/(bar*s)",[],"A-T Orifice","A-T 节流口"],\r
["C_max_AT","A-T orifice maximum sonic conductance","A-T orifice maximum sonic conductance","12","l/(bar*s)",[],"A-T Orifice","A-T 节流口"],\r
["B_crit_const_AT","A-T constant orifice critical pressure ratio","A-T constant orifice critical pressure ratio","0.3","",[],"A-T Orifice","A-T 节流口"],\r
["B_crit_linear_AT","A-T orifice critical pressure ratio","A-T orifice critical pressure ratio","0.3","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_C_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["C_TLU_AT","A-T orifice sonic conductance vector","A-T orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"A-T Orifice","A-T 节流口"],\r
["B_crit_TLU_AT","A-T orifice critical pressure ratio vector","A-T orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"A-T Orifice","A-T 节流口"],\r
["m_AT","A-T orifice subsonic index","A-T orifice subsonic index","0.5","",[],"A-T Orifice","A-T 节流口"],\r
["T_ref_C_AT","A-T orifice ISO reference temperature","A-T orifice ISO reference temperature","293.15","K",[],"A-T Orifice","A-T 节流口"],\r
["rho_ref_C_AT","A-T orifice ISO reference density","A-T orifice ISO reference density","1.185","kg/m^3",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_const_AT","A-T constant orifice area","A-T constant orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_max_AT","A-T maximum orifice area","A-T maximum orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["del_S_orifice_area_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_TLU_AT","A-T orifice area vector","A-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"A-T Orifice","A-T 节流口"],\r
["S_max_BT","Spool position at maximum B-T orifice area","Spool position at maximum B-T orifice area","7.5e-3","m",[],"B-T Orifice","B-T 节流口"],\r
["del_S_max_BT","B-T spool travel between closed and open orifice","B-T spool travel between closed and open orifice","0.005","m",[],"B-T Orifice","B-T 节流口"],\r
["Cv_const_BT","B-T constant orifice Cv flow coefficient","B-T constant orifice Cv flow coefficient","4","",[],"B-T Orifice","B-T 节流口"],\r
["Cv_max_BT","B-T orifice maximum Cv flow coefficient","B-T orifice maximum Cv flow coefficient","4","",[],"B-T Orifice","B-T 节流口"],\r
["del_S_Cv_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["Cv_TLU_BT","B-T orifice Cv flow coefficient vector","B-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"B-T Orifice","B-T 节流口"],\r
["xT_Cv_BT","B-T orifice xT pressure differential ratio factor at choked flow","B-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"B-T Orifice","B-T 节流口"],\r
["Kv_const_BT","B-T constant orifice Kv flow coefficient","B-T constant orifice Kv flow coefficient","3.6","",[],"B-T Orifice","B-T 节流口"],\r
["Kv_max_BT","B-T orifice maximum Kv flow coefficient","B-T orifice maximum Kv flow coefficient","3.6","",[],"B-T Orifice","B-T 节流口"],\r
["del_S_Kv_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["Kv_TLU_BT","B-T orifice Kv flow coefficient vector","B-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"B-T Orifice","B-T 节流口"],\r
["xT_Kv_BT","B-T orifice xT pressure differential ratio factor at choked flow","B-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"B-T Orifice","B-T 节流口"],\r
["C_const_BT","B-T constant orifice sonic conductance","B-T constant orifice sonic conductance","12","l/(bar*s)",[],"B-T Orifice","B-T 节流口"],\r
["C_max_BT","B-T orifice maximum sonic conductance","B-T orifice maximum sonic conductance","12","l/(bar*s)",[],"B-T Orifice","B-T 节流口"],\r
["B_crit_const_BT","B-T constant orifice critical pressure ratio","B-T constant orifice critical pressure ratio","0.3","",[],"B-T Orifice","B-T 节流口"],\r
["B_crit_linear_BT","B-T orifice critical pressure ratio","B-T orifice critical pressure ratio","0.3","",[],"B-T Orifice","B-T 节流口"],\r
["del_S_C_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["C_TLU_BT","B-T orifice sonic conductance vector","B-T orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"B-T Orifice","B-T 节流口"],\r
["B_crit_TLU_BT","B-T orifice critical pressure ratio vector","B-T orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"B-T Orifice","B-T 节流口"],\r
["m_BT","B-T orifice subsonic index","B-T orifice subsonic index","0.5","",[],"B-T Orifice","B-T 节流口"],\r
["T_ref_C_BT","B-T orifice ISO reference temperature","B-T orifice ISO reference temperature","293.15","K",[],"B-T Orifice","B-T 节流口"],\r
["rho_ref_C_BT","B-T orifice ISO reference density","B-T orifice ISO reference density","1.185","kg/m^3",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_const_BT","B-T constant orifice area","B-T constant orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_max_BT","B-T maximum orifice area","B-T maximum orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["del_S_orifice_area_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_TLU_BT","B-T orifice area vector","B-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"B-T Orifice","B-T 节流口"],\r
["S_max_PT","Spool position at maximum P-T orifice area","Spool position at maximum P-T orifice area","0","m",[],"P-T Orifice","P-T 节流口"],\r
["del_S_max_PT","P-T spool travel between closed and open orifice","P-T spool travel between closed and open orifice","0.005","m",[],"P-T Orifice","P-T 节流口"],\r
["Cv_max_PT","P-T orifice maximum Cv flow coefficient","P-T orifice maximum Cv flow coefficient","4","",[],"P-T Orifice","P-T 节流口"],\r
["del_S_Cv_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["Cv_TLU_PT","P-T orifice Cv flow coefficient vector","P-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-T Orifice","P-T 节流口"],\r
["xT_Cv_PT","P-T orifice xT pressure differential ratio factor at choked flow","P-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-T Orifice","P-T 节流口"],\r
["Kv_max_PT","P-T orifice maximum Kv flow coefficient","P-T orifice maximum Kv flow coefficient","3.6","",[],"P-T Orifice","P-T 节流口"],\r
["del_S_Kv_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["Kv_TLU_PT","P-T orifice Kv flow coefficient vector","P-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-T Orifice","P-T 节流口"],\r
["xT_Kv_PT","P-T orifice xT pressure differential ratio factor at choked flow","P-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-T Orifice","P-T 节流口"],\r
["C_max_PT","P-T orifice maximum sonic conductance","P-T orifice maximum sonic conductance","12","l/(bar*s)",[],"P-T Orifice","P-T 节流口"],\r
["B_crit_linear_PT","P-T orifice critical pressure ratio","P-T orifice critical pressure ratio","0.3","",[],"P-T Orifice","P-T 节流口"],\r
["del_S_C_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["C_TLU_PT","P-T orifice sonic conductance vector","P-T orifice sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"P-T Orifice","P-T 节流口"],\r
["B_crit_TLU_PT","P-T orifice critical pressure ratio vector","P-T orifice critical pressure ratio vector","0.3 * ones(1, 6)","",[],"P-T Orifice","P-T 节流口"],\r
["m_PT","P-T orifice subsonic index","P-T orifice subsonic index","0.5","",[],"P-T Orifice","P-T 节流口"],\r
["T_ref_C_PT","P-T orifice ISO reference temperature","P-T orifice ISO reference temperature","293.15","K",[],"P-T Orifice","P-T 节流口"],\r
["rho_ref_C_PT","P-T orifice ISO reference density","P-T orifice ISO reference density","1.185","kg/m^3",[],"P-T Orifice","P-T 节流口"],\r
["orifice_area_max_PT","P-T maximum orifice area","P-T maximum orifice area","1e-4","m^2",[],"P-T Orifice","P-T 节流口"],\r
["del_S_orifice_area_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["orifice_area_TLU_PT","P-T orifice area vector","P-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-T Orifice","P-T 节流口"],\r
["C_const_PT","P-T constant orifice sonic conductance","P-T constant orifice sonic conductance","12","l/(bar*s)",[],"P-T Orifice","P-T 节流口"],\r
["B_crit_const_PT","P-T constant orifice critical pressure ratio","P-T constant orifice critical pressure ratio","0.3","",[],"P-T Orifice","P-T 节流口"]\r
],"states":[],"zh":"三位四通方向阀 (MA)"},\r
{"name":"Check Valve (MA)","id":"fluids.moist_air.valves_orifices.directional_control_valves.check_valve","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Directional Control Valves","ports":[["A","moist_air"],["B","moist_air"]],"params":[\r
["valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Parameters","参数"],\r
["opening_pressure_spec","Opening pressure specification","Opening pressure specification","PressureDifferential","",[["PressureDifferential","Pressure differential","Pressure differential"],["PressureA","Gauge pressure at port A","Gauge pressure at port A"]],"Parameters","参数"],\r
["p_crack_differential","Cracking pressure differential","Cracking pressure differential","0.01","MPa",[],"Parameters","参数"],\r
["p_crack_gauge","Cracking pressure (gauge)","Cracking pressure (gauge)","0.1","MPa",[],"Parameters","参数"],\r
["p_max_differential","Maximum opening pressure differential","Maximum opening pressure differential","0.1","MPa",[],"Parameters","参数"],\r
["p_max_gauge","Maximum opening pressure (gauge)","Maximum opening pressure (gauge)","0.2","MPa",[],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["p_diff_Cv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_Cv_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["p_diff_Kv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_Kv_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["p_diff_C_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_C_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["C_TLU","Sonic conductance vector","Sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 6)","",[],"Parameters","参数"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Parameters","参数"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Parameters","参数"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["p_diff_orifice_area_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_orifice_area_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"单向阀 (MA)"},\r
{"name":"Pilot-Operated Check Valve (MA)","id":"fluids.moist_air.valves_orifices.directional_control_valves.pilot_check_valve","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Directional Control Valves","ports":[["A","moist_air"],["X","moist_air"],["B","moist_air"]],"params":[\r
["valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["pilot_config","Pilot configuration","Pilot configuration","Connected","",[["Connected","Rigidly connected pilot spool and poppet","Rigidly connected pilot spool and poppet"],["Disconnected","Disconnected pilot spool and poppet","Disconnected pilot spool and poppet"]],"Parameters","参数"],\r
["pilot_pressure_spec","Pilot pressure specification","Pilot pressure specification","PressureDifference","",[["PressureDifference","Pressure difference of port X relative to port A","Pressure difference of port X relative to port A"],["PressureX","Gauge pressure at port X","Gauge pressure at port X"]],"Parameters","参数"],\r
["p_crack_differential","Cracking pressure differential","Cracking pressure differential","0.01","MPa",[],"Parameters","参数"],\r
["press_max_differential","Maximum opening pressure differential","Maximum opening pressure differential","0.1","MPa",[],"Parameters","参数"],\r
["pilot_ratio","Pilot ratio","Pilot ratio","1","",[],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Parameters","参数"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Parameters","参数"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"液控单向阀 (MA)"},\r
{"name":"Ball Valve (MA)","id":"fluids.moist_air.valves_orifices.flow_control_valves.ball_valve","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Flow Control Valves","ports":[["A","moist_air"],["S","input"],["B","moist_air"]],"params":[\r
["valve_parameterization","Valve parameterization","Valve parameterization","Geometry","",[["Geometry","Orifice area based on geometry","Orifice area based on geometry"],["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"]],"Parameters","参数"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","OverlappingCircles","",[["OverlappingCircles","Area of overlapping circles","Area of overlapping circles"],["Tabulated","Tabulated","Tabulated"]],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["rotation_Cv_TLU","Ball rotation vector","Ball rotation vector","pi / 2 * (0 : 0.1 : 1)","rad",[],"Parameters","参数"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .0725, .1437, .2375, .35, .5375, .875, 1.3125, 2.125, 3.25, 4]","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["rotation_Kv_TLU","Ball rotation vector","Ball rotation vector","pi / 2 * (0 : 0.1 : 1)","rad",[],"Parameters","参数"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .0653, .1293, .2137, .315, .4838, .7875, 1.1813, 1.8381, 2.8112, 3.6]","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_C","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["rotation_C_TLU","Ball rotation vector","Ball rotation vector","pi / 2 * (0 : 0.1 : 1)","rad",[],"Parameters","参数"],\r
["C_TLU","Sonic conductance vector","Sonic conductance vector","[1e-05, .2175, .4312, .7125, 1.05, 1.6125, 2.625, 3.9375, 6.375, 9.75, 12]","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 11)","",[],"Parameters","参数"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Parameters","参数"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Parameters","参数"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Parameters","参数"],\r
["rotation_area_TLU","Ball rotation vector","Ball rotation vector","pi / 2 * (0 : 0.1 : 1)","rad",[],"Parameters","参数"],\r
["area_TLU","Area vector","Area vector","[1e-10, 45, 90, 135, 180, 225, 270, 315, 360, 405, 450]","mm^2",[],"Parameters","参数"],\r
["area_ball","Ball bore area","Ball bore area","pi * (0.02 ^ 2) / 4","m^2",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","pi * (0.025 ^ 2) / 4","m^2",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"]\r
],"states":[],"zh":"球阀 (MA)"},\r
{"name":"Gate Valve (MA)","id":"fluids.moist_air.valves_orifices.flow_control_valves.gate_valve","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Flow Control Valves","ports":[["A","moist_air"],["S","input"],["B","moist_air"]],"params":[\r
["diam_orifice","Valve orifice diameter","Valve orifice diameter","0.01","m",[],"Parameters","参数"],\r
["S_min","Gate position when fully covering orifice","Gate position when fully covering orifice","0","m",[],"Parameters","参数"],\r
["valve_parameterization","Valve parameterization","Valve parameterization","Geometry","",[["Geometry","Orifice area based on geometry","Orifice area based on geometry"],["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"]],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Parameters","参数"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Parameters","参数"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"闸阀 (MA)"},\r
{"name":"Poppet Valve (MA)","id":"fluids.moist_air.valves_orifices.flow_control_valves.poppet_valve","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Flow Control Valves","ports":[["A","moist_air"],["S","input"],["B","moist_air"]],"params":[\r
["poppet_geometry","Poppet geometry","Poppet geometry","CylindricalStem","",[["CylindricalStem","Cylindrical stem","Cylindrical stem"],["RoundBall","Round ball","Round ball"]],"Parameters","参数"],\r
["valve_seat_geometry","Valve seat geometry","Valve seat geometry","Sharp","",[["Sharp","Sharp-edged","Sharp-edged"],["Conical","Conical","Conical"]],"Parameters","参数"],\r
["diam_ball","Ball diameter","Ball diameter","0.01","m",[],"Parameters","参数"],\r
["diam_orifice","Orifice diameter","Orifice diameter","7e-3","m",[],"Parameters","参数"],\r
["diam_stem","Stem diameter","Stem diameter","0.01","m",[],"Parameters","参数"],\r
["cone_angle","Seat cone angle","Seat cone angle","120","deg",[],"Parameters","参数"],\r
["S_min","Control member position at closed orifice","Control member position at closed orifice","0","m",[],"Parameters","参数"],\r
["valve_parameterization","Valve parameterization","Valve parameterization","Geometry","",[["Geometry","Orifice area based on geometry","Orifice area based on geometry"],["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"]],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Parameters","参数"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Parameters","参数"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"提升阀 (MA)"},\r
{"name":"Temperature Control Valve (MA)","id":"fluids.moist_air.valves_orifices.flow_control_valves.temperature_control_valve","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Flow Control Valves","ports":[["A","moist_air"],["B","moist_air"]],"params":[\r
["valve_operation","Valve operation","Valve operation","Opens","",[["Opens","Opens above activation temperature","Opens above activation temperature"],["Closes","Closes above activation temperature","Closes above activation temperature"]],"Parameters","参数"],\r
["temperature_sensing","Temperature sensing","Temperature sensing","Internal","",[["Internal","Valve inlet temperature","Valve inlet temperature"],["MoistAirPort","Moist air sensing port","Moist air sensing port"],["ThermalPort","Thermal sensing port","Thermal sensing port"]],"Parameters","参数"],\r
["T_activation","Activation temperature","Activation temperature","330","K",[],"Parameters","参数"],\r
["T_range","Temperature regulation range","Temperature regulation range","8","deltaK",[],"Parameters","参数"],\r
["tau","Sensor time constant","Sensor time constant","1.5","s",[],"Parameters","参数"],\r
["valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Parameters","参数"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Parameters","参数"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"]\r
],"states":[["T_sensor","Sensor temperature","Sensor temperature","293.15","K","High","off","1","K"]],"zh":"温控阀 (MA)"},\r
{"name":"Orifice (MA)","id":"fluids.moist_air.valves_orifices.orifice","path":"Simscape / Fluids / Moist Air / Valves & Orifices","ports":[["A","moist_air"],["S","input"],["B","moist_air"]],"params":[\r
["orifice_type","Orifice type","Orifice type","variable","",[["constant","Constant","常量"],["variable","Variable","可变"]],"Parameters","参数"],\r
["orifice_parameterization","Orifice parameterization","Orifice parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Parameters","参数"],\r
["S_min","Control member position at closed orifice","Control member position at closed orifice","0","m",[],"Parameters","参数"],\r
["del_S","Control member travel between closed and open orifice","Control member travel between closed and open orifice","5e-3","m",[],"Parameters","参数"],\r
["open_orientation","Opening orientation","Opening orientation","Positive","",[["Positive","Positive control member displacement opens orifice","Positive control member displacement opens orifice"],["Negative","Negative control member displacement opens orifice","Negative control member displacement opens orifice"]],"Parameters","参数"],\r
["Cv_constant","Cv flow coefficient","Cv flow coefficient","4","",[],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["S_Cv_TLU","Control member position vector","Control member position vector","[0, .003, .006, .009, .012, .015]","m",[],"Parameters","参数"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_constant","Kv flow coefficient","Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["S_Kv_TLU","Control member position vector","Control member position vector","[0, .003, .006, .009, .012, .015]","m",[],"Parameters","参数"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["C_constant","Sonic conductance","Sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_constant","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["S_C_TLU","Control member position vector","Control member position vector","[0, .003, .006, .009, .012, .015]","m",[],"Parameters","参数"],\r
["C_TLU","Sonic conductance vector","Sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 6)","",[],"Parameters","参数"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Parameters","参数"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Parameters","参数"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Parameters","参数"],\r
["orifice_area_constant","Orifice area","Orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["S_orifice_area_TLU","Control member position vector","Control member position vector","[0, .003, .006, .009, .012, .015]","m",[],"Parameters","参数"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"节流孔 (MA)"},\r
{"name":"Pressure Compensator Valve (MA)","id":"fluids.moist_air.valves_orifices.pressure_control_valves.pressure_compensator_valve","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Pressure Control Valves","ports":[["A","moist_air"],["X","moist_air"],["B","moist_air"],["Y","moist_air"]],"params":[\r
["valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Parameters","参数"],\r
["valve_spec","Valve specification","Valve specification","Open","",[["Open","Normally open","Normally open"],["Closed","Normally closed","Normally closed"]],"Parameters","参数"],\r
["set_pressure_spec","Set pressure control","Set pressure control","constant","",[["constant","Constant","常量"],["controlled","Controlled","受控"]],"Parameters","参数"],\r
["p_set_differential","Set pressure differential","Set pressure differential","0","MPa",[],"Parameters","参数"],\r
["p_range","Pressure regulation range","Pressure regulation range","0.1","MPa",[],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["p_diff_reducing_Cv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Cv_reducing_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[4, 3.2, 2.4, 1.6, .8, 1e-06]","",[],"Parameters","参数"],\r
["p_diff_relief_Cv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Cv_relief_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["p_diff_reducing_Kv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Kv_reducing_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[3.6, 2.88, 2.16, 1.44, .72, 1e-06]","",[],"Parameters","参数"],\r
["p_diff_relief_Kv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Kv_relief_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["p_diff_reducing_C_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["C_reducing_TLU","Sonic conductance vector","Sonic conductance vector","[12, 9.6, 7.2, 4.8, 2.4, 1e-05]","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_reducing_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 6)","",[],"Parameters","参数"],\r
["p_diff_relief_C_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["C_relief_TLU","Sonic conductance vector","Sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_relief_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 6)","",[],"Parameters","参数"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Parameters","参数"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Parameters","参数"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["p_diff_reducing_orifice_area_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["orifice_area_reducing_TLU","Orifice area vector","Orifice area vector","[.0001, 8e-05, 6e-05, 4e-05, 2e-05, 1e-10]","m^2",[],"Parameters","参数"],\r
["p_diff_relief_orifice_area_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["orifice_area_relief_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"],\r
["opening_dynamics","Opening dynamics","Opening dynamics","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["tau","Opening time constant","Opening time constant","0.1","s",[],"Parameters","参数"]\r
],"states":[],"zh":"压力补偿阀 (MA)"},\r
{"name":"Pressure Reducing Valve (MA)","id":"fluids.moist_air.valves_orifices.pressure_control_valves.pressure_reducing_valve","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Pressure Control Valves","ports":[["A","moist_air"],["B","moist_air"]],"params":[\r
["valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Parameters","参数"],\r
["set_pressure_control","Set pressure control","Set pressure control","constant","",[["constant","Constant","常量"],["controlled","Controlled","受控"]],"Parameters","参数"],\r
["p_set_gauge","Set pressure (gauge)","Set pressure (gauge)","0.1","MPa",[],"Parameters","参数"],\r
["p_range","Pressure regulation range","Pressure regulation range","0.1","MPa",[],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["p_gauge_Cv_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[4, 3.2, 2.4, 1.6, .8, 1e-06]","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["p_gauge_Kv_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[3.6, 2.88, 2.16, 1.44, .72, 1e-06]","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["p_gauge_C_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["C_TLU","Sonic conductance vector","Sonic conductance vector","[12, 9.6, 7.2, 4.8, 2.4, 1e-05]","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 6)","",[],"Parameters","参数"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Parameters","参数"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Parameters","参数"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["p_gauge_orifice_area_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[.0001, 8e-05, 6e-05, 4e-05, 2e-05, 1e-10]","m^2",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"],\r
["opening_dynamics","Opening dynamics","Opening dynamics","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["tau","Opening time constant","Opening time constant","0.1","s",[],"Parameters","参数"]\r
],"states":[],"zh":"减压阀 (MA)"},\r
{"name":"Pressure Relief Valve (MA)","id":"fluids.moist_air.valves_orifices.pressure_control_valves.pressure_relief_valve","path":"Simscape / Fluids / Moist Air / Valves & Orifices / Pressure Control Valves","ports":[["A","moist_air"],["B","moist_air"]],"params":[\r
["valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["SonicConductance","Sonic conductance","Sonic conductance"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Parameters","参数"],\r
["opening_pressure_spec","Opening pressure specification","Opening pressure specification","PressureDifferential","",[["PressureDifferential","Pressure differential","Pressure differential"],["PressureA","Gauge pressure at port A","Gauge pressure at port A"]],"Parameters","参数"],\r
["set_pressure_control","Set pressure control","Set pressure control","constant","",[["constant","Constant","常量"],["controlled","Controlled","受控"]],"Parameters","参数"],\r
["p_set_differential","Set pressure differential","Set pressure differential","0","MPa",[],"Parameters","参数"],\r
["p_set_gauge","Set pressure (gauge)","Set pressure (gauge)","0.1","MPa",[],"Parameters","参数"],\r
["p_range","Pressure regulation range","Pressure regulation range","0.1","MPa",[],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["p_diff_Cv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_Cv_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["p_diff_Kv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_Kv_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["C_max","Maximum sonic conductance","Maximum sonic conductance","12","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_linear","Critical pressure ratio","Critical pressure ratio","0.3","",[],"Parameters","参数"],\r
["p_diff_C_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_C_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["C_TLU","Sonic conductance vector","Sonic conductance vector","[1e-05, 2.4, 4.8, 7.2, 9.6, 12]","l/(bar*s)",[],"Parameters","参数"],\r
["B_crit_TLU","Critical pressure ratio vector","Critical pressure ratio vector","0.3 * ones(1, 6)","",[],"Parameters","参数"],\r
["m","Subsonic index","Subsonic index","0.5","",[],"Parameters","参数"],\r
["T_ref_C","ISO reference temperature","ISO reference temperature","293.15","K",[],"Parameters","参数"],\r
["rho_ref_C","ISO reference density","ISO reference density","1.185","kg/m^3",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["p_diff_orifice_area_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_orifice_area_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"],\r
["opening_dynamics","Opening dynamics","Opening dynamics","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["tau","Opening time constant","Opening time constant","0.1","s",[],"Parameters","参数"]\r
],"states":[],"zh":"溢流阀 (MA)"},\r
{"name":"Centrifugal Pump (2P)","id":"fluids.two_phase_fluid.fluid_machines.centrifugal_pump","path":"Simscape / Fluids / Two-Phase Fluid / Fluid Machines","ports":[["B","two_phase_fluid"],["R","rotational"],["C","rotational"],["A","two_phase_fluid"]],"params":[\r
["pump_parameterization","Pump parameterization","Pump parameterization","Nominal","",[["Nominal","Capacity, head, and brake power at reference shaft speed","Capacity, head, and brake power at reference shaft speed"],["Table1D","1D tabulated data - head and brake power vs. capacity at reference shaft speed","1D tabulated data - head and brake power vs. capacity at reference shaft speed"],["Table2D","2D tabulated data - head and brake power vs. capacity and shaft speed","2D tabulated data - head and brake power vs. capacity and shaft speed"]],"Parameters","参数"],\r
["capacity_ref_nominal","Nominal capacity","Nominal capacity","45","lpm",[],"Parameters","参数"],\r
["head_ref_nominal","Nominal head","Nominal head","40","m",[],"Parameters","参数"],\r
["power_ref_nominal","Nominal brake power","Nominal brake power","0.85","kW",[],"Parameters","参数"],\r
["head_ref_max","Maximum head at zero capacity","Maximum head at zero capacity","60","m",[],"Parameters","参数"],\r
["capacity_ref_max","Maximum capacity at zero head","Maximum capacity at zero head","80","lpm",[],"Parameters","参数"],\r
["omega_ref_analytic","Reference shaft speed","Reference shaft speed","1770","rpm",[],"Parameters","参数"],\r
["capacity_ref_1D_TLU","Reference capacity vector","Reference capacity vector","[16.67, 30, 40, 53.33, 66.67, 83.33]","lpm",[],"Parameters","参数"],\r
["head_ref_1D_TLU","Reference head vector","Reference head vector","[50, 47.5, 45, 40, 35, 25]","m",[],"Parameters","参数"],\r
["power_ref_1D_TLU","Reference brake power vector","Reference brake power vector","[.6, .75, .85, .93, .98, .99]","kW",[],"Parameters","参数"],\r
["omega_ref_1D","Reference shaft speed","Reference shaft speed","3500","rpm",[],"Parameters","参数"],\r
["rho_ref_1D","Reference density","Reference density","998.21","kg/m^3",[],"Parameters","参数"],\r
["omega_threshold_factor","Minimum shaft speed threshold as fraction of reference","Minimum shaft speed threshold as fraction of reference","1e-2","",[],"Parameters","参数"],\r
["capacity_2D_TLU","Capacity vector, q","Capacity vector, q","[16.67, 23.33, 30, 40, 53.33, 60]","lpm",[],"Parameters","参数"],\r
["omega_2D_TLU","Shaft speed vector, w","Shaft speed vector, w","[2450, 2800, 3150, 3500]","rpm",[],"Parameters","参数"],\r
["head_2D_TLU","Head table, H(q,w)","Head table, H(q,w)","[25, 32.7, 42.5, 50; 24, 31.7, 41, 49; 22.7, 30.5, 39, 47.5; 20, 28, 36, 45; 15.7, 24, 32, 40; 12.5, 21, 29.5, 37.5]","m",[],"Parameters","参数"],\r
["power_2D_TLU","Brake power table, Wb(q,w)","Brake power table, Wb(q,w)","[.28, .38, .5, .6; .31, .41, .55, .68; .33, .44, .6, .75; .36, .48, .65, .83; .38, .53, .72, .93; .39, .55, .75, .97]","kW",[],"Parameters","参数"],\r
["rho_ref_2D","Reference density","Reference density","998.21","kg/m^3",[],"Parameters","参数"],\r
["diameter_ratio","Impeller diameter scale factor","Impeller diameter scale factor","1","",[],"Parameters","参数"],\r
["mech_orientation","Mechanical orientation","Mechanical orientation","Positive","",[["Positive","Positive angular velocity of port R relative to port C corresponds to normal pump operation","Positive angular velocity of port R relative to port C corresponds to normal pump operation"],["Negative","Negative angular velocity of port R relative to port C corresponds to normal pump operation","Negative angular velocity of port R relative to port C corresponds to normal pump operation"]],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"],\r
["liquid_check","Report when fluid is not fully liquid","Report when fluid is not fully liquid","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"],\r
["operation_check","Check if operating beyond normal pump operation","Check if operating beyond normal pump operation","none","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"]\r
],"states":[],"zh":"离心泵 (2P)"},\r
{"name":"Compressor (2P)","id":"fluids.two_phase_fluid.fluid_machines.compressor","path":"Simscape / Fluids / Two-Phase Fluid / Fluid Machines","ports":[["A","two_phase_fluid"],["C","rotational"],["B","two_phase_fluid"],["R","rotational"]],"params":[\r
["parameterization","Parameterization","Parameterization","Analytical","",[["Analytical","Analytical","Analytical"],["Tabulated","Tabulated","Tabulated"]],"Compressor Map","压缩机特性图"],\r
["NDes","Corrected speed at design point","Corrected speed at design point","25000","rpm",[],"Compressor Map","压缩机特性图"],\r
["piDes","Pressure ratio at design point","Pressure ratio at design point","2.2","",[],"Compressor Map","压缩机特性图"],\r
["mdotDes","Corrected mass flow rate at design point","Corrected mass flow rate at design point","0.20","kg/s",[],"Compressor Map","压缩机特性图"],\r
["efficiencyType","Efficiency specification","Efficiency specification","Analytical","",[["Constant","Constant","Constant"],["Analytical","Analytical","Analytical"]],"Compressor Map","压缩机特性图"],\r
["efficiencyValue","Constant isentropic efficiency","Constant isentropic efficiency","0.8","",[],"Compressor Map","压缩机特性图"],\r
["etaMax","Maximum isentropic efficiency","Maximum isentropic efficiency","0.887","",[],"Compressor Map","压缩机特性图"],\r
["etaMin","Minimum isentropic efficiency","Minimum isentropic efficiency","0.5","",[],"Compressor Map","压缩机特性图"],\r
["mdotMaxEff","Corrected mass flow rate at maximum efficiency point","Corrected mass flow rate at maximum efficiency point","0.19","kg/s",[],"Compressor Map","压缩机特性图"],\r
["piMaxEff","Pressure ratio at maximum efficiency point","Pressure ratio at maximum efficiency point","2.1","",[],"Compressor Map","压缩机特性图"],\r
["omega_TLU","Corrected speed index vector, N","Corrected speed index vector, N","[12500, 17750, 21750, 25000]","rpm",[],"Compressor Map","压缩机特性图"],\r
["beta_TLU","Beta index vector, beta","Beta index vector, beta","0 : 1 / 5 : 1","",[],"Compressor Map","压缩机特性图"],\r
["pr_TLU","Pressure ratio table, pr(N,beta)","Pressure ratio table, pr(N,beta)","…","",[],"Compressor Map","压缩机特性图"],\r
["mdot_TLU","Corrected mass flow rate table, mdot(N,beta)","Corrected mass flow rate table, mdot(N,beta)","…","kg/s",[],"Compressor Map","压缩机特性图"],\r
["eta_TLU","Isentropic efficiency table, eta(N,beta)","Isentropic efficiency table, eta(N,beta)","…","",[],"Compressor Map","压缩机特性图"],\r
["SMFault","Report when surge margin is negative","Report when surge margin is negative","none","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Compressor Map","压缩机特性图"],\r
["a","Spine shape, a","Spine shape, a","1.5","",[],"Map Coefficients","特性图系数"],\r
["b","Speed line spread, b","Speed line spread, b","5","",[],"Map Coefficients","特性图系数"],\r
["k","Speed line roundness, k","Speed line roundness, k","0.03","",[],"Map Coefficients","特性图系数"],\r
["c","Efficiency peak flatness orthogonal to spine, c","Efficiency peak flatness orthogonal to spine, c","3","",[],"Map Coefficients","特性图系数"],\r
["d","Efficiency peak flatness along spine, d","Efficiency peak flatness along spine, d","4","",[],"Map Coefficients","特性图系数"],\r
["cCap","Efficiency contour gradient orthogonal to spine, C","Efficiency contour gradient orthogonal to spine, C","15","",[],"Map Coefficients","特性图系数"],\r
["dCap","Efficiency contour gradient along spine, D","Efficiency contour gradient along spine, D","1","",[],"Map Coefficients","特性图系数"],\r
["p_reference","Reference pressure for corrected flow","Reference pressure for corrected flow","0.101325","MPa",[],"Parameters","参数"],\r
["T_reference","Reference temperature for corrected flow","Reference temperature for corrected flow","373.15","K",[],"Parameters","参数"],\r
["mechanical_efficiency","Mechanical efficiency","Mechanical efficiency","0.9","",[],"Parameters","参数"],\r
["area_A","Inlet area at port A","Inlet area at port A","0.01","m^2",[],"Parameters","参数"],\r
["area_B","Outlet area at port B","Outlet area at port B","0.01","m^2",[],"Parameters","参数"],\r
["VaporCheck","Report when fluid at inlet is not fully vapor","Report when fluid at inlet is not fully vapor","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"]\r
],"states":[],"zh":"压缩机 (2P)"},\r
{"name":"Fixed-Displacement Pump (2P)","id":"fluids.two_phase_fluid.fluid_machines.fixed_displacement_pump","path":"Simscape / Fluids / Two-Phase Fluid / Fluid Machines","ports":[["B","two_phase_fluid"],["R","rotational"],["C","rotational"],["A","two_phase_fluid"]],"params":[\r
["leakage_friction_spec","Leakage and friction parameterization","Leakage and friction parameterization","Analytical","",[["Analytical","Analytical","Analytical"],["TabulatedEfficiency","Tabulated data - volumetric and mechanical efficiencies","Tabulated data - volumetric and mechanical efficiencies"],["TabulatedLosses","Tabulated data - volumetric and mechanical losses","Tabulated data - volumetric and mechanical losses"],["InputEfficiency","Input signal - volumetric and mechanical efficiencies","Input signal - volumetric and mechanical efficiencies"],["InputLosses","Input signal - volumetric and mechanical losses","Input signal - volumetric and mechanical losses"]],"Parameters","参数"],\r
["displacement","Displacement","Displacement","30","cm^3/rev",[],"Parameters","参数"],\r
["omega_nominal","Nominal shaft angular velocity","Nominal shaft angular velocity","1800","rpm",[],"Parameters","参数"],\r
["p_nominal","Nominal pressure gain","Nominal pressure gain","10","MPa",[],"Parameters","参数"],\r
["mu_nominal","Nominal dynamic viscosity","Nominal dynamic viscosity","0.9","cP",[],"Parameters","参数"],\r
["vol_eff_nominal","Volumetric efficiency at nominal conditions","Volumetric efficiency at nominal conditions","0.92","",[],"Parameters","参数"],\r
["mech_eff_nominal","Mechanical efficiency at nominal conditions","Mechanical efficiency at nominal conditions","0.88","",[],"Parameters","参数"],\r
["no_load_torque","No-load torque","No-load torque","0","N*m",[],"Parameters","参数"],\r
["p_diff_eff_TLU","Pressure gain vector, dp","Pressure gain vector, dp","[.1, 1, 2]","MPa",[],"Parameters","参数"],\r
["omega_eff_TLU","Shaft angular velocity vector, w","Shaft angular velocity vector, w","[250, 500, 1000, 2000, 3000, 4000]","rpm",[],"Parameters","参数"],\r
["vol_eff_TLU","Volumetric efficiency table, e_v(dp,w)","Volumetric efficiency table, e_v(dp,w)","[.816, .908, .954, .977, .981, .984; .325, .663, .831, .916, .925, .946; .137, .568, .78, .892, .893, .91]","",[],"Parameters","参数"],\r
["mech_eff_TLU","Mechanical efficiency table, e_m(dp,w)","Mechanical efficiency table, e_m(dp,w)","[.996, .996, .996, .996, .996, .996; .988, .989, .989, .989, .989, .99; .981, .981, .982, .982, .983, .984]","",[],"Parameters","参数"],\r
["p_diff_loss_TLU","Pressure gain vector, dp","Pressure gain vector, dp","[.1, 1, 2]","MPa",[],"Parameters","参数"],\r
["omega_loss_TLU","Shaft angular velocity vector, w","Shaft angular velocity vector, w","[250, 500, 1000, 2000, 3000, 4000]","rpm",[],"Parameters","参数"],\r
["vol_loss_TLU","Volumetric loss table, q_loss(dp,w)","Volumetric loss table, q_loss(dp,w)","1e-3 * [.023, .023, .023, .023, .0285, .032; .0844, .0842, .0845, .084, .1125, .108; .1079, .108, .11, .108, .1605, .18]","m^3/s",[],"Parameters","参数"],\r
["mech_loss_TLU","Mechanical loss table, torque_loss(dp,w)","Mechanical loss table, torque_loss(dp,w)","[.002, .002, .002, .002, .002, .002; .0607, .0556, .0556, .0556, .0556, .0505; .1937, .1937, .1833, .1833, .1729, .1626]","N*m",[],"Parameters","参数"],\r
["vol_eff_min","Minimum volumetric efficiency","Minimum volumetric efficiency","1e-3","",[],"Parameters","参数"],\r
["vol_eff_max","Maximum volumetric efficiency","Maximum volumetric efficiency","1","",[],"Parameters","参数"],\r
["mech_eff_min","Minimum mechanical efficiency","Minimum mechanical efficiency","1e-3","",[],"Parameters","参数"],\r
["mech_eff_max","Maximum mechanical efficiency","Maximum mechanical efficiency","1","",[],"Parameters","参数"],\r
["pressure_threshold","Pressure gain threshold for pump-motor transition","Pressure gain threshold for pump-motor transition","1e-3","MPa",[],"Parameters","参数"],\r
["omega_threshold","Angular velocity threshold for pump-motor transition","Angular velocity threshold for pump-motor transition","100","rpm",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"],\r
["liquid_check","Report when fluid is not fully liquid","Report when fluid is not fully liquid","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"],\r
["supplied_range_check","Check if operating beyond the range of supplied tabulated data","Check if operating beyond the range of supplied tabulated data","none","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"],\r
["pump_mode_check","Check if operating beyond pump mode","Check if operating beyond pump mode","none","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"]\r
],"states":[],"zh":"定排量泵 (2P)"},\r
{"name":"Positive-Displacement Compressor (2P)","id":"fluids.two_phase_fluid.fluid_machines.positive_displacement_compressor","path":"Simscape / Fluids / Two-Phase Fluid / Fluid Machines","ports":[["A","two_phase_fluid"],["C","rotational"],["B","two_phase_fluid"],["R","rotational"]],"params":[\r
["dispSpec","Displacement specification","Displacement specification","Displacement","",[["Displacement","Volumetric displacement","Volumetric displacement"],["FlowSpeed","Nominal mass flow rate and shaft speed","Nominal mass flow rate and shaft speed"]],"Displacement","排量"],\r
["v_disp","Displacement volume","Displacement volume","130","cm^3/rev",[],"Displacement","排量"],\r
["mdot_nom","Nominal mass flow rate","Nominal mass flow rate","0.01","kg/s",[],"Displacement","排量"],\r
["omega_nom","Nominal shaft speed","Nominal shaft speed","1000","rpm",[],"Displacement","排量"],\r
["efficiencySpec","Efficiency specification","Efficiency specification","Analytical","",[["Analytical","Analytical","Analytical"],["Tabulated","Tabulated","Tabulated"]],"Efficiency","效率"],\r
["thermodynamicModelSpec","Thermodynamic model","Thermodynamic model","Polytropic","",[["Polytropic","Polytropic","Polytropic"],["Isentropic","Isentropic","Isentropic"]],"Efficiency","效率"],\r
["n","Polytropic exponent","Polytropic exponent","1.2","",[],"Efficiency","效率"],\r
["eta_isen","Isentropic efficiency","Isentropic efficiency","0.65","",[],"Efficiency","效率"],\r
["eta_isen_TLU","Isentropic efficiency table, eta_isen(pr,w)","Isentropic efficiency table, eta_isen(pr,w)","[.95, .9, .85, .8, .75; .925, .875, .825, .775, .725; .875, .825, .775, .725, .675; .75, .7, .65, .6, .55]","",[],"Efficiency","效率"],\r
["eta_vol_nom","Nominal volumetric efficiency","Nominal volumetric efficiency","0.95","",[],"Efficiency","效率"],\r
["pr_TLU","Pressure ratio vector, pr","Pressure ratio vector, pr","[2, 4, 6, 8]","",[],"Efficiency","效率"],\r
["omega_TLU","Shaft speed vector, w","Shaft speed vector, w","[800, 1500, 2800, 3300, 4000]","rpm",[],"Efficiency","效率"],\r
["eta_vol_TLU","Volumetric efficiency table, eta_vol(pr,w)","Volumetric efficiency table, eta_vol(pr,w)","[.95, .9, .85, .8, .75; .925, .875, .825, .775, .725; .875, .825, .775, .725, .675; .75, .7, .65, .6, .55]","",[],"Efficiency","效率"],\r
["nominalSpec","Nominal conditions specification","Nominal conditions specification","Pressure","",[["Pressure","Nominal pressure","Nominal pressure"],["SaturationTemperatures","Nominal saturation temperatures","Nominal saturation temperatures"]],"Nominal Conditions","额定工况"],\r
["pr_nom","Nominal pressure ratio","Nominal pressure ratio","5","",[],"Nominal Conditions","额定工况"],\r
["p_in_nom","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Nominal Conditions","额定工况"],\r
["T_in_nom","Nominal inlet temperature","Nominal inlet temperature","373.15","K",[],"Nominal Conditions","额定工况"],\r
["T_evap_nom","Nominal evaporating temperature","Nominal evaporating temperature","373.15","K",[],"Nominal Conditions","额定工况"],\r
["T_cond_nom","Nominal condensing temperature","Nominal condensing temperature","398.15","K",[],"Nominal Conditions","额定工况"],\r
["delta_T_nom","Nominal evaporator superheat","Nominal evaporator superheat","10","deltaK",[],"Nominal Conditions","额定工况"],\r
["mechanical_efficiency","Mechanical efficiency","Mechanical efficiency","0.9","",[],"Parameters","参数"],\r
["area_A","Inlet area at port A","Inlet area at port A","0.01","m^2",[],"Parameters","参数"],\r
["area_B","Outlet area at port B","Outlet area at port B","0.01","m^2",[],"Parameters","参数"],\r
["VaporCheck","Report when fluid is not fully vapor","Report when fluid is not fully vapor","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"]\r
],"states":[],"zh":"容积式压缩机 (2P)"},\r
{"name":"Turbine (2P)","id":"fluids.two_phase_fluid.fluid_machines.turbine","path":"Simscape / Fluids / Two-Phase Fluid / Fluid Machines","ports":[["A","two_phase_fluid"],["R","rotational"],["B","two_phase_fluid"],["C","rotational"]],"params":[\r
["parameterization","Turbine map parameterization","Turbine map parameterization","Analytical","",[["Analytical","Analytical - nominal pressure ratio and corrected mass flow rate","Analytical - nominal pressure ratio and corrected mass flow rate"],["Tabulated1D","Tabulated data - flow rate and efficiency vs. pressure ratio","Tabulated data - flow rate and efficiency vs. pressure ratio"],["Tabulated2D","Tabulated data - flow rate and efficiency vs. corrected speed and pressure ratio","Tabulated data - flow rate and efficiency vs. corrected speed and pressure ratio"]],"Turbine Map","涡轮特性图"],\r
["omega_TLU_2","Corrected speed index vector, N","Corrected speed index vector, N","[12500, 15000, 17500, 20000, 22500, 25000, 27500]","rpm",[],"Turbine Map","涡轮特性图"],\r
["variable_nozzle","Model variable nozzle","Model variable nozzle","false","",[["true","true","true"],["false","false","false"]],"Turbine Map","涡轮特性图"],\r
["min_nozzle_opening","Minimum nozzle opening fraction","Minimum nozzle opening fraction","1e-3","",[],"Turbine Map","涡轮特性图"],\r
["max_nozzle_opening","Maximum nozzle opening fraction","Maximum nozzle opening fraction","1.","",[],"Turbine Map","涡轮特性图"],\r
["pr_nom","Nominal pressure ratio","Nominal pressure ratio","2","",[],"Flow Rate Data","流量数据"],\r
["mdot_nom","Nominal corrected mass flow rate","Nominal corrected mass flow rate","0.48","kg/s",[],"Flow Rate Data","流量数据"],\r
["pr_mdot_TLU","Pressure ratio vector, pr","Pressure ratio vector, pr","[1.251, 1.345, 1.442, 1.521, 1.596, 1.692, 1.849, 1.972, 2.1, 2.173, 2.259, 2.3424]","",[],"Flow Rate Data","流量数据"],\r
["mdot_TLU","Corrected mass flow rate vector, mdot(pr)","Corrected mass flow rate vector, mdot(pr)","0.01 .* [39.439, 43.01, 45.556, 46.801, 47.792, 48.388, 48.634, 48.67, 48.689, 48.747, 48.825, 48.912]","kg/s",[],"Flow Rate Data","流量数据"],\r
["pr_mdot_TLU_2","Pressure ratio table, pr(N,beta)","Pressure ratio table, pr(N,beta)","…","",[],"Flow Rate Data","流量数据"],\r
["mdot_TLU_2","Corrected mass flow rate table, mdot(N,beta)","Corrected mass flow rate table, mdot(N,beta)","…","kg/s",[],"Flow Rate Data","流量数据"],\r
["efficiency_constant","Constant isentropic efficiency","Constant isentropic efficiency","0.8","",[],"Efficiency Data","效率数据"],\r
["pr_eta_TLU","Pressure ratio vector, pr","Pressure ratio vector, pr","[1.252, 1.328, 1.425, 1.544, 1.642, 1.757, 1.873, 2.005, 2.1, 2.204, 2.248, 2.28]","",[],"Efficiency Data","效率数据"],\r
["eta_TLU","Isentropic efficiency vector, eta(pr)","Isentropic efficiency vector, eta(pr)","[.559, .61, .673, .741, .788, .835, .869, .895, .908, .899, .854, .751]","",[],"Efficiency Data","效率数据"],\r
["pr_eta_TLU_2","Pressure ratio table, pr(N,beta)","Pressure ratio table, pr(N,beta)","…","",[],"Efficiency Data","效率数据"],\r
["eta_TLU_2","Isentropic efficiency table, eta(N,beta)","Isentropic efficiency table, eta(N,beta)","…","",[],"Efficiency Data","效率数据"],\r
["p_reference","Reference pressure for corrected flow","Reference pressure for corrected flow","0.101325","MPa",[],"Parameters","参数"],\r
["T_reference","Reference temperature for corrected flow","Reference temperature for corrected flow","373.15","K",[],"Parameters","参数"],\r
["mechanical_efficiency","Mechanical efficiency","Mechanical efficiency","0.9","",[],"Parameters","参数"],\r
["area_A","Inlet area at port A","Inlet area at port A","0.01","m^2",[],"Parameters","参数"],\r
["area_B","Outlet area at port B","Outlet area at port B","0.01","m^2",[],"Parameters","参数"],\r
["vapor_check","Report when fluid at inlet is not fully vapor","Report when fluid at inlet is not fully vapor","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"]\r
],"states":[],"zh":"涡轮机 (2P)"},\r
{"name":"Variable-Displacement Pump (2P)","id":"fluids.two_phase_fluid.fluid_machines.variable_displacement_pump","path":"Simscape / Fluids / Two-Phase Fluid / Fluid Machines","ports":[["D","input"],["B","two_phase_fluid"],["R","rotational"],["C","rotational"],["A","two_phase_fluid"]],"params":[\r
["leakage_friction_spec","Leakage and friction parameterization","Leakage and friction parameterization","Analytical","",[["Analytical","Analytical","Analytical"],["TabulatedEfficiency","Tabulated data - volumetric and mechanical efficiencies","Tabulated data - volumetric and mechanical efficiencies"],["TabulatedLosses","Tabulated data - volumetric and mechanical losses","Tabulated data - volumetric and mechanical losses"],["InputEfficiency","Input signal - volumetric and mechanical efficiencies","Input signal - volumetric and mechanical efficiencies"],["InputLosses","Input signal - volumetric and mechanical losses","Input signal - volumetric and mechanical losses"]],"Parameters","参数"],\r
["displacement_nominal","Nominal displacement","Nominal displacement","30","cm^3/rev",[],"Parameters","参数"],\r
["omega_nominal","Nominal shaft angular velocity","Nominal shaft angular velocity","1800","rpm",[],"Parameters","参数"],\r
["p_nominal","Nominal pressure gain","Nominal pressure gain","10","MPa",[],"Parameters","参数"],\r
["mu_nominal","Nominal dynamic viscosity","Nominal dynamic viscosity","0.9","cP",[],"Parameters","参数"],\r
["vol_eff_nominal","Volumetric efficiency at nominal conditions","Volumetric efficiency at nominal conditions","0.92","",[],"Parameters","参数"],\r
["mech_eff_nominal","Mechanical efficiency at nominal conditions","Mechanical efficiency at nominal conditions","0.88","",[],"Parameters","参数"],\r
["no_load_torque","No-load torque","No-load torque","0","N*m",[],"Parameters","参数"],\r
["p_diff_eff_TLU","Pressure gain vector, dp","Pressure gain vector, dp","[.1, 1, 2]","MPa",[],"Parameters","参数"],\r
["omega_eff_TLU","Shaft angular velocity vector, w","Shaft angular velocity vector, w","[250, 500, 1000, 2000, 3000, 4000]","rpm",[],"Parameters","参数"],\r
["displacement_eff_TLU","Displacement vector, D","Displacement vector, D","[-30, -19, 19, 30]","cm^3/rev",[],"Parameters","参数"],\r
["vol_eff_TLU","Volumetric efficiency table, e_v(dp,w,D)","Volumetric efficiency table, e_v(dp,w,D)","repmat([.816, .908, .954, .977, .981, .984; .325, .663, .831, .916, .925, .946; .137, .568, .78, .892, .893, .91], 1, 1, 4)","",[],"Parameters","参数"],\r
["mech_eff_TLU","Mechanical efficiency table, e_m(dp,w,D)","Mechanical efficiency table, e_m(dp,w,D)","repmat([.996, .996, .996, .996, .996, .996; .988, .989, .989, .989, .989, .99; .981, .981, .982, .982, .983, .984], 1, 1, 4)","",[],"Parameters","参数"],\r
["p_diff_loss_TLU","Pressure gain vector, dp","Pressure gain vector, dp","[.1, 1, 2]","MPa",[],"Parameters","参数"],\r
["omega_loss_TLU","Shaft angular velocity vector, w","Shaft angular velocity vector, w","[250, 500, 1000, 2000, 3000, 4000]","rpm",[],"Parameters","参数"],\r
["displacement_loss_TLU","Displacement vector, D","Displacement vector, D","[-30, -19, 19, 30]","cm^3/rev",[],"Parameters","参数"],\r
["vol_loss_TLU","Volumetric loss table, q_loss(dp,w,D)","Volumetric loss table, q_loss(dp,w,D)","…","m^3/s",[],"Parameters","参数"],\r
["mech_loss_TLU","Mechanical loss table, torque_loss(dp,w,D)","Mechanical loss table, torque_loss(dp,w,D)","…","N*m",[],"Parameters","参数"],\r
["vol_eff_min","Minimum volumetric efficiency","Minimum volumetric efficiency","1e-3","",[],"Parameters","参数"],\r
["vol_eff_max","Maximum volumetric efficiency","Maximum volumetric efficiency","1","",[],"Parameters","参数"],\r
["mech_eff_min","Minimum mechanical efficiency","Minimum mechanical efficiency","1e-3","",[],"Parameters","参数"],\r
["mech_eff_max","Maximum mechanical efficiency","Maximum mechanical efficiency","1","",[],"Parameters","参数"],\r
["pressure_threshold","Pressure gain threshold for pump-motor transition","Pressure gain threshold for pump-motor transition","1e-3","MPa",[],"Parameters","参数"],\r
["omega_threshold","Angular velocity threshold for pump-motor transition","Angular velocity threshold for pump-motor transition","100","rpm",[],"Parameters","参数"],\r
["displacement_threshold","Displacement threshold for pump-motor transition","Displacement threshold for pump-motor transition","0.1","cm^3/rev",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"],\r
["liquid_check","Report when fluid is not fully liquid","Report when fluid is not fully liquid","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"],\r
["supplied_range_check","Check if operating beyond the range of supplied tabulated data","Check if operating beyond the range of supplied tabulated data","none","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"],\r
["pump_mode_check","Check if operating beyond pump mode","Check if operating beyond pump mode","none","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"]\r
],"states":[],"zh":"变排量泵 (2P)"},\r
{"name":"3-Zone Pipe (2P)","id":"fluids.two_phase_fluid.pipes_fittings.three_zone_pipe","path":"Simscape / Fluids / Two-Phase Fluid / Pipes & Fittings","ports":[["A","two_phase_fluid"],["H","thermal"],["B","two_phase_fluid"],["Z","output"]],"params":[\r
["length","Pipe length","Pipe length","5","m",[],"Geometry","几何形状"],\r
["area","Cross-sectional area","Cross-sectional area","0.01","m^2",[],"Geometry","几何形状"],\r
["Dh","Hydraulic diameter","Hydraulic diameter","0.1","m",[],"Geometry","几何形状"],\r
["elevation_gain","Elevation gain from port A to port B","Elevation gain from port A to port B","0","m",[],"Geometry","几何形状"],\r
["g","Gravitational acceleration","Gravitational acceleration","9.81","m/s^2",[],"Geometry","几何形状"],\r
["length_add","Aggregate equivalent length of local resistances","局部阻力总当量长度","0.1","m",[],"Viscous Friction","黏性摩擦"],\r
["roughness","Internal surface absolute roughness","内表面绝对粗糙度","15e-6","m",[],"Viscous Friction","黏性摩擦"],\r
["Re_lam","Laminar flow upper Reynolds number limit","层流雷诺数上限","2000","",[],"Viscous Friction","黏性摩擦"],\r
["Re_tur","Turbulent flow lower Reynolds number limit","湍流雷诺数下限","4000","",[],"Viscous Friction","黏性摩擦"],\r
["shape_factor","Laminar friction constant for Darcy friction factor","达西摩擦因子的层流常数","64","",[],"Viscous Friction","黏性摩擦"],\r
["hc_ext","External environment heat transfer coefficient","External environment heat transfer coefficient","100","W/(K*m^2)",[],"Heat Transfer","传热"],\r
["wall_thickness","Wall thickness","Wall thickness","0","m",[],"Heat Transfer","传热"],\r
["k_wall","Wall thermal conductivity","Wall thermal conductivity","390","W/(K*m)",[],"Heat Transfer","传热"],\r
["c_wall","Wall specific heat","壁面比热容","390","J/(K*kg)",[],"Heat Transfer","传热"],\r
["rho_wall","Wall density","Wall density","9e3","kg/m^3",[],"Heat Transfer","传热"],\r
["fin_ratio_ext","Ratio of external fins surface area to no-fin surface area","Ratio of external fins surface area to no-fin surface area","0","",[],"Heat Transfer","传热"],\r
["eta_fin_ext","External fin efficiency","External fin efficiency","0.5","",[],"Heat Transfer","传热"],\r
["fin_ratio_int","Ratio of internal fins surface area to no-fin surface area","Ratio of internal fins surface area to no-fin surface area","0","",[],"Heat Transfer","传热"],\r
["eta_fin_int","Internal fin efficiency","Internal fin efficiency","0.5","",[],"Heat Transfer","传热"],\r
["heat_coeff_spec","Heat transfer coefficient model","换热系数模型","GnielinskiCavalliniZecchin","",[["Colburn","Colburn equation","科尔本方程"],["GnielinskiCavalliniZecchin","Correlation for flow inside tubes","管内流动关联式"]],"Heat Transfer","传热"],\r
["colburn_coeff_liq","Coefficients [a, b, c] for a*Re^b*Pr^c in liquid zone","Coefficients [a, b, c] for a*Re^b*Pr^c in liquid zone","[.023, .8, .33]","",[],"Heat Transfer","传热"],\r
["colburn_coeff_mix","Coefficients [a, b, c] for a*Re^b*Pr^c in mixture zone","Coefficients [a, b, c] for a*Re^b*Pr^c in mixture zone","[.05, .8, .33]","",[],"Heat Transfer","传热"],\r
["colburn_coeff_vap","Coefficients [a, b, c] for a*Re^b*Pr^c in vapor zone","Coefficients [a, b, c] for a*Re^b*Pr^c in vapor zone","[.023, .8, .33]","",[],"Heat Transfer","传热"],\r
["Nu_lam","Nusselt number for laminar flow heat transfer","Nusselt number for laminar flow heat transfer","3.66","",[],"Heat Transfer","传热"],\r
["energy_spec","Initial fluid energy specification","Initial fluid energy specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Effects and Initial Conditions","效应和初始条件"],\r
["p_init","Initial pressure","Initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_init","Initial temperature","Initial temperature","293.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["x_init","Initial vapor quality","Initial vapor quality","0.5","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["alpha_init","Initial vapor void fraction","Initial vapor void fraction","0.5","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["h_init","Initial specific enthalpy","Initial specific enthalpy","1500","kJ/kg",[],"Effects and Initial Conditions","效应和初始条件"],\r
["u_init","Initial specific internal energy","Initial specific internal energy","1500","kJ/kg",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"三区管道 (2P)"},\r
{"name":"Receiver Accumulator (2P)","id":"fluids.two_phase_fluid.tanks_accumulators.receiver_accumulator","path":"Simscape / Fluids / Two-Phase Fluid / Tanks & Accumulators","ports":[["AV","two_phase_fluid"],["AL","two_phase_fluid"],["H","thermal"],["BV","two_phase_fluid"],["BL","two_phase_fluid"],["L","output"]],"params":[\r
["volume","Total tank volume","Total tank volume","1","m^3",[],"Main","主要"],\r
["tank_area","Tank cross-sectional area","Tank cross-sectional area","0.5","m^2",[],"Main","主要"],\r
["area_AV","Cross-sectional area at port AV","Cross-sectional area at port AV","0.01","m^2",[],"Main","主要"],\r
["area_BV","Cross-sectional area at port BV","Cross-sectional area at port BV","0.01","m^2",[],"Main","主要"],\r
["area_AL","Cross-sectional area at port AL","Cross-sectional area at port AL","0.01","m^2",[],"Main","主要"],\r
["area_BL","Cross-sectional area at port BL","Cross-sectional area at port BL","0.01","m^2",[],"Main","主要"],\r
["V_frac_liq_error","Liquid volume fraction out of range check","Liquid volume fraction out of range check","none","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Main","主要"],\r
["V_frac_liq_min","Minimum liquid volume fraction","Minimum liquid volume fraction","0.05","",[],"Main","主要"],\r
["V_frac_liq_max","Maximum liquid volume fraction","Maximum liquid volume fraction","0.95","",[],"Main","主要"],\r
["V_frac_smooth","Volume fraction threshold for transition to pure liquid or vapor","Volume fraction threshold for transition to pure liquid or vapor","0.05","",[],"Main","主要"],\r
["p_crit_error","Pressure above critical pressure check","Pressure above critical pressure check","error","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Main","主要"],\r
["hc_vap","Vapor heat transfer coefficient","Vapor heat transfer coefficient","20","W/(K*m^2)",[],"Heat Transfer","传热"],\r
["hc_liq","Liquid heat transfer coefficient","Liquid heat transfer coefficient","100","W/(K*m^2)",[],"Heat Transfer","传热"],\r
["p_init","Initial pressure","Initial pressure","0.101325","MPa",[],"Effects and Initial Conditions","效应和初始条件"],\r
["fraction_spec","Initial liquid fraction specification","Initial liquid fraction specification","Volume","",[["Mass","Liquid mass fraction","Liquid mass fraction"],["Volume","Liquid volume fraction","Liquid volume fraction"]],"Effects and Initial Conditions","效应和初始条件"],\r
["M_frac_liq_init","Initial liquid mass fraction","Initial liquid mass fraction","0.5","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["V_frac_liq_init","Initial liquid volume fraction","Initial liquid volume fraction","0.5","",[],"Effects and Initial Conditions","效应和初始条件"],\r
["saturated_init","Initial liquid and vapor volumes fully saturated","Initial liquid and vapor volumes fully saturated","true","",[["true","true","true"],["false","false","false"]],"Effects and Initial Conditions","效应和初始条件"],\r
["energy_spec","Initial fluid energy specification","Initial fluid energy specification","SubcoolingSuperheating","",[["SubcoolingSuperheating","Degree of subcooling and superheating","Degree of subcooling and superheating"],["Temperature","Temperature","温度"],["Enthalpy","Specific enthalpy","比焓"],["InternalEnergy","Specific internal energy","比内能"]],"Effects and Initial Conditions","效应和初始条件"],\r
["delta_T_sub_init","Initial liquid subcooling","Initial liquid subcooling","5","deltaK",[],"Effects and Initial Conditions","效应和初始条件"],\r
["delta_T_sup_init","Initial vapor superheating","Initial vapor superheating","5","deltaK",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_liq_init","Initial liquid temperature","Initial liquid temperature","368.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["T_vap_init","Initial vapor temperature","Initial vapor temperature","378.15","K",[],"Effects and Initial Conditions","效应和初始条件"],\r
["h_liq_init","Initial liquid specific enthalpy","Initial liquid specific enthalpy","400","kJ/kg",[],"Effects and Initial Conditions","效应和初始条件"],\r
["h_vap_init","Initial vapor specific enthalpy","Initial vapor specific enthalpy","2700","kJ/kg",[],"Effects and Initial Conditions","效应和初始条件"],\r
["u_liq_init","Initial liquid specific internal energy","Initial liquid specific internal energy","400","kJ/kg",[],"Effects and Initial Conditions","效应和初始条件"],\r
["u_vap_init","Initial vapor specific internal energy","Initial vapor specific internal energy","2700","kJ/kg",[],"Effects and Initial Conditions","效应和初始条件"],\r
["tau_vap_cond","Vaporization and condensation time constant","Vaporization and condensation time constant","0.1","s",[],"Effects and Initial Conditions","效应和初始条件"]\r
],"states":[],"zh":"储液器与气液分离器 (2P)"},\r
{"name":"System-Level Refrigeration Cycle (2P)","id":"fluids.two_phase_fluid.thermodynamic_cycles.system_level_refrigeration_cycle","path":"Simscape / Fluids / Two-Phase Fluid / Thermodynamic Cycles","ports":[["F","two_phase_fluid"],["S","input"],["Ac_MA","moist_air"],["Bc_MA","moist_air"],["Qc","output"],["Qe","output"],["Pwr","output"],["W","output"],["Ae_MA","moist_air"],["Be_MA","moist_air"]],"params":[\r
["capacity_spec","Capacity specification","Capacity specification","CoolingLoad","",[["CoolingLoad","Cooling load","Cooling load"],["HeatingLoad","Heating load","Heating load"],["MassFlowRate","Refrigerant mass flow rate","Refrigerant mass flow rate"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["Q_cond_nominal","Nominal condenser heat transfer","Nominal condenser heat transfer","15","kW",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["Q_evap_nominal","Nominal evaporator heat transfer","Nominal evaporator heat transfer","15","kW",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["mdot_nominal","Nominal mass flow rate","Nominal mass flow rate","0.005","kg/s",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["pressure_spec","Pressure specification","Pressure specification","Pressure","",[["Pressure","Specified pressure","Specified pressure"],["SaturationTemperature","Pressure at specified saturation temperature","Pressure at specified saturation temperature"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["p_cond_nominal","Nominal condenser pressure","Nominal condenser pressure","1","MPa",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["p_evap_nominal","Nominal evaporator pressure","Nominal evaporator pressure","0.1","MPa",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["T_cond_nominal","Nominal condensing (saturation) temperature","Nominal condensing (saturation) temperature","333.15","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["T_evap_nominal","Nominal evaporating (saturation) temperature","Nominal evaporating (saturation) temperature","273.15","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["delta_T_sub_nominal","Nominal condenser subcooling","Nominal condenser subcooling","5","deltaK",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["delta_T_sup_nominal","Nominal (static + opening) evaporator superheat","Nominal (static + opening) evaporator superheat","10","deltaK",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["delta_T_sup_static","Static (minimum) evaporator superheat","Static (minimum) evaporator superheat","5","deltaK",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["performance_spec","Performance specification","Performance specification","COPCooling","",[["COPCooling","Coefficient of performance for cooling","Coefficient of performance for cooling"],["COPHeating","Coefficient of performance for heating","Coefficient of performance for heating"],["CompressorEfficiency","Compressor isentropic efficiency","Compressor isentropic efficiency"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["COP_nominal","Coefficient of performance at nominal conditions","Coefficient of performance at nominal conditions","3","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["comp_eta_s","Compressor isentropic efficiency","Compressor isentropic efficiency","0.8","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["comp_eta_v_nominal","Compressor volumetric efficiency at nominal conditions","Compressor volumetric efficiency at nominal conditions","0.95","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["comp_eta_m","Compressor mechanical efficiency","Compressor mechanical efficiency","0.95","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["valve_max_fraction","Ratio of maximum to nominal expansion valve opening","Ratio of maximum to nominal expansion valve opening","1.5","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["valve_leak_fraction","Ratio of leakage to nominal expansion valve opening","Ratio of leakage to nominal expansion valve opening","1e-6","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["valve_smoothing_factor","Expansion valve smoothing factor","Expansion valve smoothing factor","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["volume_cond","Condenser refrigerant volume","Condenser refrigerant volume","0.001","m^3",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["volume_evap","Evaporator refrigerant volume","Evaporator refrigerant volume","0.001","m^3",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["receiver_volume","Liquid receiver tank volume","Liquid receiver tank volume","0.01","m^3",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["receiver_L_init","Initial receiver liquid level","Initial receiver liquid level","0.5","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["nominal_init","Initialize refrigerant to nominal operating conditions","Initialize refrigerant to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["p_cond_init","Initial condenser pressure","Initial condenser pressure","1","MPa",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["p_evap_init","Initial evaporator pressure","Initial evaporator pressure","0.1","MPa",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["h_cond_init","Initial condenser specific enthalpy [inlet, outlet]","Initial condenser specific enthalpy [inlet, outlet]","[450, 250]","kJ/kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["h_evap_init","Initial evaporator specific enthalpy [inlet, outlet]","Initial evaporator specific enthalpy [inlet, outlet]","[250, 400]","kJ/kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["receiver_saturated_init","Initial receiver liquid and vapor fully saturated","Initial receiver liquid and vapor fully saturated","true","",[["true","true","true"],["false","false","false"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["receiver_h_liq_init","Initial receiver liquid specific enthalpy","Initial receiver liquid specific enthalpy","500","kJ/kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["receiver_h_vap_init","Initial receiver vapor specific enthalpy","Initial receiver vapor specific enthalpy","3500","kJ/kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_domain","External fluid for condenser heat transfer","External fluid for condenser heat transfer","MoistAir","",[["Gas","Gas","Gas"],["MoistAir","Moist air","Moist air"],["ThermalLiquid","Thermal liquid","Thermal liquid"],["TwoPhaseFluid","Two-phase fluid","Two-phase fluid"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_mdot_nominal","Nominal mass flow rate","Nominal mass flow rate","0.5","kg/s",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_delta_p_nominal","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_pressure_spec","Pressure specification","Pressure specification","Pressure","",[["Pressure","Specified pressure","Specified pressure"],["SaturationTemperature","Pressure at specified saturation temperature","Pressure at specified saturation temperature"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_p_in_nominal","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_T_sat_nominal","Nominal saturation temperature","Nominal saturation temperature","400","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_inlet_spec","Inlet condition specification","Inlet condition specification","Enthalpy","",[["Temperature","Temperature","Temperature"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_T_in_nominal","Nominal inlet temperature","Nominal inlet temperature","400","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_h_in_nominal","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","500","kJ/kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_x_in_nominal","Nominal inlet vapor quality","Nominal inlet vapor quality","1","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_inlet_humidity_spec","Inlet humidity specification","Inlet humidity specification","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_RH_in_nominal","Nominal inlet relative humidity","Nominal inlet relative humidity","0.1","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_x_w_in_nominal","Nominal inlet specific humidity","Nominal inlet specific humidity","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_y_w_in_nominal","Nominal inlet water vapor mole fraction","Nominal inlet water vapor mole fraction","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_HR_in_nominal","Nominal inlet humidity ratio","Nominal inlet humidity ratio","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_Tw_in_nominal","Nominal inlet wet-bulb temperature","Nominal inlet wet-bulb temperature","287","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_inlet_trace_gas_spec","Inlet trace gas specification","Inlet trace gas specification","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_x_g_in_nominal","Nominal inlet trace gas mass fraction","Nominal inlet trace gas mass fraction","0.001","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_y_g_in_nominal","Nominal inlet trace gas mole fraction","Nominal inlet trace gas mole fraction","0.001","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_volume","External fluid volume","External fluid volume","0.1","m^3",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["area_Ac","Cross-sectional area at port Ac","Cross-sectional area at port Ac","0.01","m^2",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["area_Bc","Cross-sectional area at port Bc","Cross-sectional area at port Bc","0.01","m^2",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_wall_thermal_mass","Enable condenser wall thermal mass","Enable condenser wall thermal mass","false","",[["true","true","true"],["false","false","false"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_mass_wall","Condenser wall mass","Condenser wall mass","1","kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_cp_wall","Condenser wall specific heat","Condenser wall specific heat","490","J/(K*kg)",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_nominal_init","Initialize to nominal operating conditions","Initialize to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_p_init","Initial pressure","Initial pressure","0.101325","MPa",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_energy_spec","Initial fluid energy specification","Initial fluid energy specification","enthalpy","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_T_init","Initial temperature","Initial temperature","293.15","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_x_init","Initial vapor quality","Initial vapor quality","0.5","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_alpha_init","Initial vapor void fraction","Initial vapor void fraction","0.5","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_h_init","Initial specific enthalpy","Initial specific enthalpy","1500","kJ/kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_u_init","Initial specific internal energy","Initial specific internal energy","1500","kJ/kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_humidity_spec","Initial humidity specification","初始湿度指定方式","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_RH_init","Initial relative humidity","Initial relative humidity","0.5","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_x_w_init","Initial specific humidity","Initial specific humidity","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_y_w_init","Initial water vapor mole fraction","Initial water vapor mole fraction","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_HR_init","Initial humidity ratio","Initial humidity ratio","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_Tw_init","Initial wet-bulb temperature","Initial wet-bulb temperature","287","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_trace_gas_spec","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_x_g_init","Initial trace gas mass fraction","Initial trace gas mass fraction","0.001","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_y_g_init","Initial trace gas mole fraction","Initial trace gas mole fraction","0.001","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_r_d_init","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_T_wall_init","Initial condenser wall temperature","Initial condenser wall temperature","293.15","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_RH_ws","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_time_constant_cond","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_time_constant_evap","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_fraction_entrained","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_domain","External fluid for evaporator heat transfer","External fluid for evaporator heat transfer","MoistAir","",[["Gas","Gas","Gas"],["MoistAir","Moist air","Moist air"],["ThermalLiquid","Thermal liquid","Thermal liquid"],["TwoPhaseFluid","Two-phase fluid","Two-phase fluid"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_mdot_nominal","Nominal mass flow rate","Nominal mass flow rate","0.5","kg/s",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_delta_p_nominal","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_pressure_spec","Pressure specification","Pressure specification","Pressure","",[["Pressure","Specified pressure","Specified pressure"],["SaturationTemperature","Pressure at specified saturation temperature","Pressure at specified saturation temperature"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_p_in_nominal","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_T_sat_nominal","Nominal saturation temperature","Nominal saturation temperature","400","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_inlet_spec","Inlet condition specification","Inlet condition specification","Enthalpy","",[["Temperature","Temperature","Temperature"],["Enthalpy","Specific enthalpy","Specific enthalpy"],["Quality","Vapor quality","Vapor quality"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_T_in_nominal","Nominal inlet temperature","Nominal inlet temperature","400","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_h_in_nominal","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","500","kJ/kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_x_in_nominal","Nominal inlet vapor quality","Nominal inlet vapor quality","1","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_inlet_humidity_spec","Inlet humidity specification","Inlet humidity specification","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_RH_in_nominal","Nominal inlet relative humidity","Nominal inlet relative humidity","0.1","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_x_w_in_nominal","Nominal inlet specific humidity","Nominal inlet specific humidity","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_y_w_in_nominal","Nominal inlet water vapor mole fraction","Nominal inlet water vapor mole fraction","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_HR_in_nominal","Nominal inlet humidity ratio","Nominal inlet humidity ratio","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_Tw_in_nominal","Nominal inlet wet-bulb temperature","Nominal inlet wet-bulb temperature","287","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_inlet_trace_gas_spec","Inlet trace gas specification","Inlet trace gas specification","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_x_g_in_nominal","Nominal inlet trace gas mass fraction","Nominal inlet trace gas mass fraction","0.001","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_y_g_in_nominal","Nominal inlet trace gas mole fraction","Nominal inlet trace gas mole fraction","0.001","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_volume","External fluid volume","External fluid volume","0.1","m^3",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["area_Ae","Cross-sectional area at port Ae","Cross-sectional area at port Ae","0.01","m^2",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["area_Be","Cross-sectional area at port Be","Cross-sectional area at port Be","0.01","m^2",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_wall_thermal_mass","Enable evaporator wall thermal mass","Enable evaporator wall thermal mass","false","",[["true","true","true"],["false","false","false"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_mass_wall","Evaporator wall mass","Evaporator wall mass","1","kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_cp_wall","Evaporator wall specific heat","Evaporator wall specific heat","490","J/(K*kg)",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_nominal_init","Initialize to nominal operating conditions","Initialize to nominal operating conditions","true","",[["true","true","true"],["false","false","false"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_p_init","Initial pressure","Initial pressure","0.101325","MPa",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_energy_spec","Initial fluid energy specification","Initial fluid energy specification","enthalpy","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_T_init","Initial temperature","Initial temperature","293.15","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_x_init","Initial vapor quality","Initial vapor quality","0.5","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_alpha_init","Initial vapor void fraction","Initial vapor void fraction","0.5","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_h_init","Initial specific enthalpy","Initial specific enthalpy","1500","kJ/kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_u_init","Initial specific internal energy","Initial specific internal energy","1500","kJ/kg",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_humidity_spec","Initial humidity specification","初始湿度指定方式","RelativeHumidity","",[["RelativeHumidity","Relative humidity","相对湿度"],["SpecificHumidity","Specific humidity","比湿"],["MoleFraction","Mole fraction","摩尔分数"],["HumidityRatio","Humidity ratio","湿度比"],["WetBulbTemperature","Wet-bulb temperature","湿球温度"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_RH_init","Initial relative humidity","Initial relative humidity","0.5","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_x_w_init","Initial specific humidity","Initial specific humidity","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_y_w_init","Initial water vapor mole fraction","Initial water vapor mole fraction","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_HR_init","Initial humidity ratio","Initial humidity ratio","0.01","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_Tw_init","Initial wet-bulb temperature","Initial wet-bulb temperature","287","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_trace_gas_spec","Initial trace gas specification","初始微量气体指定方式","mass_fraction","",[["mass_fraction","Mass fraction","质量分数"],["mole_fraction","Mole fraction","摩尔分数"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_x_g_init","Initial trace gas mass fraction","Initial trace gas mass fraction","0.001","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_y_g_init","Initial trace gas mole fraction","Initial trace gas mole fraction","0.001","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_r_d_init","Initial mass ratio of water droplets to moist air","水滴与湿空气的初始质量比","0","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_T_wall_init","Initial evaporator wall temperature","Initial evaporator wall temperature","293.15","K",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_RH_ws","Relative humidity at saturation","饱和时的相对湿度","1","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_time_constant_cond","Water vapor condensation time constant","水蒸气冷凝时间常数","1e-3","s",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_time_constant_evap","Water droplets evaporation time constant","水滴蒸发时间常数","1e-3","s",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_fraction_entrained","Fraction of condensate entrained as water droplets","以水滴形式夹带的冷凝水比例","1","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_coeff_modify","Modify condenser Nusselt number correlation coefficients","Modify condenser Nusselt number correlation coefficients","false","",[["true","true","true"],["false","false","false"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_a_liq_refrig","a in Nu = a*Re^b*Pr^c for refrigerant, liquid regime","a in Nu = a*Re^b*Pr^c for refrigerant, liquid regime","0.023","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_a_mix_refrig","a in Nu = a*Re^b*Pr^c for refrigerant, mixture regime","a in Nu = a*Re^b*Pr^c for refrigerant, mixture regime","0.05","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_a_vap_refrig","a in Nu = a*Re^b*Pr^c for refrigerant, vapor regime","a in Nu = a*Re^b*Pr^c for refrigerant, vapor regime","0.023","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_b_refrig","b in Nu = a*Re^b*Pr^c for refrigerant","b in Nu = a*Re^b*Pr^c for refrigerant","0.8","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_c_refrig","c in Nu = a*Re^b*Pr^c for refrigerant","c in Nu = a*Re^b*Pr^c for refrigerant","0.33","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_a_liq_extfld","a in Nu = a*Re^b*Pr^c for external fluid, liquid regime","a in Nu = a*Re^b*Pr^c for external fluid, liquid regime","0.023","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_a_mix_extfld","a in Nu = a*Re^b*Pr^c for external fluid, mixture regime","a in Nu = a*Re^b*Pr^c for external fluid, mixture regime","0.05","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_a_vap_extfld","a in Nu = a*Re^b*Pr^c for external fluid, vapor regime","a in Nu = a*Re^b*Pr^c for external fluid, vapor regime","0.023","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_a_extfld","a in Nu = a*Re^b*Pr^c for external fluid","a in Nu = a*Re^b*Pr^c for external fluid","0.023","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_b_extfld","b in Nu = a*Re^b*Pr^c for external fluid","b in Nu = a*Re^b*Pr^c for external fluid","0.8","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["cond_c_extfld","c in Nu = a*Re^b*Pr^c for external fluid","c in Nu = a*Re^b*Pr^c for external fluid","0.33","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_coeff_modify","Modify evaporator Nusselt number correlation coefficients","Modify evaporator Nusselt number correlation coefficients","false","",[["true","true","true"],["false","false","false"]],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_a_liq_refrig","a in Nu = a*Re^b*Pr^c for refrigerant, liquid regime","a in Nu = a*Re^b*Pr^c for refrigerant, liquid regime","0.023","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_a_mix_refrig","a in Nu = a*Re^b*Pr^c for refrigerant, mixture regime","a in Nu = a*Re^b*Pr^c for refrigerant, mixture regime","0.05","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_a_vap_refrig","a in Nu = a*Re^b*Pr^c for refrigerant, vapor regime","a in Nu = a*Re^b*Pr^c for refrigerant, vapor regime","0.023","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_b_refrig","b in Nu = a*Re^b*Pr^c for refrigerant","b in Nu = a*Re^b*Pr^c for refrigerant","0.8","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_c_refrig","c in Nu = a*Re^b*Pr^c for refrigerant","c in Nu = a*Re^b*Pr^c for refrigerant","0.33","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_a_liq_extfld","a in Nu = a*Re^b*Pr^c for external fluid, liquid regime","a in Nu = a*Re^b*Pr^c for external fluid, liquid regime","0.023","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_a_mix_extfld","a in Nu = a*Re^b*Pr^c for external fluid, mixture regime","a in Nu = a*Re^b*Pr^c for external fluid, mixture regime","0.05","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_a_vap_extfld","a in Nu = a*Re^b*Pr^c for external fluid, vapor regime","a in Nu = a*Re^b*Pr^c for external fluid, vapor regime","0.023","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_a_extfld","a in Nu = a*Re^b*Pr^c for external fluid","a in Nu = a*Re^b*Pr^c for external fluid","0.023","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_b_extfld","b in Nu = a*Re^b*Pr^c for external fluid","b in Nu = a*Re^b*Pr^c for external fluid","0.8","",[],"Refrigeration Cycle","Refrigeration Cycle"],\r
["evap_c_extfld","c in Nu = a*Re^b*Pr^c for external fluid","c in Nu = a*Re^b*Pr^c for external fluid","0.33","",[],"Refrigeration Cycle","Refrigeration Cycle"]\r
],"states":[],"zh":"系统级制冷循环 (2P)"},\r
{"name":"Two-Phase Fluid Predefined Properties (2P)","id":"fluids.two_phase_fluid.utilities.two_phase_fluid_predefined_properties","path":"Simscape / Fluids / Two-Phase Fluid / Utilities","ports":[["A","two_phase_fluid"]],"params":[\r
["fluid","Two-phase fluid","Two-phase fluid","Water","",[["Ammonia","Ammonia (R-717)","Ammonia (R-717)"],["CarbonDioxide","Carbon dioxide (R-744)","Carbon dioxide (R-744)"],["Isobutane","Isobutane (R-600a)","Isobutane (R-600a)"],["Propane","Propane (R-290)","Propane (R-290)"],["Water","Water (R-718)","Water (R-718)"],["R1233zdE","R-1233zd(E)","R-1233zd(E)"],["R1234yf","R-1234yf","R-1234yf"],["R134a","R-134a","R-134a"],["R22","R-22","R-22"],["R32","R-32","R-32"],["R404A","R-404A","R-404A"],["R407C","R-407C","R-407C"],["R410A","R-410A","R-410A"],["R454B","R-454B","R-454B"]],"Parameters","参数"],\r
["p_atm","Atmospheric pressure","Atmospheric pressure","0.101325","MPa",[],"Parameters","参数"],\r
["properties_range_check","Pressure and specific internal energy outside valid range","Pressure and specific internal energy outside valid range","error","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Parameters","参数"],\r
["q_rev","Dynamic pressure threshold for flow reversal","Dynamic pressure threshold for flow reversal","0.01","Pa",[],"Parameters","参数"]\r
],"states":[],"zh":"两相流体预定义属性 (2P)"},\r
{"name":"4-Way 2-Position Directional Valve (2P)","id":"fluids.two_phase_fluid.valves_orifices.directional_control_valves.directional_valve_4_way_2_position_liquid","path":"Simscape / Fluids / Two-Phase Fluid / Valves & Orifices / Directional Control Valves","ports":[["S","input"],["A","two_phase_fluid"],["B","two_phase_fluid"],["P","two_phase_fluid"],["T","two_phase_fluid"]],"params":[\r
["open_orifices_pos","Positive spool position open connections","Positive spool position open connections","PA_BT","",[["AllClosed","All closed","All closed"],["PA_BT","P-A, B-T","P-A, B-T"],["PA_PB","P-A, P-B","P-A, P-B"],["PB_AT","P-B, A-T","P-B, A-T"],["PA","P-A","P-A"],["PB","P-B","P-B"],["PA_PB_AT_BT","P-A, P-B, A-T, B-T","P-A, P-B, A-T, B-T"]],"Valve Configuration","阀门配置"],\r
["open_orifices_neg","Negative spool position open connections","Negative spool position open connections","PB_AT","",[["AllClosed","All closed","All closed"],["PA_BT","P-A, B-T","P-A, B-T"],["PA_PB","P-A, P-B","P-A, P-B"],["PB_AT","P-B, A-T","P-B, A-T"],["PA","P-A","P-A"],["PB","P-B","P-B"],["PA_PB_AT_BT","P-A, P-B, A-T, B-T","P-A, P-B, A-T, B-T"]],"Valve Configuration","阀门配置"],\r
["area_spec","Area characteristics","Area characteristics","Identical","",[["Identical","Identical for all flow paths","Identical for all flow paths"],["Different","Different for each flow path","Different for each flow path"]],"Model Parameterization","模型参数化"],\r
["liquid_valve_parameterization","Orifice parameterization","Orifice parameterization","LinearArea","",[["LinearNominalMassFlow","Linear - Nominal mass flow rate vs. spool travel","Linear - Nominal mass flow rate vs. spool travel"],["LinearArea","Linear - Area vs. spool travel","Linear - Area vs. spool travel"],["Tabulated1DArea","Tabulated data - Area vs. spool travel","Tabulated data - Area vs. spool travel"]],"Model Parameterization","模型参数化"],\r
["del_S_max","Spool travel between closed and open orifice","Spool travel between closed and open orifice","0.005","m",[],"Model Parameterization","模型参数化"],\r
["mdot_nominal_max","Nominal mass flow rate at maximum orifice opening","Nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"Model Parameterization","模型参数化"],\r
["delta_p_nominal_max","Nominal pressure drop at maximum orifice opening","Nominal pressure drop at maximum orifice opening","0.001","MPa",[],"Model Parameterization","模型参数化"],\r
["energy_spec","Nominal inlet condition specification","Nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Model Parameterization","模型参数化"],\r
["p_inlet","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Model Parameterization","模型参数化"],\r
["T_inlet","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Model Parameterization","模型参数化"],\r
["x_inlet","Nominal inlet vapor quality","Nominal inlet vapor quality","0","",[],"Model Parameterization","模型参数化"],\r
["alpha_inlet","Nominal inlet vapor void fraction","Nominal inlet vapor void fraction","0","",[],"Model Parameterization","模型参数化"],\r
["h_inlet","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","400","kJ/kg",[],"Model Parameterization","模型参数化"],\r
["u_inlet","Nominal inlet specific internal energy","Nominal inlet specific internal energy","400","kJ/kg",[],"Model Parameterization","模型参数化"],\r
["valve_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Model Parameterization","模型参数化"],\r
["del_S_TLU","Spool travel vector","Spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"Model Parameterization","模型参数化"],\r
["valve_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"Model Parameterization","模型参数化"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Model Parameterization","模型参数化"],\r
["pressure_recovery","Pressure recovery","Pressure recovery","false","",[["true","true","true"],["false","false","false"]],"Model Parameterization","模型参数化"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Model Parameterization","模型参数化"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Model Parameterization","模型参数化"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Model Parameterization","模型参数化"],\r
["tau_x","Inlet phase change time constant","Inlet phase change time constant","0.1","s",[],"Model Parameterization","模型参数化"],\r
["area","Cross-sectional area at ports P, T, A, and B","Cross-sectional area at ports P, T, A, and B","0.01","m^2",[],"Model Parameterization","模型参数化"],\r
["S_max_PA","Spool position at maximum P-A orifice area","Spool position at maximum P-A orifice area","5e-3","m",[],"P-A Orifice","P-A 节流口"],\r
["del_S_max_PA","P-A spool travel between closed and open orifice","P-A spool travel between closed and open orifice","0.005","m",[],"P-A Orifice","P-A 节流口"],\r
["mdot_nominal_max_PA","P-A nominal mass flow rate at maximum orifice opening","P-A nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"P-A Orifice","P-A 节流口"],\r
["delta_p_nominal_max_PA","P-A nominal pressure drop at maximum orifice opening","P-A nominal pressure drop at maximum orifice opening","0.001","MPa",[],"P-A Orifice","P-A 节流口"],\r
["energy_spec_PA","P-A nominal inlet condition specification","P-A nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"P-A Orifice","P-A 节流口"],\r
["p_inlet_PA","P-A nominal inlet pressure","P-A nominal inlet pressure","0.101325","MPa",[],"P-A Orifice","P-A 节流口"],\r
["T_inlet_PA","P-A nominal inlet temperature","P-A nominal inlet temperature","293.15","K",[],"P-A Orifice","P-A 节流口"],\r
["x_inlet_PA","P-A nominal inlet vapor quality","P-A nominal inlet vapor quality","0","",[],"P-A Orifice","P-A 节流口"],\r
["alpha_inlet_PA","P-A nominal inlet vapor void fraction","P-A nominal inlet vapor void fraction","0","",[],"P-A Orifice","P-A 节流口"],\r
["h_inlet_PA","P-A nominal inlet specific enthalpy","P-A nominal inlet specific enthalpy","400","kJ/kg",[],"P-A Orifice","P-A 节流口"],\r
["u_inlet_PA","P-A nominal inlet specific internal energy","P-A nominal inlet specific internal energy","400","kJ/kg",[],"P-A Orifice","P-A 节流口"],\r
["valve_area_max_PA","P-A maximum orifice area","P-A maximum orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["del_S_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["valve_area_TLU_PA","P-A orifice area vector","P-A orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"P-A Orifice","P-A 节流口"],\r
["mdot_nominal_const_PA","P-A constant orifice nominal mass flow rate","P-A constant orifice nominal mass flow rate","0.1","kg/s",[],"P-A Orifice","P-A 节流口"],\r
["delta_p_nominal_const_PA","P-A constant orifice nominal pressure drop","P-A constant orifice nominal pressure drop","0.001","MPa",[],"P-A Orifice","P-A 节流口"],\r
["valve_area_const_PA","P-A constant orifice area","P-A constant orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["S_max_PB","Spool position at maximum P-B orifice area","Spool position at maximum P-B orifice area","-5e-3","m",[],"P-B Orifice","P-B 节流口"],\r
["del_S_max_PB","P-B spool travel between closed and open orifice","P-B spool travel between closed and open orifice","0.005","m",[],"P-B Orifice","P-B 节流口"],\r
["mdot_nominal_max_PB","P-B nominal mass flow rate at maximum orifice opening","P-B nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"P-B Orifice","P-B 节流口"],\r
["delta_p_nominal_max_PB","P-B nominal pressure drop at maximum orifice opening","P-B nominal pressure drop at maximum orifice opening","0.001","MPa",[],"P-B Orifice","P-B 节流口"],\r
["energy_spec_PB","P-B nominal inlet condition specification","P-B nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"P-B Orifice","P-B 节流口"],\r
["p_inlet_PB","P-B nominal inlet pressure","P-B nominal inlet pressure","0.101325","MPa",[],"P-B Orifice","P-B 节流口"],\r
["T_inlet_PB","P-B nominal inlet temperature","P-B nominal inlet temperature","293.15","K",[],"P-B Orifice","P-B 节流口"],\r
["x_inlet_PB","P-B nominal inlet vapor quality","P-B nominal inlet vapor quality","0","",[],"P-B Orifice","P-B 节流口"],\r
["alpha_inlet_PB","P-B nominal inlet vapor void fraction","P-B nominal inlet vapor void fraction","0","",[],"P-B Orifice","P-B 节流口"],\r
["h_inlet_PB","P-B nominal inlet specific enthalpy","P-B nominal inlet specific enthalpy","400","kJ/kg",[],"P-B Orifice","P-B 节流口"],\r
["u_inlet_PB","P-B nominal inlet specific internal energy","P-B nominal inlet specific internal energy","400","kJ/kg",[],"P-B Orifice","P-B 节流口"],\r
["valve_area_max_PB","P-B maximum orifice area","P-B maximum orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["del_S_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["valve_area_TLU_PB","P-B orifice area vector","P-B orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"P-B Orifice","P-B 节流口"],\r
["mdot_nominal_const_PB","P-B constant orifice nominal mass flow rate","P-B constant orifice nominal mass flow rate","0.1","kg/s",[],"P-B Orifice","P-B 节流口"],\r
["delta_p_nominal_const_PB","P-B constant orifice nominal pressure drop","P-B constant orifice nominal pressure drop","0.001","MPa",[],"P-B Orifice","P-B 节流口"],\r
["valve_area_const_PB","P-B constant orifice area","P-B constant orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["S_max_AT","Spool position at maximum A-T orifice area","Spool position at maximum A-T orifice area","-5e-3","m",[],"A-T Orifice","A-T 节流口"],\r
["del_S_max_AT","A-T spool travel between closed and open orifice","A-T spool travel between closed and open orifice","0.005","m",[],"A-T Orifice","A-T 节流口"],\r
["mdot_nominal_max_AT","A-T nominal mass flow rate at maximum orifice opening","A-T nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"A-T Orifice","A-T 节流口"],\r
["delta_p_nominal_max_AT","A-T nominal pressure drop at maximum orifice opening","A-T nominal pressure drop at maximum orifice opening","0.001","MPa",[],"A-T Orifice","A-T 节流口"],\r
["energy_spec_AT","A-T nominal inlet condition specification","A-T nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"A-T Orifice","A-T 节流口"],\r
["p_inlet_AT","A-T nominal inlet pressure","A-T nominal inlet pressure","0.101325","MPa",[],"A-T Orifice","A-T 节流口"],\r
["T_inlet_AT","A-T nominal inlet temperature","A-T nominal inlet temperature","293.15","K",[],"A-T Orifice","A-T 节流口"],\r
["x_inlet_AT","A-T nominal inlet vapor quality","A-T nominal inlet vapor quality","0","",[],"A-T Orifice","A-T 节流口"],\r
["alpha_inlet_AT","A-T nominal inlet vapor void fraction","A-T nominal inlet vapor void fraction","0","",[],"A-T Orifice","A-T 节流口"],\r
["h_inlet_AT","A-T nominal inlet specific enthalpy","A-T nominal inlet specific enthalpy","400","kJ/kg",[],"A-T Orifice","A-T 节流口"],\r
["u_inlet_AT","A-T nominal inlet specific internal energy","A-T nominal inlet specific internal energy","400","kJ/kg",[],"A-T Orifice","A-T 节流口"],\r
["valve_area_max_AT","A-T maximum orifice area","A-T maximum orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["del_S_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["valve_area_TLU_AT","A-T orifice area vector","A-T orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"A-T Orifice","A-T 节流口"],\r
["mdot_nominal_const_AT","A-T constant orifice nominal mass flow rate","A-T constant orifice nominal mass flow rate","0.1","kg/s",[],"A-T Orifice","A-T 节流口"],\r
["delta_p_nominal_const_AT","A-T constant orifice nominal pressure drop","A-T constant orifice nominal pressure drop","0.001","MPa",[],"A-T Orifice","A-T 节流口"],\r
["valve_area_const_AT","A-T constant orifice area","A-T constant orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["S_max_BT","Spool position at maximum B-T orifice area","Spool position at maximum B-T orifice area","5e-3","m",[],"B-T Orifice","B-T 节流口"],\r
["del_S_max_BT","B-T spool travel between closed and open orifice","B-T spool travel between closed and open orifice","0.005","m",[],"B-T Orifice","B-T 节流口"],\r
["mdot_nominal_max_BT","B-T nominal mass flow rate at maximum orifice opening","B-T nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"B-T Orifice","B-T 节流口"],\r
["delta_p_nominal_max_BT","B-T nominal pressure drop at maximum orifice opening","B-T nominal pressure drop at maximum orifice opening","0.001","MPa",[],"B-T Orifice","B-T 节流口"],\r
["energy_spec_BT","B-T nominal inlet condition specification","B-T nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"B-T Orifice","B-T 节流口"],\r
["p_inlet_BT","B-T nominal inlet pressure","B-T nominal inlet pressure","0.101325","MPa",[],"B-T Orifice","B-T 节流口"],\r
["T_inlet_BT","B-T nominal inlet temperature","B-T nominal inlet temperature","293.15","K",[],"B-T Orifice","B-T 节流口"],\r
["x_inlet_BT","B-T nominal inlet vapor quality","B-T nominal inlet vapor quality","0","",[],"B-T Orifice","B-T 节流口"],\r
["alpha_inlet_BT","B-T nominal inlet vapor void fraction","B-T nominal inlet vapor void fraction","0","",[],"B-T Orifice","B-T 节流口"],\r
["h_inlet_BT","B-T nominal inlet specific enthalpy","B-T nominal inlet specific enthalpy","400","kJ/kg",[],"B-T Orifice","B-T 节流口"],\r
["u_inlet_BT","B-T nominal inlet specific internal energy","B-T nominal inlet specific internal energy","400","kJ/kg",[],"B-T Orifice","B-T 节流口"],\r
["valve_area_max_BT","B-T maximum orifice area","B-T maximum orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["del_S_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["valve_area_TLU_BT","B-T orifice area vector","B-T orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"B-T Orifice","B-T 节流口"],\r
["mdot_nominal_const_BT","B-T constant orifice nominal mass flow rate","B-T constant orifice nominal mass flow rate","0.1","kg/s",[],"B-T Orifice","B-T 节流口"],\r
["delta_p_nominal_const_BT","B-T constant orifice nominal pressure drop","B-T constant orifice nominal pressure drop","0.001","MPa",[],"B-T Orifice","B-T 节流口"],\r
["valve_area_const_BT","B-T constant orifice area","B-T constant orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["vapor_valve_parameterization","Orifice parameterization","Orifice parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["Area","Orifice area","Orifice area"]],"Model Parameterization","模型参数化"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Model Parameterization","模型参数化"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Model Parameterization","模型参数化"],\r
["del_S_Cv_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Model Parameterization","模型参数化"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Model Parameterization","模型参数化"],\r
["del_S_Kv_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Model Parameterization","模型参数化"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Model Parameterization","模型参数化"],\r
["del_S_orifice_area_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Model Parameterization","模型参数化"],\r
["Cv_const_PA","P-A constant orifice Cv flow coefficient","P-A constant orifice Cv flow coefficient","4","",[],"P-A Orifice","P-A 节流口"],\r
["Cv_max_PA","P-A orifice maximum Cv flow coefficient","P-A orifice maximum Cv flow coefficient","4","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_Cv_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["Cv_TLU_PA","P-A orifice Cv flow coefficient vector","P-A orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-A Orifice","P-A 节流口"],\r
["xT_Cv_PA","P-A orifice xT pressure differential ratio factor at choked flow","P-A orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-A Orifice","P-A 节流口"],\r
["Kv_const_PA","P-A constant orifice Kv flow coefficient","P-A constant orifice Kv flow coefficient","3.6","",[],"P-A Orifice","P-A 节流口"],\r
["Kv_max_PA","P-A orifice maximum Kv flow coefficient","P-A orifice maximum Kv flow coefficient","3.6","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_Kv_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["Kv_TLU_PA","P-A orifice Kv flow coefficient vector","P-A orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-A Orifice","P-A 节流口"],\r
["xT_Kv_PA","P-A orifice xT pressure differential ratio factor at choked flow","P-A orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_const_PA","P-A constant orifice area","P-A constant orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_max_PA","P-A maximum orifice area","P-A maximum orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["del_S_orifice_area_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_TLU_PA","P-A orifice area vector","P-A orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-A Orifice","P-A 节流口"],\r
["Cv_const_PB","P-B constant orifice Cv flow coefficient","P-B constant orifice Cv flow coefficient","4","",[],"P-B Orifice","P-B 节流口"],\r
["Cv_max_PB","P-B orifice maximum Cv flow coefficient","P-B orifice maximum Cv flow coefficient","4","",[],"P-B Orifice","P-B 节流口"],\r
["del_S_Cv_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["Cv_TLU_PB","P-B orifice Cv flow coefficient vector","P-B orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-B Orifice","P-B 节流口"],\r
["xT_Cv_PB","P-B orifice xT pressure differential ratio factor at choked flow","P-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-B Orifice","P-B 节流口"],\r
["Kv_const_PB","P-B constant orifice Kv flow coefficient","P-B constant orifice Kv flow coefficient","3.6","",[],"P-B Orifice","P-B 节流口"],\r
["Kv_max_PB","P-B orifice maximum Kv flow coefficient","P-B orifice maximum Kv flow coefficient","3.6","",[],"P-B Orifice","P-B 节流口"],\r
["del_S_Kv_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["Kv_TLU_PB","P-B orifice Kv flow coefficient vector","P-B orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-B Orifice","P-B 节流口"],\r
["xT_Kv_PB","P-B orifice xT pressure differential ratio factor at choked flow","P-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_const_PB","P-B constant orifice area","P-B constant orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_max_PB","P-B maximum orifice area","P-B maximum orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["del_S_orifice_area_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_TLU_PB","P-B orifice area vector","P-B orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-B Orifice","P-B 节流口"],\r
["Cv_const_AT","A-T constant orifice Cv flow coefficient","A-T constant orifice Cv flow coefficient","4","",[],"A-T Orifice","A-T 节流口"],\r
["Cv_max_AT","A-T orifice maximum Cv flow coefficient","A-T orifice maximum Cv flow coefficient","4","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_Cv_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["Cv_TLU_AT","A-T orifice Cv flow coefficient vector","A-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"A-T Orifice","A-T 节流口"],\r
["xT_Cv_AT","A-T orifice xT pressure differential ratio factor at choked flow","A-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-T Orifice","A-T 节流口"],\r
["Kv_const_AT","A-T constant orifice Kv flow coefficient","A-T constant orifice Kv flow coefficient","3.6","",[],"A-T Orifice","A-T 节流口"],\r
["Kv_max_AT","A-T orifice maximum Kv flow coefficient","A-T orifice maximum Kv flow coefficient","3.6","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_Kv_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["Kv_TLU_AT","A-T orifice Kv flow coefficient vector","A-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"A-T Orifice","A-T 节流口"],\r
["xT_Kv_AT","A-T orifice xT pressure differential ratio factor at choked flow","A-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_const_AT","A-T constant orifice area","A-T constant orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_max_AT","A-T maximum orifice area","A-T maximum orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["del_S_orifice_area_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_TLU_AT","A-T orifice area vector","A-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"A-T Orifice","A-T 节流口"],\r
["Cv_const_BT","B-T constant orifice Cv flow coefficient","B-T constant orifice Cv flow coefficient","4","",[],"B-T Orifice","B-T 节流口"],\r
["Cv_max_BT","B-T orifice maximum Cv flow coefficient","B-T orifice maximum Cv flow coefficient","4","",[],"B-T Orifice","B-T 节流口"],\r
["del_S_Cv_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["Cv_TLU_BT","B-T orifice Cv flow coefficient vector","B-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"B-T Orifice","B-T 节流口"],\r
["xT_Cv_BT","B-T orifice xT pressure differential ratio factor at choked flow","B-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"B-T Orifice","B-T 节流口"],\r
["Kv_const_BT","B-T constant orifice Kv flow coefficient","B-T constant orifice Kv flow coefficient","3.6","",[],"B-T Orifice","B-T 节流口"],\r
["Kv_max_BT","B-T orifice maximum Kv flow coefficient","B-T orifice maximum Kv flow coefficient","3.6","",[],"B-T Orifice","B-T 节流口"],\r
["del_S_Kv_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["Kv_TLU_BT","B-T orifice Kv flow coefficient vector","B-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"B-T Orifice","B-T 节流口"],\r
["xT_Kv_BT","B-T orifice xT pressure differential ratio factor at choked flow","B-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_const_BT","B-T constant orifice area","B-T constant orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_max_BT","B-T maximum orifice area","B-T maximum orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["del_S_orifice_area_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_TLU_BT","B-T orifice area vector","B-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"B-T Orifice","B-T 节流口"]\r
],"states":[],"zh":"二位四通方向阀 (2P)"},\r
{"name":"4-Way 3-Position Directional Valve (2P)","id":"fluids.two_phase_fluid.valves_orifices.directional_control_valves.directional_valve_4_way_3_position_liquid","path":"Simscape / Fluids / Two-Phase Fluid / Valves & Orifices / Directional Control Valves","ports":[["S","input"],["A","two_phase_fluid"],["B","two_phase_fluid"],["P","two_phase_fluid"],["T","two_phase_fluid"]],"params":[\r
["open_orifices_pos","Positive spool position open connections","Positive spool position open connections","PA_BT","",[["PA_BT","P-A, B-T","P-A, B-T"],["PA_PB","P-A, P-B","P-A, P-B"],["PB_AT","P-B, A-T","P-B, A-T"],["PA","P-A","P-A"],["PB","P-B","P-B"],["PA_PB_AB","P-A, P-B, A-B","P-A, P-B, A-B"]],"Valve Configuration","阀门配置"],\r
["open_orifices_neu","Neutral spool position open connections","Neutral spool position open connections","AllClosed","",[["AllClosed","All closed","All closed"],["PA_PB_AT_BT","P-A, P-B, A-T, B-T","P-A, P-B, A-T, B-T"],["AT_BT","A-T, B-T","A-T, B-T"],["PA_AT","P-A, A-T","P-A, A-T"],["PA_BT","P-A, B-T","P-A, B-T"],["PA_PB","P-A, P-B","P-A, P-B"],["PB_AT","P-B, A-T","P-B, A-T"],["PB_BT","P-B, B-T","P-B, B-T"],["AT","A-T","A-T"],["BT","B-T","B-T"],["PA","P-A","P-A"],["PB","P-B","P-B"],["PT","P-T","P-T"],["PA_AT_PT","P-A, A-T, P-T","P-A, A-T, P-T"],["PA_PB_AB","P-A, P-B, A-B","P-A, P-B, A-B"],["PB_BT_PT","P-B, B-T, P-T","P-B, B-T, P-T"],["PA_PB_AT_BT_PT","P-A, P-B, A-T, B-T, P-T","P-A, P-B, A-T, B-T, P-T"]],"Valve Configuration","阀门配置"],\r
["open_orifices_neg","Negative spool position open connections","Negative spool position open connections","PB_AT","",[["PA_BT","P-A, B-T","P-A, B-T"],["PA_PB","P-A, P-B","P-A, P-B"],["PB_AT","P-B, A-T","P-B, A-T"],["PA","P-A","P-A"],["PB","P-B","P-B"],["PA_PB_AB","P-A, P-B, A-B","P-A, P-B, A-B"]],"Valve Configuration","阀门配置"],\r
["neutral_assert_action","Consistency check for neutral spool position open connections","Consistency check for neutral spool position open connections","warn","",[["none","None","无"],["warn","Warning","警告"],["error","Error","错误"]],"Valve Configuration","阀门配置"],\r
["area_spec","Area characteristics","Area characteristics","Identical","",[["Identical","Identical for all flow paths","Identical for all flow paths"],["Different","Different for each flow path","Different for each flow path"]],"Model Parameterization","模型参数化"],\r
["liquid_valve_parameterization","Orifice parameterization","Orifice parameterization","LinearArea","",[["LinearNominalMassFlow","Linear - Nominal mass flow rate vs. spool travel","Linear - Nominal mass flow rate vs. spool travel"],["LinearArea","Linear - Area vs. spool travel","Linear - Area vs. spool travel"],["Tabulated1DArea","Tabulated data - Area vs. spool travel","Tabulated data - Area vs. spool travel"]],"Model Parameterization","模型参数化"],\r
["del_S_max","Spool travel between closed and open orifice","Spool travel between closed and open orifice","0.005","m",[],"Model Parameterization","模型参数化"],\r
["mdot_nominal_max","Nominal mass flow rate at maximum orifice opening","Nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"Model Parameterization","模型参数化"],\r
["delta_p_nominal_max","Nominal pressure drop at maximum orifice opening","Nominal pressure drop at maximum orifice opening","0.001","MPa",[],"Model Parameterization","模型参数化"],\r
["energy_spec","Nominal inlet condition specification","Nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Model Parameterization","模型参数化"],\r
["p_inlet","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Model Parameterization","模型参数化"],\r
["T_inlet","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Model Parameterization","模型参数化"],\r
["x_inlet","Nominal inlet vapor quality","Nominal inlet vapor quality","0","",[],"Model Parameterization","模型参数化"],\r
["alpha_inlet","Nominal inlet vapor void fraction","Nominal inlet vapor void fraction","0","",[],"Model Parameterization","模型参数化"],\r
["h_inlet","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","400","kJ/kg",[],"Model Parameterization","模型参数化"],\r
["u_inlet","Nominal inlet specific internal energy","Nominal inlet specific internal energy","400","kJ/kg",[],"Model Parameterization","模型参数化"],\r
["valve_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Model Parameterization","模型参数化"],\r
["del_S_TLU","Spool travel vector","Spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"Model Parameterization","模型参数化"],\r
["valve_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"Model Parameterization","模型参数化"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Model Parameterization","模型参数化"],\r
["pressure_recovery","Pressure recovery","Pressure recovery","false","",[["true","true","true"],["false","false","false"]],"Model Parameterization","模型参数化"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Model Parameterization","模型参数化"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Model Parameterization","模型参数化"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Model Parameterization","模型参数化"],\r
["tau_x","Inlet phase change time constant","Inlet phase change time constant","0.1","s",[],"Model Parameterization","模型参数化"],\r
["area","Cross-sectional area at ports P, T, A, and B","Cross-sectional area at ports P, T, A, and B","0.01","m^2",[],"Model Parameterization","模型参数化"],\r
["S_max_PA","Spool position at maximum P-A orifice area","Spool position at maximum P-A orifice area","7.5e-3","m",[],"P-A Orifice","P-A 节流口"],\r
["del_S_max_PA","P-A spool travel between closed and open orifice","P-A spool travel between closed and open orifice","0.005","m",[],"P-A Orifice","P-A 节流口"],\r
["mdot_nominal_max_PA","P-A nominal mass flow rate at maximum orifice opening","P-A nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"P-A Orifice","P-A 节流口"],\r
["delta_p_nominal_max_PA","P-A nominal pressure drop at maximum orifice opening","P-A nominal pressure drop at maximum orifice opening","0.001","MPa",[],"P-A Orifice","P-A 节流口"],\r
["energy_spec_PA","P-A nominal inlet condition specification","P-A nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"P-A Orifice","P-A 节流口"],\r
["p_inlet_PA","P-A nominal inlet pressure","P-A nominal inlet pressure","0.101325","MPa",[],"P-A Orifice","P-A 节流口"],\r
["T_inlet_PA","P-A nominal inlet temperature","P-A nominal inlet temperature","293.15","K",[],"P-A Orifice","P-A 节流口"],\r
["x_inlet_PA","P-A nominal inlet vapor quality","P-A nominal inlet vapor quality","0","",[],"P-A Orifice","P-A 节流口"],\r
["alpha_inlet_PA","P-A nominal inlet vapor void fraction","P-A nominal inlet vapor void fraction","0","",[],"P-A Orifice","P-A 节流口"],\r
["h_inlet_PA","P-A nominal inlet specific enthalpy","P-A nominal inlet specific enthalpy","400","kJ/kg",[],"P-A Orifice","P-A 节流口"],\r
["u_inlet_PA","P-A nominal inlet specific internal energy","P-A nominal inlet specific internal energy","400","kJ/kg",[],"P-A Orifice","P-A 节流口"],\r
["valve_area_max_PA","P-A maximum orifice area","P-A maximum orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["del_S_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["valve_area_TLU_PA","P-A orifice area vector","P-A orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"P-A Orifice","P-A 节流口"],\r
["mdot_nominal_const_PA","P-A constant orifice nominal mass flow rate","P-A constant orifice nominal mass flow rate","0.1","kg/s",[],"P-A Orifice","P-A 节流口"],\r
["delta_p_nominal_const_PA","P-A constant orifice nominal pressure drop","P-A constant orifice nominal pressure drop","0.001","MPa",[],"P-A Orifice","P-A 节流口"],\r
["valve_area_const_PA","P-A constant orifice area","P-A constant orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["S_max_PB","Spool position at maximum P-B orifice area","Spool position at maximum P-B orifice area","-7.5e-3","m",[],"P-B Orifice","P-B 节流口"],\r
["del_S_max_PB","P-B spool travel between closed and open orifice","P-B spool travel between closed and open orifice","0.005","m",[],"P-B Orifice","P-B 节流口"],\r
["mdot_nominal_max_PB","P-B nominal mass flow rate at maximum orifice opening","P-B nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"P-B Orifice","P-B 节流口"],\r
["delta_p_nominal_max_PB","P-B nominal pressure drop at maximum orifice opening","P-B nominal pressure drop at maximum orifice opening","0.001","MPa",[],"P-B Orifice","P-B 节流口"],\r
["energy_spec_PB","P-B nominal inlet condition specification","P-B nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"P-B Orifice","P-B 节流口"],\r
["p_inlet_PB","P-B nominal inlet pressure","P-B nominal inlet pressure","0.101325","MPa",[],"P-B Orifice","P-B 节流口"],\r
["T_inlet_PB","P-B nominal inlet temperature","P-B nominal inlet temperature","293.15","K",[],"P-B Orifice","P-B 节流口"],\r
["x_inlet_PB","P-B nominal inlet vapor quality","P-B nominal inlet vapor quality","0","",[],"P-B Orifice","P-B 节流口"],\r
["alpha_inlet_PB","P-B nominal inlet vapor void fraction","P-B nominal inlet vapor void fraction","0","",[],"P-B Orifice","P-B 节流口"],\r
["h_inlet_PB","P-B nominal inlet specific enthalpy","P-B nominal inlet specific enthalpy","400","kJ/kg",[],"P-B Orifice","P-B 节流口"],\r
["u_inlet_PB","P-B nominal inlet specific internal energy","P-B nominal inlet specific internal energy","400","kJ/kg",[],"P-B Orifice","P-B 节流口"],\r
["valve_area_max_PB","P-B maximum orifice area","P-B maximum orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["del_S_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["valve_area_TLU_PB","P-B orifice area vector","P-B orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"P-B Orifice","P-B 节流口"],\r
["mdot_nominal_const_PB","P-B constant orifice nominal mass flow rate","P-B constant orifice nominal mass flow rate","0.1","kg/s",[],"P-B Orifice","P-B 节流口"],\r
["delta_p_nominal_const_PB","P-B constant orifice nominal pressure drop","P-B constant orifice nominal pressure drop","0.001","MPa",[],"P-B Orifice","P-B 节流口"],\r
["valve_area_const_PB","P-B constant orifice area","P-B constant orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["S_max_AB","Spool position at maximum A-B orifice area","Spool position at maximum A-B orifice area","7.5e-3","m",[],"A-B Orifice","A-B 节流口"],\r
["del_S_max_AB","A-B spool travel between closed and open orifice","A-B spool travel between closed and open orifice","0.005","m",[],"A-B Orifice","A-B 节流口"],\r
["mdot_nominal_max_AB","A-B nominal mass flow rate at maximum orifice opening","A-B nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"A-B Orifice","A-B 节流口"],\r
["delta_p_nominal_max_AB","A-B nominal pressure drop at maximum orifice opening","A-B nominal pressure drop at maximum orifice opening","0.001","MPa",[],"A-B Orifice","A-B 节流口"],\r
["energy_spec_AB","A-B nominal inlet condition specification","A-B nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"A-B Orifice","A-B 节流口"],\r
["p_inlet_AB","A-B nominal inlet pressure","A-B nominal inlet pressure","0.101325","MPa",[],"A-B Orifice","A-B 节流口"],\r
["T_inlet_AB","A-B Nominal inlet temperature","A-B Nominal inlet temperature","293.15","K",[],"A-B Orifice","A-B 节流口"],\r
["x_inlet_AB","A-B nominal inlet vapor quality","A-B nominal inlet vapor quality","0","",[],"A-B Orifice","A-B 节流口"],\r
["alpha_inlet_AB","A-B nominal inlet vapor void fraction","A-B nominal inlet vapor void fraction","0","",[],"A-B Orifice","A-B 节流口"],\r
["h_inlet_AB","A-B nominal inlet specific enthalpy","A-B nominal inlet specific enthalpy","400","kJ/kg",[],"A-B Orifice","A-B 节流口"],\r
["u_inlet_AB","A-B nominal inlet specific internal energy","A-B nominal inlet specific internal energy","400","kJ/kg",[],"A-B Orifice","A-B 节流口"],\r
["valve_area_max_AB","A-B maximum orifice area","A-B maximum orifice area","1e-4","m^2",[],"A-B Orifice","A-B 节流口"],\r
["del_S_TLU_AB","A-B orifice spool travel vector","A-B orifice spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"A-B Orifice","A-B 节流口"],\r
["valve_area_TLU_AB","A-B orifice area vector","A-B orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"A-B Orifice","A-B 节流口"],\r
["mdot_nominal_const_AB","A-B constant orifice nominal mass flow rate","A-B constant orifice nominal mass flow rate","0.1","kg/s",[],"A-B Orifice","A-B 节流口"],\r
["delta_p_nominal_const_AB","A-B constant orifice nominal pressure drop","A-B constant orifice nominal pressure drop","0.001","MPa",[],"A-B Orifice","A-B 节流口"],\r
["valve_area_const_AB","A-B constant orifice area","A-B constant orifice area","1e-4","m^2",[],"A-B Orifice","A-B 节流口"],\r
["S_max_AT","Spool position at maximum A-T orifice area","Spool position at maximum A-T orifice area","-7.5e-3","m",[],"A-T Orifice","A-T 节流口"],\r
["del_S_max_AT","A-T spool travel between closed and open orifice","A-T spool travel between closed and open orifice","0.005","m",[],"A-T Orifice","A-T 节流口"],\r
["mdot_nominal_max_AT","A-T nominal mass flow rate at maximum orifice opening","A-T nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"A-T Orifice","A-T 节流口"],\r
["delta_p_nominal_max_AT","A-T nominal pressure drop at maximum orifice opening","A-T nominal pressure drop at maximum orifice opening","0.001","MPa",[],"A-T Orifice","A-T 节流口"],\r
["energy_spec_AT","A-T nominal inlet condition specification","A-T nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"A-T Orifice","A-T 节流口"],\r
["p_inlet_AT","A-T nominal inlet pressure","A-T nominal inlet pressure","0.101325","MPa",[],"A-T Orifice","A-T 节流口"],\r
["T_inlet_AT","A-T nominal inlet temperature","A-T nominal inlet temperature","293.15","K",[],"A-T Orifice","A-T 节流口"],\r
["x_inlet_AT","A-T nominal inlet vapor quality","A-T nominal inlet vapor quality","0","",[],"A-T Orifice","A-T 节流口"],\r
["alpha_inlet_AT","A-T nominal inlet vapor void fraction","A-T nominal inlet vapor void fraction","0","",[],"A-T Orifice","A-T 节流口"],\r
["h_inlet_AT","A-T nominal inlet specific enthalpy","A-T nominal inlet specific enthalpy","400","kJ/kg",[],"A-T Orifice","A-T 节流口"],\r
["u_inlet_AT","A-T nominal inlet specific internal energy","A-T nominal inlet specific internal energy","400","kJ/kg",[],"A-T Orifice","A-T 节流口"],\r
["valve_area_max_AT","A-T maximum orifice area","A-T maximum orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["del_S_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["valve_area_TLU_AT","A-T orifice area vector","A-T orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"A-T Orifice","A-T 节流口"],\r
["mdot_nominal_const_AT","A-T constant orifice nominal mass flow rate","A-T constant orifice nominal mass flow rate","0.1","kg/s",[],"A-T Orifice","A-T 节流口"],\r
["delta_p_nominal_const_AT","A-T constant orifice nominal pressure drop","A-T constant orifice nominal pressure drop","0.001","MPa",[],"A-T Orifice","A-T 节流口"],\r
["valve_area_const_AT","A-T constant orifice area","A-T constant orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["S_max_BT","Spool position at maximum B-T orifice area","Spool position at maximum B-T orifice area","7.5e-3","m",[],"B-T Orifice","B-T 节流口"],\r
["del_S_max_BT","B-T spool travel between closed and open orifice","B-T spool travel between closed and open orifice","0.005","m",[],"B-T Orifice","B-T 节流口"],\r
["mdot_nominal_max_BT","B-T nominal mass flow rate at maximum orifice opening","B-T nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"B-T Orifice","B-T 节流口"],\r
["delta_p_nominal_max_BT","B-T nominal pressure drop at maximum orifice opening","B-T nominal pressure drop at maximum orifice opening","0.001","MPa",[],"B-T Orifice","B-T 节流口"],\r
["energy_spec_BT","B-T nominal inlet condition specification","B-T nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"B-T Orifice","B-T 节流口"],\r
["p_inlet_BT","B-T nominal inlet pressure","B-T nominal inlet pressure","0.101325","MPa",[],"B-T Orifice","B-T 节流口"],\r
["T_inlet_BT","B-T nominal inlet temperature","B-T nominal inlet temperature","293.15","K",[],"B-T Orifice","B-T 节流口"],\r
["x_inlet_BT","B-T nominal inlet vapor quality","B-T nominal inlet vapor quality","0","",[],"B-T Orifice","B-T 节流口"],\r
["alpha_inlet_BT","B-T nominal inlet vapor void fraction","B-T nominal inlet vapor void fraction","0","",[],"B-T Orifice","B-T 节流口"],\r
["h_inlet_BT","B-T nominal inlet specific enthalpy","B-T nominal inlet specific enthalpy","400","kJ/kg",[],"B-T Orifice","B-T 节流口"],\r
["u_inlet_BT","B-T nominal inlet specific internal energy","B-T nominal inlet specific internal energy","400","kJ/kg",[],"B-T Orifice","B-T 节流口"],\r
["valve_area_max_BT","B-T maximum orifice area","B-T maximum orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["del_S_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["valve_area_TLU_BT","B-T orifice area vector","B-T orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"B-T Orifice","B-T 节流口"],\r
["mdot_nominal_const_BT","B-T constant orifice nominal mass flow rate","B-T constant orifice nominal mass flow rate","0.1","kg/s",[],"B-T Orifice","B-T 节流口"],\r
["delta_p_nominal_const_BT","B-T constant orifice nominal pressure drop","B-T constant orifice nominal pressure drop","0.001","MPa",[],"B-T Orifice","B-T 节流口"],\r
["valve_area_const_BT","B-T constant orifice area","B-T constant orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["S_max_PT","Spool position at maximum P-T orifice area","Spool position at maximum P-T orifice area","0","m",[],"P-T Orifice","P-T 节流口"],\r
["del_S_max_PT","P-T spool travel between closed and open orifice","P-T spool travel between closed and open orifice","0.005","m",[],"P-T Orifice","P-T 节流口"],\r
["mdot_nominal_max_PT","P-T nominal mass flow rate at maximum orifice opening","P-T nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"P-T Orifice","P-T 节流口"],\r
["delta_p_nominal_max_PT","P-T nominal pressure drop at maximum orifice opening","P-T nominal pressure drop at maximum orifice opening","0.001","MPa",[],"P-T Orifice","P-T 节流口"],\r
["energy_spec_PT","P-T nominal inlet condition specification","P-T nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"P-T Orifice","P-T 节流口"],\r
["p_inlet_PT","P-T nominal inlet pressure","P-T nominal inlet pressure","0.101325","MPa",[],"P-T Orifice","P-T 节流口"],\r
["T_inlet_PT","P-T nominal inlet temperature","P-T nominal inlet temperature","293.15","K",[],"P-T Orifice","P-T 节流口"],\r
["x_inlet_PT","P-T nominal inlet vapor quality","P-T nominal inlet vapor quality","0","",[],"P-T Orifice","P-T 节流口"],\r
["alpha_inlet_PT","P-T nominal inlet vapor void fraction","P-T nominal inlet vapor void fraction","0","",[],"P-T Orifice","P-T 节流口"],\r
["h_inlet_PT","P-T nominal inlet specific enthalpy","P-T nominal inlet specific enthalpy","400","kJ/kg",[],"P-T Orifice","P-T 节流口"],\r
["u_inlet_PT","P-T nominal inlet specific internal energy","P-T nominal inlet specific internal energy","400","kJ/kg",[],"P-T Orifice","P-T 节流口"],\r
["valve_area_max_PT","P-T maximum orifice area","P-T maximum orifice area","1e-4","m^2",[],"P-T Orifice","P-T 节流口"],\r
["del_S_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .00125, .0025, .00375, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["valve_area_TLU_PT","P-T orifice area vector","P-T orifice area vector","[1e-10, 1e-05, 4e-05, 6e-05, .0001]","m^2",[],"P-T Orifice","P-T 节流口"],\r
["vapor_valve_parameterization","Orifice parameterization","Orifice parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["Area","Orifice area","Orifice area"]],"Model Parameterization","模型参数化"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Model Parameterization","模型参数化"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Model Parameterization","模型参数化"],\r
["del_S_Cv_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Model Parameterization","模型参数化"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Model Parameterization","模型参数化"],\r
["del_S_Kv_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Model Parameterization","模型参数化"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Model Parameterization","模型参数化"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Model Parameterization","模型参数化"],\r
["del_S_orifice_area_TLU","Spool travel vector","Spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"Model Parameterization","模型参数化"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Model Parameterization","模型参数化"],\r
["Cv_const_PA","P-A constant orifice Cv flow coefficient","P-A constant orifice Cv flow coefficient","4","",[],"P-A Orifice","P-A 节流口"],\r
["Cv_max_PA","P-A orifice maximum Cv flow coefficient","P-A orifice maximum Cv flow coefficient","4","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_Cv_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["Cv_TLU_PA","P-A orifice Cv flow coefficient vector","P-A orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-A Orifice","P-A 节流口"],\r
["xT_Cv_PA","P-A orifice xT pressure differential ratio factor at choked flow","P-A orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-A Orifice","P-A 节流口"],\r
["Kv_const_PA","P-A constant orifice Kv flow coefficient","P-A constant orifice Kv flow coefficient","3.6","",[],"P-A Orifice","P-A 节流口"],\r
["Kv_max_PA","P-A orifice maximum Kv flow coefficient","P-A orifice maximum Kv flow coefficient","3.6","",[],"P-A Orifice","P-A 节流口"],\r
["del_S_Kv_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["Kv_TLU_PA","P-A orifice Kv flow coefficient vector","P-A orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-A Orifice","P-A 节流口"],\r
["xT_Kv_PA","P-A orifice xT pressure differential ratio factor at choked flow","P-A orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_const_PA","P-A constant orifice area","P-A constant orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_max_PA","P-A maximum orifice area","P-A maximum orifice area","1e-4","m^2",[],"P-A Orifice","P-A 节流口"],\r
["del_S_orifice_area_TLU_PA","P-A orifice spool travel vector","P-A orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-A Orifice","P-A 节流口"],\r
["orifice_area_TLU_PA","P-A orifice area vector","P-A orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-A Orifice","P-A 节流口"],\r
["Cv_const_PB","P-B constant orifice Cv flow coefficient","P-B constant orifice Cv flow coefficient","4","",[],"P-B Orifice","P-B 节流口"],\r
["Cv_max_PB","P-B orifice maximum Cv flow coefficient","P-B orifice maximum Cv flow coefficient","4","",[],"P-B Orifice","P-B 节流口"],\r
["del_S_Cv_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["Cv_TLU_PB","P-B orifice Cv flow coefficient vector","P-B orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-B Orifice","P-B 节流口"],\r
["xT_Cv_PB","P-B orifice xT pressure differential ratio factor at choked flow","P-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-B Orifice","P-B 节流口"],\r
["Kv_const_PB","P-B constant orifice Kv flow coefficient","P-B constant orifice Kv flow coefficient","3.6","",[],"P-B Orifice","P-B 节流口"],\r
["Kv_max_PB","P-B orifice maximum Kv flow coefficient","P-B orifice maximum Kv flow coefficient","3.6","",[],"P-B Orifice","P-B 节流口"],\r
["del_S_Kv_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["Kv_TLU_PB","P-B orifice Kv flow coefficient vector","P-B orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-B Orifice","P-B 节流口"],\r
["xT_Kv_PB","P-B orifice xT pressure differential ratio factor at choked flow","P-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_const_PB","P-B constant orifice area","P-B constant orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_max_PB","P-B maximum orifice area","P-B maximum orifice area","1e-4","m^2",[],"P-B Orifice","P-B 节流口"],\r
["del_S_orifice_area_TLU_PB","P-B orifice spool travel vector","P-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-B Orifice","P-B 节流口"],\r
["orifice_area_TLU_PB","P-B orifice area vector","P-B orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-B Orifice","P-B 节流口"],\r
["Cv_const_AB","A-B constant orifice Cv flow coefficient","A-B constant orifice Cv flow coefficient","4","",[],"A-B Orifice","A-B 节流口"],\r
["Cv_max_AB","A-B orifice maximum Cv flow coefficient","A-B orifice maximum Cv flow coefficient","4","",[],"A-B Orifice","A-B 节流口"],\r
["del_S_Cv_TLU_AB","A-B orifice spool travel vector","A-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-B Orifice","A-B 节流口"],\r
["Cv_TLU_AB","A-B orifice Cv flow coefficient vector","A-B orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"A-B Orifice","A-B 节流口"],\r
["xT_Cv_AB","A-B orifice xT pressure differential ratio factor at choked flow","A-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-B Orifice","A-B 节流口"],\r
["Kv_const_AB","A-B constant orifice Kv flow coefficient","A-B constant orifice Kv flow coefficient","3.6","",[],"A-B Orifice","A-B 节流口"],\r
["Kv_max_AB","A-B orifice maximum Kv flow coefficient","A-B orifice maximum Kv flow coefficient","3.6","",[],"A-B Orifice","A-B 节流口"],\r
["del_S_Kv_TLU_AB","A-B orifice spool travel vector","A-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-B Orifice","A-B 节流口"],\r
["Kv_TLU_AB","A-B orifice Kv flow coefficient vector","A-B orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"A-B Orifice","A-B 节流口"],\r
["xT_Kv_AB","A-B orifice xT pressure differential ratio factor at choked flow","A-B orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-B Orifice","A-B 节流口"],\r
["orifice_area_const_AB","A-B constant orifice area","A-B constant orifice area","1e-4","m^2",[],"A-B Orifice","A-B 节流口"],\r
["orifice_area_max_AB","A-B maximum orifice area","A-B maximum orifice area","1e-4","m^2",[],"A-B Orifice","A-B 节流口"],\r
["del_S_orifice_area_TLU_AB","A-B orifice spool travel vector","A-B orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-B Orifice","A-B 节流口"],\r
["orifice_area_TLU_AB","A-B orifice area vector","A-B orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"A-B Orifice","A-B 节流口"],\r
["Cv_const_AT","A-T constant orifice Cv flow coefficient","A-T constant orifice Cv flow coefficient","4","",[],"A-T Orifice","A-T 节流口"],\r
["Cv_max_AT","A-T orifice maximum Cv flow coefficient","A-T orifice maximum Cv flow coefficient","4","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_Cv_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["Cv_TLU_AT","A-T orifice Cv flow coefficient vector","A-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"A-T Orifice","A-T 节流口"],\r
["xT_Cv_AT","A-T orifice xT pressure differential ratio factor at choked flow","A-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-T Orifice","A-T 节流口"],\r
["Kv_const_AT","A-T constant orifice Kv flow coefficient","A-T constant orifice Kv flow coefficient","3.6","",[],"A-T Orifice","A-T 节流口"],\r
["Kv_max_AT","A-T orifice maximum Kv flow coefficient","A-T orifice maximum Kv flow coefficient","3.6","",[],"A-T Orifice","A-T 节流口"],\r
["del_S_Kv_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["Kv_TLU_AT","A-T orifice Kv flow coefficient vector","A-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"A-T Orifice","A-T 节流口"],\r
["xT_Kv_AT","A-T orifice xT pressure differential ratio factor at choked flow","A-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_const_AT","A-T constant orifice area","A-T constant orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_max_AT","A-T maximum orifice area","A-T maximum orifice area","1e-4","m^2",[],"A-T Orifice","A-T 节流口"],\r
["del_S_orifice_area_TLU_AT","A-T orifice spool travel vector","A-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"A-T Orifice","A-T 节流口"],\r
["orifice_area_TLU_AT","A-T orifice area vector","A-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"A-T Orifice","A-T 节流口"],\r
["Cv_const_BT","B-T constant orifice Cv flow coefficient","B-T constant orifice Cv flow coefficient","4","",[],"B-T Orifice","B-T 节流口"],\r
["Cv_max_BT","B-T orifice maximum Cv flow coefficient","B-T orifice maximum Cv flow coefficient","4","",[],"B-T Orifice","B-T 节流口"],\r
["del_S_Cv_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["Cv_TLU_BT","B-T orifice Cv flow coefficient vector","B-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"B-T Orifice","B-T 节流口"],\r
["xT_Cv_BT","B-T orifice xT pressure differential ratio factor at choked flow","B-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"B-T Orifice","B-T 节流口"],\r
["Kv_const_BT","B-T constant orifice Kv flow coefficient","B-T constant orifice Kv flow coefficient","3.6","",[],"B-T Orifice","B-T 节流口"],\r
["Kv_max_BT","B-T orifice maximum Kv flow coefficient","B-T orifice maximum Kv flow coefficient","3.6","",[],"B-T Orifice","B-T 节流口"],\r
["del_S_Kv_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["Kv_TLU_BT","B-T orifice Kv flow coefficient vector","B-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"B-T Orifice","B-T 节流口"],\r
["xT_Kv_BT","B-T orifice xT pressure differential ratio factor at choked flow","B-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_const_BT","B-T constant orifice area","B-T constant orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_max_BT","B-T maximum orifice area","B-T maximum orifice area","1e-4","m^2",[],"B-T Orifice","B-T 节流口"],\r
["del_S_orifice_area_TLU_BT","B-T orifice spool travel vector","B-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"B-T Orifice","B-T 节流口"],\r
["orifice_area_TLU_BT","B-T orifice area vector","B-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"B-T Orifice","B-T 节流口"],\r
["Cv_max_PT","P-T orifice maximum Cv flow coefficient","P-T orifice maximum Cv flow coefficient","4","",[],"P-T Orifice","P-T 节流口"],\r
["del_S_Cv_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["Cv_TLU_PT","P-T orifice Cv flow coefficient vector","P-T orifice Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"P-T Orifice","P-T 节流口"],\r
["xT_Cv_PT","P-T orifice xT pressure differential ratio factor at choked flow","P-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-T Orifice","P-T 节流口"],\r
["Kv_max_PT","P-T orifice maximum Kv flow coefficient","P-T orifice maximum Kv flow coefficient","3.6","",[],"P-T Orifice","P-T 节流口"],\r
["del_S_Kv_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["Kv_TLU_PT","P-T orifice Kv flow coefficient vector","P-T orifice Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"P-T Orifice","P-T 节流口"],\r
["xT_Kv_PT","P-T orifice xT pressure differential ratio factor at choked flow","P-T orifice xT pressure differential ratio factor at choked flow","0.7","",[],"P-T Orifice","P-T 节流口"],\r
["orifice_area_max_PT","P-T maximum orifice area","P-T maximum orifice area","1e-4","m^2",[],"P-T Orifice","P-T 节流口"],\r
["del_S_orifice_area_TLU_PT","P-T orifice spool travel vector","P-T orifice spool travel vector","[0, .001, .002, .003, .004, .005]","m",[],"P-T Orifice","P-T 节流口"],\r
["orifice_area_TLU_PT","P-T orifice area vector","P-T orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"P-T Orifice","P-T 节流口"]\r
],"states":[],"zh":"三位四通方向阀 (2P)"},\r
{"name":"Check Valve (2P)","id":"fluids.two_phase_fluid.valves_orifices.directional_control_valves.check_valve_liquid","path":"Simscape / Fluids / Two-Phase Fluid / Valves & Orifices / Directional Control Valves","ports":[["A","two_phase_fluid"],["B","two_phase_fluid"]],"params":[\r
["liquid_valve_parameterization","Valve parameterization","Valve parameterization","LinearArea","",[["LinearNominalMassFlow","Linear - Nominal mass flow rate vs. pressure","Linear - Nominal mass flow rate vs. pressure"],["LinearArea","Linear - Area vs. pressure","Linear - Area vs. pressure"],["Tabulated1DArea","Tabulated data - Area vs. pressure","Tabulated data - Area vs. pressure"]],"Parameters","参数"],\r
["opening_pressure_spec","Opening pressure specification","Opening pressure specification","PressureDifferential","",[["PressureDifferential","Pressure differential","Pressure differential"],["PressureA","Gauge pressure at port A","Gauge pressure at port A"]],"Parameters","参数"],\r
["p_crack_differential","Cracking pressure differential","Cracking pressure differential","0.01","MPa",[],"Parameters","参数"],\r
["p_crack_gauge","Cracking pressure (gauge)","Cracking pressure (gauge)","0.1","MPa",[],"Parameters","参数"],\r
["p_max_differential","Maximum opening pressure differential","Maximum opening pressure differential","0.1","MPa",[],"Parameters","参数"],\r
["p_max_gauge","Maximum opening pressure (gauge)","Maximum opening pressure (gauge)","0.2","MPa",[],"Parameters","参数"],\r
["mdot_nominal_max","Nominal mass flow rate at maximum valve opening","Nominal mass flow rate at maximum valve opening","0.1","kg/s",[],"Parameters","参数"],\r
["delta_p_nominal_max","Nominal pressure drop at maximum valve opening","Nominal pressure drop at maximum valve opening","0.001","MPa",[],"Parameters","参数"],\r
["valve_area_max","Maximum valve area","Maximum valve area","1e-4","m^2",[],"Parameters","参数"],\r
["p_diff_TLU","Opening pressure differential vector","Opening pressure differential vector","[0.2 : 0.2 : 1.2]","MPa",[],"Parameters","参数"],\r
["p_gauge_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","[0.2 : 0.2 : 1.2]","MPa",[],"Parameters","参数"],\r
["valve_area_TLU","Valve area vector","Valve area vector","[1e-10, 2e-06, 4e-06, 6e-06, 8e-06, 1e-05]","m^2",[],"Parameters","参数"],\r
["energy_spec","Nominal inlet condition specification","Nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Parameters","参数"],\r
["p_inlet","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Parameters","参数"],\r
["T_inlet","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Parameters","参数"],\r
["x_inlet","Nominal inlet vapor quality","Nominal inlet vapor quality","0","",[],"Parameters","参数"],\r
["alpha_inlet","Nominal inlet vapor void fraction","Nominal inlet vapor void fraction","0","",[],"Parameters","参数"],\r
["h_inlet","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","400","kJ/kg",[],"Parameters","参数"],\r
["u_inlet","Nominal inlet specific internal energy","Nominal inlet specific internal energy","400","kJ/kg",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["pressure_recovery","Pressure recovery","Pressure recovery","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["tau_x","Inlet phase change time constant","Inlet phase change time constant","0.1","s",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"],\r
["vapor_valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["p_diff_Cv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_Cv_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["p_diff_Kv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_Kv_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["p_diff_orifice_area_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_orifice_area_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"单向阀 (2P)"},\r
{"name":"Thermostatic Expansion Valve (2P)","id":"fluids.two_phase_fluid.valves_orifices.flow_control_valves.thermostatic_expansion_valve","path":"Simscape / Fluids / Two-Phase Fluid / Valves & Orifices / Flow Control Valves","ports":[["A","two_phase_fluid"],["S","two_phase_fluid"],["B","two_phase_fluid"]],"params":[\r
["valve_parameterization","Valve parameterization","Valve parameterization","Nominal","",[["Nominal","Nominal capacity, superheat, and operating conditions","Nominal capacity, superheat, and operating conditions"],["Tabulated","Tabulated data - quadrant diagram","Tabulated data - quadrant diagram"]],"Parameters","参数"],\r
["capacity_spec","Capacity specification","Capacity specification","HeatTransfer","",[["HeatTransfer","Evaporator heat transfer","Evaporator heat transfer"],["MassFlowRate","Mass flow rate","Mass flow rate"]],"Parameters","参数"],\r
["Q_nominal","Nominal evaporator heat transfer","Nominal evaporator heat transfer","15","kW",[],"Parameters","参数"],\r
["Q_max","Maximum evaporator heat transfer","Maximum evaporator heat transfer","20","kW",[],"Parameters","参数"],\r
["mdot_nominal","Nominal mass flow rate","Nominal mass flow rate","0.005","kg/s",[],"Parameters","参数"],\r
["mdot_max","Maximum mass flow rate","Maximum mass flow rate","0.008","kg/s",[],"Parameters","参数"],\r
["pressure_spec","Nominal pressure specification","Nominal pressure specification","Pressure","",[["Pressure","Specified pressure","Specified pressure"],["SaturationTemperature","Pressure at specified saturation temperature","Pressure at specified saturation temperature"]],"Parameters","参数"],\r
["p_cond_nominal","Nominal condenser outlet pressure","Nominal condenser outlet pressure","1.5","MPa",[],"Parameters","参数"],\r
["p_evap_nominal","Nominal evaporator outlet pressure","Nominal evaporator outlet pressure","0.3","MPa",[],"Parameters","参数"],\r
["T_cond_nominal","Nominal condensing (saturation) temperature","Nominal condensing (saturation) temperature","333.15","K",[],"Parameters","参数"],\r
["T_evap_nominal","Nominal evaporating (saturation) temperature","Nominal evaporating (saturation) temperature","273.15","K",[],"Parameters","参数"],\r
["delta_T_sub","Nominal condenser subcooling","Nominal condenser subcooling","5","deltaK",[],"Parameters","参数"],\r
["delta_T_nominal","Nominal (static + opening) evaporator superheat","Nominal (static + opening) evaporator superheat","10","deltaK",[],"Parameters","参数"],\r
["delta_T_static","Static (minimum) evaporator superheat","Static (minimum) evaporator superheat","5","deltaK",[],"Parameters","参数"],\r
["mop","MOP limit","MOP limit","Off","",[["Off","Off","Off"],["Pressure","On - Specify maximum operating pressure","On - Specify maximum operating pressure"],["Temperature","On - Specify maximum operating temperature","On - Specify maximum operating temperature"]],"Parameters","参数"],\r
["p_mop","Maximum evaporator outlet pressure","Maximum evaporator outlet pressure","0.5","MPa",[],"Parameters","参数"],\r
["T_mop","Maximum evaporating (saturation) temperature","Maximum evaporating (saturation) temperature","288.15","K",[],"Parameters","参数"],\r
["T_evap_out_TLU1","Quadrant 1 - Evaporator outlet temperature vector","Quadrant 1 - Evaporator outlet temperature vector","0 : 10 : 40","degC",[],"Parameters","参数"],\r
["p_bulb_TLU1","Quadrant 1 - Bulb pressure vector","Quadrant 1 - Bulb pressure vector","0.3 : 0.1 : 0.7","MPa",[],"Parameters","参数"],\r
["lift_TLU2","Quadrant 2 - Valve lift vector","Quadrant 2 - Valve lift vector","0 : 0.15 : 0.6","mm",[],"Parameters","参数"],\r
["p_evap_TLU2","Quadrant 2 - Evaporator outlet pressure vector","Quadrant 2 - Evaporator outlet pressure vector","0.3 : -0.05 : 0.1","MPa",[],"Parameters","参数"],\r
["lift_TLU3","Quadrant 3 - Valve lift vector","Quadrant 3 - Valve lift vector","0 : 0.15 : 0.6","mm",[],"Parameters","参数"],\r
["mdot_TLU3","Quadrant 3 - Mass flow rate vector","Quadrant 3 - Mass flow rate vector","[1e-7, 0.015 : 0.015 : 0.06]","kg/s",[],"Parameters","参数"],\r
["p_cond_ref","Reference condenser outlet pressure","Reference condenser outlet pressure","2","MPa",[],"Parameters","参数"],\r
["p_evap_ref","Reference evaporator outlet pressure","Reference evaporator outlet pressure","0.3","MPa",[],"Parameters","参数"],\r
["T_evap_out_ref","Reference evaporator outlet temperature","Reference evaporator outlet temperature","0","degC",[],"Parameters","参数"],\r
["delta_T_sub_ref","Reference condenser subcooling","Reference condenser subcooling","5","deltaK",[],"Parameters","参数"],\r
["pressure_equalization","Pressure equalization","Pressure equalization","Internal","",[["Internal","Internal pressure equalization","Internal pressure equalization"],["External","External pressure equalization","External pressure equalization"]],"Parameters","参数"],\r
["bulb_dynamics","Bulb temperature dynamics","Bulb temperature dynamics","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["tau_bulb","Bulb thermal time constant","Bulb thermal time constant","20","s",[],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["tau_x","Inlet phase change time constant","Inlet phase change time constant","0.1","s",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"热力膨胀阀 (2P)"},\r
{"name":"Orifice (2P)","id":"fluids.two_phase_fluid.valves_orifices.orifice_liquid","path":"Simscape / Fluids / Two-Phase Fluid / Valves & Orifices","ports":[["A","two_phase_fluid"],["S","input"],["B","two_phase_fluid"]],"params":[\r
["orifice_type","Orifice type","Orifice type","variable","",[["constant","Constant","常量"],["variable","Variable","可变"]],"Parameters","参数"],\r
["constant_liquid_orifice_parameterization","Orifice parameterization","Orifice parameterization","Area","",[["NominalMassFlow","Nominal mass flow rate","Nominal mass flow rate"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["variable_liquid_orifice_parameterization","Orifice parameterization","Orifice parameterization","LinearArea","",[["LinearNominalMassFlow","Linear - Nominal mass flow rate vs. control member position","Linear - Nominal mass flow rate vs. control member position"],["LinearArea","Linear - Area vs. control member position","Linear - Area vs. control member position"],["Tabulated1DArea","Tabulated data - Area vs. control member position","Tabulated data - Area vs. control member position"]],"Parameters","参数"],\r
["mdot_nominal_constant","Nominal mass flow rate","Nominal mass flow rate","0.1","kg/s",[],"Parameters","参数"],\r
["delta_p_nominal_constant","Nominal pressure drop","Nominal pressure drop","0.001","MPa",[],"Parameters","参数"],\r
["orifice_area_constant","Orifice area","Orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["S_min","Control member position at closed orifice","Control member position at closed orifice","0","m",[],"Parameters","参数"],\r
["del_S","Control member travel between closed and open orifice","Control member travel between closed and open orifice","5e-3","m",[],"Parameters","参数"],\r
["open_orientation","Opening orientation","Opening orientation","Positive","",[["Positive","Positive control member displacement opens orifice","Positive control member displacement opens orifice"],["Negative","Negative control member displacement opens orifice","Negative control member displacement opens orifice"]],"Parameters","参数"],\r
["mdot_nominal_max","Nominal mass flow rate at maximum orifice opening","Nominal mass flow rate at maximum orifice opening","0.1","kg/s",[],"Parameters","参数"],\r
["delta_p_nominal_max","Nominal pressure drop at maximum orifice opening","Nominal pressure drop at maximum orifice opening","0.001","MPa",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["S_TLU","Control member position vector","Control member position vector","[0, .002, .004, .007, .017]","m",[],"Parameters","参数"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Parameters","参数"],\r
["energy_spec","Nominal inlet condition specification","Nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Parameters","参数"],\r
["p_inlet","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Parameters","参数"],\r
["T_inlet","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Parameters","参数"],\r
["x_inlet","Nominal inlet vapor quality","Nominal inlet vapor quality","0","",[],"Parameters","参数"],\r
["alpha_inlet","Nominal inlet vapor void fraction","Nominal inlet vapor void fraction","0","",[],"Parameters","参数"],\r
["h_inlet","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","400","kJ/kg",[],"Parameters","参数"],\r
["u_inlet","Nominal inlet specific internal energy","Nominal inlet specific internal energy","400","kJ/kg",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["pressure_recovery","Pressure recovery","Pressure recovery","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["tau_x","Inlet phase change time constant","Inlet phase change time constant","0.1","s",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"],\r
["vapor_orifice_parameterization","Orifice parameterization","Orifice parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Parameters","参数"],\r
["Cv_constant","Cv flow coefficient","Cv flow coefficient","4","",[],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["S_Cv_TLU","Control member position vector","Control member position vector","[0, .003, .006, .009, .012, .015]","m",[],"Parameters","参数"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_constant","Kv flow coefficient","Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["S_Kv_TLU","Control member position vector","Control member position vector","[0, .003, .006, .009, .012, .015]","m",[],"Parameters","参数"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["S_orifice_area_TLU","Control member position vector","Control member position vector","[0, .003, .006, .009, .012, .015]","m",[],"Parameters","参数"]\r
],"states":[],"zh":"节流孔 (2P)"},\r
{"name":"Pressure Relief Valve (2P)","id":"fluids.two_phase_fluid.valves_orifices.pressure_control_valves.pressure_relief_valve_liquid","path":"Simscape / Fluids / Two-Phase Fluid / Valves & Orifices / Pressure Control Valves","ports":[["A","two_phase_fluid"],["B","two_phase_fluid"]],"params":[\r
["liquid_valve_parameterization","Valve parameterization","Valve parameterization","LinearArea","",[["LinearNominalMassFlow","Linear - Nominal mass flow rate vs. pressure","Linear - Nominal mass flow rate vs. pressure"],["LinearArea","Linear - Area vs. pressure","Linear - Area vs. pressure"],["Tabulated1DArea","Tabulated data - Area vs. pressure","Tabulated data - Area vs. pressure"]],"Parameters","参数"],\r
["opening_pressure_spec","Opening pressure specification","Opening pressure specification","PressureDifferential","",[["PressureDifferential","Pressure differential","Pressure differential"],["PressureA","Gauge pressure at port A","Gauge pressure at port A"]],"Parameters","参数"],\r
["set_pressure_control","Set pressure control","Set pressure control","constant","",[["constant","Constant","常量"],["controlled","Controlled","受控"]],"Parameters","参数"],\r
["p_set_differential","Set pressure differential","Set pressure differential","0.01","MPa",[],"Parameters","参数"],\r
["p_set_gauge","Set pressure (gauge)","Set pressure (gauge)","0.1","MPa",[],"Parameters","参数"],\r
["p_range","Pressure regulation range","Pressure regulation range","0.1","MPa",[],"Parameters","参数"],\r
["mdot_nominal_max","Nominal mass flow rate at maximum valve opening","Nominal mass flow rate at maximum valve opening","0.1","kg/s",[],"Parameters","参数"],\r
["delta_p_nominal_max","Nominal pressure drop at maximum valve opening","Nominal pressure drop at maximum valve opening","0.001","MPa",[],"Parameters","参数"],\r
["valve_area_max","Maximum valve area","Maximum valve area","1e-4","m^2",[],"Parameters","参数"],\r
["p_diff_TLU","Opening pressure differential vector","Opening pressure differential vector","[0.2 : 0.2 : 1.2]","MPa",[],"Parameters","参数"],\r
["p_gauge_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","[0.2 : 0.2 : 1.2]","MPa",[],"Parameters","参数"],\r
["valve_area_TLU","Valve area vector","Valve area vector","[1e-10, 2e-06, 4e-06, 6e-06, 8e-06, 1e-05]","m^2",[],"Parameters","参数"],\r
["energy_spec","Nominal inlet condition specification","Nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Parameters","参数"],\r
["p_inlet","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Parameters","参数"],\r
["T_inlet","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Parameters","参数"],\r
["x_inlet","Nominal inlet vapor quality","Nominal inlet vapor quality","0","",[],"Parameters","参数"],\r
["alpha_inlet","Nominal inlet vapor void fraction","Nominal inlet vapor void fraction","0","",[],"Parameters","参数"],\r
["h_inlet","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","400","kJ/kg",[],"Parameters","参数"],\r
["u_inlet","Nominal inlet specific internal energy","Nominal inlet specific internal energy","400","kJ/kg",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["pressure_recovery","Pressure recovery","Pressure recovery","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["tau_x","Inlet phase change time constant","Inlet phase change time constant","0.1","s",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"],\r
["vapor_valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["p_diff_Cv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_Cv_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[1e-06, .8, 1.6, 2.4, 3.2, 4]","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["p_diff_Kv_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_Kv_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[1e-06, .72, 1.44, 2.16, 2.88, 3.6]","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["p_diff_orifice_area_TLU","Opening pressure differential vector","Opening pressure differential vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["p_gauge_orifice_area_TLU","Opening pressure (gauge) vector","Opening pressure (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[1e-10, 2e-05, 4e-05, 6e-05, 8e-05, .0001]","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"溢流阀 (2P)"},\r
{"name":"Pressure-Reducing Valve (2P)","id":"fluids.two_phase_fluid.valves_orifices.pressure_control_valves.pressure_reducing_valve_liquid","path":"Simscape / Fluids / Two-Phase Fluid / Valves & Orifices / Pressure Control Valves","ports":[["A","two_phase_fluid"],["B","two_phase_fluid"]],"params":[\r
["liquid_valve_parameterization","Valve parameterization","Valve parameterization","LinearArea","",[["LinearNominalMassFlow","Linear - Nominal mass flow rate vs. pressure","Linear - Nominal mass flow rate vs. pressure"],["LinearArea","Linear - Area vs. pressure","Linear - Area vs. pressure"],["Tabulated1DArea","Tabulated data - Area vs. pressure","Tabulated data - Area vs. pressure"]],"Parameters","参数"],\r
["set_pressure_control","Set pressure control","Set pressure control","constant","",[["constant","Constant","常量"],["controlled","Controlled","受控"]],"Parameters","参数"],\r
["p_set_gauge","Set pressure (gauge)","Set pressure (gauge)","0.1","MPa",[],"Parameters","参数"],\r
["p_range","Pressure regulation range","Pressure regulation range","0.1","MPa",[],"Parameters","参数"],\r
["mdot_nominal_max","Nominal mass flow rate at maximum valve opening","Nominal mass flow rate at maximum valve opening","0.1","kg/s",[],"Parameters","参数"],\r
["delta_p_nominal_max","Nominal pressure drop at maximum valve opening","Nominal pressure drop at maximum valve opening","0.001","MPa",[],"Parameters","参数"],\r
["valve_area_max","Maximum valve area","Maximum valve area","1e-4","m^2",[],"Parameters","参数"],\r
["p_gauge_TLU","Pressure at port B (gauge) vector","Pressure at port B (gauge) vector","[0.2 : 0.2 : 1.2]","MPa",[],"Parameters","参数"],\r
["valve_area_TLU","Valve area vector","Valve area vector","[1e-05, 8e-06, 6e-06, 4e-06, 2e-06, 1e-10]","m^2",[],"Parameters","参数"],\r
["energy_spec","Nominal inlet condition specification","Nominal inlet condition specification","temperature","",[["temperature","Temperature","温度"],["quality","Vapor quality","蒸汽干度"],["void_fraction","Vapor void fraction","蒸汽空隙率"],["enthalpy","Specific enthalpy","比焓"],["internal_energy","Specific internal energy","比内能"]],"Parameters","参数"],\r
["p_inlet","Nominal inlet pressure","Nominal inlet pressure","0.101325","MPa",[],"Parameters","参数"],\r
["T_inlet","Nominal inlet temperature","Nominal inlet temperature","293.15","K",[],"Parameters","参数"],\r
["x_inlet","Nominal inlet vapor quality","Nominal inlet vapor quality","0","",[],"Parameters","参数"],\r
["alpha_inlet","Nominal inlet vapor void fraction","Nominal inlet vapor void fraction","0","",[],"Parameters","参数"],\r
["h_inlet","Nominal inlet specific enthalpy","Nominal inlet specific enthalpy","400","kJ/kg",[],"Parameters","参数"],\r
["u_inlet","Nominal inlet specific internal energy","Nominal inlet specific internal energy","400","kJ/kg",[],"Parameters","参数"],\r
["Cd","Discharge coefficient","Discharge coefficient","0.64","",[],"Parameters","参数"],\r
["pressure_recovery","Pressure recovery","Pressure recovery","false","",[["true","true","true"],["false","false","false"]],"Parameters","参数"],\r
["leakage_fraction","Leakage flow fraction","Leakage flow fraction","1e-6","",[],"Parameters","参数"],\r
["smoothing_factor","Smoothing factor","Smoothing factor","0.01","",[],"Parameters","参数"],\r
["B_lam","Laminar flow pressure ratio","Laminar flow pressure ratio","0.999","",[],"Parameters","参数"],\r
["tau_x","Inlet phase change time constant","Inlet phase change time constant","0.1","s",[],"Parameters","参数"],\r
["area","Cross-sectional area at ports A and B","Cross-sectional area at ports A and B","0.01","m^2",[],"Parameters","参数"],\r
["vapor_valve_parameterization","Valve parameterization","Valve parameterization","Cv","",[["Cv","Cv flow coefficient","Cv flow coefficient"],["Kv","Kv flow coefficient","Kv flow coefficient"],["Area","Orifice area","Orifice area"]],"Parameters","参数"],\r
["opening_characteristic","Opening characteristic","Opening characteristic","Linear","",[["Linear","Linear","Linear"],["Tabulated","Tabulated","Tabulated"]],"Parameters","参数"],\r
["Cv_max","Maximum Cv flow coefficient","Maximum Cv flow coefficient","4","",[],"Parameters","参数"],\r
["p_gauge_Cv_TLU","Pressure at port B (gauge) vector","Pressure at port B (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Cv_TLU","Cv flow coefficient vector","Cv flow coefficient vector","[4, 3.2, 2.4, 1.6, .8, 1e-06]","",[],"Parameters","参数"],\r
["xT_Cv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["Kv_max","Maximum Kv flow coefficient","Maximum Kv flow coefficient","3.6","",[],"Parameters","参数"],\r
["p_gauge_Kv_TLU","Pressure at port B (gauge) vector","Pressure at port B (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["Kv_TLU","Kv flow coefficient vector","Kv flow coefficient vector","[3.6, 2.88, 2.16, 1.44, .72, 1e-06]","",[],"Parameters","参数"],\r
["xT_Kv","xT pressure differential ratio factor at choked flow","xT pressure differential ratio factor at choked flow","0.7","",[],"Parameters","参数"],\r
["orifice_area_max","Maximum orifice area","Maximum orifice area","1e-4","m^2",[],"Parameters","参数"],\r
["p_gauge_orifice_area_TLU","Pressure at port B (gauge) vector","Pressure at port B (gauge) vector","0.2 : 0.2 : 1.2","MPa",[],"Parameters","参数"],\r
["orifice_area_TLU","Orifice area vector","Orifice area vector","[.0001, 8e-05, 6e-05, 4e-05, 2e-05, 1e-10]","m^2",[],"Parameters","参数"]\r
],"states":[],"zh":"减压阀 (2P)"}\r
]`})),r,i,a,o,s,c=e((()=>{r=`AlgorithmParameters.AncestorBlock.BackgroundColor.BlockDescription.BlockKeywords.BlockType.Capabilities.CodeProfilingOverride.Commented.CompiledIsActive.CompiledVariantInfo.DataTypeOverride_Compiled.Description.Diagnostics.DropShadow.ExecutionOrder.ForegroundColor.HDLData.Handle.HideAutomaticName.HiliteAncestors.IOSignalStrings.IOType.InstantiateOnLoad.IntrinsicDialogParameters.IsStateOwnerBlock.LibraryVersion.LineHandles.LinkStatus.Mask.MaskType.MinMaxOverflowLogging_Compiled.Name.NameLocation.NamePlacement.Orientation.ParameterValuesStruct.Parent.PolySpaceEndComment.PolySpaceStartComment.Priority.ReferenceBlock.RequirementInfo.RuntimeObject.SCDBlockLinearizationSpecification.SCDEnableBlockLinearizationSpecification.SecondaryAlgorithmParameters.ShowName.SourceLibraryInfo.StateNameList.StatePerturbationForJacobian.StaticLinkStatus.Tag.TargetArchitectureMapping.Type.UserDataPersistent`.split(`.`),i={"batt.cells.batteryEquivalentCircuit":[[],[`CurrentDependence`,`CurrentDependence_conf`,`CurrentDependence_unit`,`CurrentDirectionality`,`CurrentDirectionality_conf`,`CurrentDirectionality_unit`]],"batt.cells.electrochemical.batterySingleParticle":[[],[`CurrentCollectorResistance`,`CurrentCollectorResistance_conf`,`CurrentCollectorResistance_unit`]],"utility.Simulink-PSConverter":[`AllowFlexibleInterface.AutoFrameSizeCalculation.BlockChoice.CompiledExecutionDomainType.EmptyChoice.ErrorFcn.ExecutionDomainType.Frequencies.FunctionInterfaceSpec.FunctionWithSeparateData.IsSubsystemVirtual.LabelModeActiveChoice.Latency.LeftPortType.MemberBlocks.MinAlgLoopOccurrences.NoiseDistribution.NoiseParameters.PartitionName.PassThrough.Permissions.PermitHierarchicalResolution.PhysicalDomain.PropagateVariantConditions.PseudoPeriodic.ReducedNonVirtualBlockList.ReferencedSubsystem.RestrictArgs.RightPortType.ScheduleAs.SetExecutionDomain.ShowPortLabels.ShowSubsystemReinitializePorts.SubClassName.SystemSampleTime.TemplateBlock.TreatAsAtomicUnit.TreatAsGroupedWhenPropagatingVariantConditions.Variant.VariantActivationTime.VariantChoices.VariantChoicesEnumeration.VariantChoicesSpecifier.VariantControl.VariantControlMode.VariantControlVariable`.split(`.`),[`AffineConversion_conf`,`AffineConversion_unit`,`FilteringAndDerivatives_conf`,`FilteringAndDerivatives_unit`,`InputFilterTimeConstant_conf`,`InputFilterTimeConstant_unit`,`SimscapeFilterOrder_conf`,`SimscapeFilterOrder_unit`,`UdotUserProvided_conf`,`UdotUserProvided_unit`,`Unit_conf`,`Unit_unit`]],"utility.PS-SimulinkConverter":[`AllowFlexibleInterface.AutoFrameSizeCalculation.BlockChoice.CompiledExecutionDomainType.EmptyChoice.ErrorFcn.ExecutionDomainType.Frequencies.FunctionInterfaceSpec.FunctionWithSeparateData.IsSubsystemVirtual.LabelModeActiveChoice.Latency.LeftPortType.MemberBlocks.MinAlgLoopOccurrences.PartitionName.PassThrough.Permissions.PermitHierarchicalResolution.PhysicalDomain.PropagateVariantConditions.PseudoPeriodic.ReducedNonVirtualBlockList.ReferencedSubsystem.RestrictArgs.RightPortType.ScheduleAs.SetExecutionDomain.ShowPortLabels.ShowSubsystemReinitializePorts.SubClassName.SystemSampleTime.TemplateBlock.TreatAsAtomicUnit.TreatAsGroupedWhenPropagatingVariantConditions.Variant.VariantActivationTime.VariantChoices.VariantChoicesEnumeration.VariantChoicesSpecifier.VariantControl.VariantControlMode.VariantControlVariable`.split(`.`),[`AffineConversion_conf`,`AffineConversion_unit`,`Unit_conf`,`Unit_unit`,`VectorFormat_conf`,`VectorFormat_unit`]],"utility.SolverConfiguration":[`AllowFlexibleInterface.AutoFrameSizeCalculation.BlockChoice.CompiledExecutionDomainType.EmptyChoice.ErrorFcn.ExecutionDomainType.FunctionEvalNumThread.FunctionInterfaceSpec.FunctionWithSeparateData.Harmonics.IsSubsystemVirtual.LabelModeActiveChoice.Latency.LeftPortType.LinearAlgebraNumThread.MemberBlocks.MinAlgLoopOccurrences.MultibodyLocalSolverChoice.MultibodyLocalSolverSampleTime.MultibodyUseLocalSolver.PartitionName.PassThrough.Permissions.PermitHierarchicalResolution.PhysicalDomain.PropagateVariantConditions.ReducedNonVirtualBlockList.ReferencedSubsystem.ResidualTolerance.ResolveIndetEquations.RestrictArgs.RightPortType.ScheduleAs.SetExecutionDomain.ShowPortLabels.ShowSubsystemReinitializePorts.SimulateNoise.SubClassName.SystemSampleTime.TemplateBlock.Tones.TreatAsAtomicUnit.TreatAsGroupedWhenPropagatingVariantConditions.Variant.VariantActivationTime.VariantChoices.VariantChoicesEnumeration.VariantChoicesSpecifier.VariantControl.VariantControlMode.VariantControlVariable`.split(`.`),`AutomaticFiltering_conf.AutomaticFiltering_unit.ComputeImpulses_conf.ComputeImpulses_unit.ConsistencyAbsTol_conf.ConsistencyAbsTol_unit.ConsistencyRelTol_conf.ConsistencyRelTol_unit.ConsistencyTolFactor_conf.ConsistencyTolFactor_unit.ConsistencyTolSource_conf.ConsistencyTolSource_unit.DelaysMemoryBudget_conf.DelaysMemoryBudget_unit.DoDC_conf.DoDC_unit.DoFixedCost_conf.DoFixedCost_unit.EquationFormulation_conf.EquationFormulation_unit.FilteringTimeConstant_conf.FilteringTimeConstant_unit.ImpulseIterations_conf.ImpulseIterations_unit.IndexReductionMethod_conf.IndexReductionMethod_unit.LinearAlgebra_conf.LinearAlgebra_unit.LocalSolverChoice_conf.LocalSolverChoice_unit.LocalSolverSampleTime_conf.LocalSolverSampleTime_unit.MaxModeIter_conf.MaxModeIter_unit.MaxNonlinIter_conf.MaxNonlinIter_unit.PartitionMemoryBudget_conf.PartitionMemoryBudget_unit.PartitionMethod_conf.PartitionMethod_unit.PartitionStorageMethod_conf.PartitionStorageMethod_unit.UseLocalSolver_conf.UseLocalSolver_unit`.split(`.`)]},a=[`ClipboardFcn`,`CloseFcn`,`ContinueFcn`,`CopyFcn`,`DeleteFcn`,`DestroyFcn`,`InitFcn`,`LoadFcn`,`ModelCloseFcn`,`MoveFcn`,`NameChangeFcn`,`OpenFcn`,`ParentCloseFcn`,`PauseFcn`,`PostSaveFcn`,`PreCopyFcn`,`PreDeleteFcn`,`PreSaveFcn`,`StartFcn`,`StopFcn`,`UndoDeleteFcn`],o=[`ClipboardFcn`,`CloseFcn`,`ContinueFcn`,`CopyFcn`,`DeleteChildFcn`,`DeleteFcn`,`DestroyFcn`,`InitFcn`,`LoadFcn`,`ModelCloseFcn`,`MoveFcn`,`NameChangeFcn`,`OpenFcn`,`ParentCloseFcn`,`PauseFcn`,`PostSaveFcn`,`PreCopyFcn`,`PreDeleteFcn`,`PreSaveFcn`,`SCDConfigFcn`,`StartFcn`,`StopFcn`,`UndoDeleteFcn`],s={common:r,adjustments:i,callbacks:a,utilityCallbacks:o}})),l,u,d=e((()=>{l={tokens:`%<AlgorithmParameters>.%<AncestorBlock>.%<BackgroundColor>.%<BlockDescription>.%<BlockKeywords>.%<BlockType>.%<Capabilities>.%<CodeProfilingOverride>.%<Commented>.%<CompiledIsActive>.%<CompiledVariantInfo>.%<DataTypeOverride_Compiled>.%<Description>.%<Diagnostics>.%<DropShadow>.%<ExecutionOrder>.%<ForegroundColor>.%<HDLData>.%<Handle>.%<HideAutomaticName>.%<HiliteAncestors>.%<IOSignalStrings>.%<IOType>.%<InputProcessing>.%<InstantiateOnLoad>.%<IntrinsicDialogParameters>.%<IsStateOwnerBlock>.%<LibraryVersion>.%<LineHandles>.%<LinkStatus>.%<LockScale>.%<Mask>.%<MaskType>.%<MinMaxOverflowLogging_Compiled>.%<Name>.%<NameLocation>.%<NamePlacement>.%<OffOutputValue>.%<OffSwitchValue>.%<OnOutputValue>.%<OnSwitchValue>.%<Orientation>.%<OutDataTypeStr>.%<OutMax>.%<OutMin>.%<ParameterValuesStruct>.%<Parent>.%<PolySpaceEndComment>.%<PolySpaceStartComment>.%<Priority>.%<ReferenceBlock>.%<RequirementInfo>.%<RuntimeObject>.%<SCDBlockLinearizationSpecification>.%<SCDEnableBlockLinearizationSpecification>.%<SampleTime>.%<SecondaryAlgorithmParameters>.%<ShowName>.%<SourceLibraryInfo>.%<StateNameList>.%<StatePerturbationForJacobian>.%<StaticLinkStatus>.%<Tag>.%<TargetArchitectureMapping>.%<Type>.%<UserDataPersistent>.%<ZeroCross>`.split(`.`),callbacks:[`ClipboardFcn`,`CloseFcn`,`ContinueFcn`,`CopyFcn`,`DeleteFcn`,`DestroyFcn`,`InitFcn`,`LoadFcn`,`ModelCloseFcn`,`MoveFcn`,`NameChangeFcn`,`OpenFcn`,`ParentCloseFcn`,`PauseFcn`,`PostSaveFcn`,`PreCopyFcn`,`PreDeleteFcn`,`PreSaveFcn`,`StartFcn`,`StopFcn`,`UndoDeleteFcn`]},u={"PID Controller":{tokens:`%<AlgorithmParameters>.%<AllowFlexibleInterface>.%<AncestorBlock>.%<AntiWindupMode>.%<AutoFrameSizeCalculation>.%<BackgroundColor>.%<BlockChoice>.%<BlockDescription>.%<BlockKeywords>.%<BlockType>.%<Capabilities>.%<ClampingZeroOutDataTypeStr>.%<ClampingZeroOutMax>.%<ClampingZeroOutMin>.%<CodeProfilingOverride>.%<Commented>.%<CompiledExecutionDomainType>.%<CompiledIsActive>.%<CompiledVariantInfo>.%<Controller>.%<ControllerParametersSource>.%<D>.%<DGainOutDataTypeStr>.%<DOutMax>.%<DOutMin>.%<DParamDataTypeStr>.%<DParamMax>.%<DParamMin>.%<DProdOutDataTypeStr>.%<DataTypeOverride_Compiled>.%<Description>.%<Diagnostics>.%<DifferentiatorICPrevScaledInput>.%<DifferentiatorOutDataTypeStr>.%<DifferentiatorOutMax>.%<DifferentiatorOutMin>.%<DivideOutDataTypeStr>.%<DivideOutMax>.%<DivideOutMin>.%<DropShadow>.%<EmptyChoice>.%<ErrorFcn>.%<ExecutionDomainType>.%<ExecutionOrder>.%<ExternalReset>.%<FilterContinuousStateAttributes>.%<FilterDenConstantOutDataTypeStr>.%<FilterDenConstantOutMax>.%<FilterDenConstantOutMin>.%<FilterDiffDenAccumDataTypeStr>.%<FilterDiffDenProductOutputDataTypeStr>.%<FilterDiffNumAccumDataTypeStr>.%<FilterDiffNumProductOutputDataTypeStr>.%<FilterDiffOutCoefDataTypeStr>.%<FilterDiffOutCoefMax>.%<FilterDiffOutCoefMin>.%<FilterMethod>.%<FilterOutDataTypeStr>.%<FilterOutMax>.%<FilterOutMin>.%<FilterStateIdentifier>.%<FilterStateMustResolveToSignalObject>.%<ForegroundColor>.%<Form>.%<FunctionInterfaceSpec>.%<FunctionWithSeparateData>.%<HDLData>.%<Handle>.%<HideAutomaticName>.%<HiliteAncestors>.%<I>.%<IGainOutDataTypeStr>.%<IOSignalStrings>.%<IOType>.%<IOutMax>.%<IOutMin>.%<IParamDataTypeStr>.%<IParamMax>.%<IParamMin>.%<IProdOutDataTypeStr>.%<IgnoreLimit>.%<InitialConditionForFilter>.%<InitialConditionForIntegrator>.%<InitialConditionSource>.%<InstantiateOnLoad>.%<IntegratorContinuousStateAttributes>.%<IntegratorMethod>.%<IntegratorOutDataTypeStr>.%<IntegratorOutMax>.%<IntegratorOutMin>.%<IntegratorStateIdentifier>.%<IntegratorStateMustResolveToSignalObject>.%<IntrinsicDialogParameters>.%<IsStateOwnerBlock>.%<IsSubsystemVirtual>.%<Kb>.%<KbOutDataTypeStr>.%<KbOutMax>.%<KbOutMin>.%<KbParamDataTypeStr>.%<KbParamMax>.%<KbParamMin>.%<Kt>.%<KtOutDataTypeStr>.%<KtOutMax>.%<KtOutMin>.%<KtParamDataTypeStr>.%<KtParamMax>.%<KtParamMin>.%<LabelModeActiveChoice>.%<Latency>.%<LibraryVersion>.%<LimitIntegrator>.%<LimitOutput>.%<LineHandles>.%<LinearizeAsGain>.%<LinkStatus>.%<LockScale>.%<LowerIntegratorSaturationLimit>.%<LowerSaturationLimit>.%<Mask>.%<MaskType>.%<MemberBlocks>.%<MinAlgLoopOccurrences>.%<MinMaxOverflowLogging_Compiled>.%<N>.%<NCopyOutDataTypeStr>.%<NCopyOutMax>.%<NCopyOutMin>.%<NGainOutDataTypeStr>.%<NOutMax>.%<NOutMin>.%<NParamDataTypeStr>.%<NParamMax>.%<NParamMin>.%<NProdOutDataTypeStr>.%<NTsProdOutDataTypeStr>.%<NTsProdOutMax>.%<NTsProdOutMin>.%<Name>.%<NameLocation>.%<NamePlacement>.%<Orientation>.%<P>.%<PCopyOutDataTypeStr>.%<PCopyOutMax>.%<PCopyOutMin>.%<PGainOutDataTypeStr>.%<POutMax>.%<POutMin>.%<PParamDataTypeStr>.%<PParamMax>.%<PParamMin>.%<PProdOutDataTypeStr>.%<ParameterValuesStruct>.%<Parent>.%<PartitionName>.%<PassThrough>.%<Permissions>.%<PermitHierarchicalResolution>.%<PolySpaceEndComment>.%<PolySpaceStartComment>.%<Priority>.%<PropagateVariantConditions>.%<ReciprocalOutDataTypeStr>.%<ReciprocalOutMax>.%<ReciprocalOutMin>.%<ReducedNonVirtualBlockList>.%<ReferenceBlock>.%<ReferencedSubsystem>.%<RequirementInfo>.%<RestrictArgs>.%<RndMeth>.%<RuntimeObject>.%<SCDBlockLinearizationSpecification>.%<SCDEnableBlockLinearizationSpecification>.%<SampleTime>.%<SatLimitsSource>.%<SaturateOnIntegerOverflow>.%<SaturationOutDataTypeStr>.%<SaturationOutMax>.%<SaturationOutMin>.%<ScheduleAs>.%<SecondaryAlgorithmParameters>.%<SetExecutionDomain>.%<ShowName>.%<ShowPortLabels>.%<ShowSubsystemReinitializePorts>.%<SourceLibraryInfo>.%<StateNameList>.%<StatePerturbationForJacobian>.%<StaticLinkStatus>.%<SumAccumDataTypeStr>.%<SumDAccumDataTypeStr>.%<SumDOutDataTypeStr>.%<SumDOutMax>.%<SumDOutMin>.%<SumDenAccumDataTypeStr>.%<SumDenOutDataTypeStr>.%<SumDenOutMax>.%<SumDenOutMin>.%<SumI1AccumDataTypeStr>.%<SumI1OutDataTypeStr>.%<SumI1OutMax>.%<SumI1OutMin>.%<SumI2AccumDataTypeStr>.%<SumI2OutDataTypeStr>.%<SumI2OutMax>.%<SumI2OutMin>.%<SumI3AccumDataTypeStr>.%<SumI3OutDataTypeStr>.%<SumI3OutMax>.%<SumI3OutMin>.%<SumI4AccumDataTypeStr>.%<SumI4OutDataTypeStr>.%<SumI4OutMax>.%<SumI4OutMin>.%<SumNumAccumDataTypeStr>.%<SumNumOutDataTypeStr>.%<SumNumOutMax>.%<SumNumOutMin>.%<SumOutDataTypeStr>.%<SumOutMax>.%<SumOutMin>.%<SystemSampleTime>.%<Tag>.%<TargetArchitectureMapping>.%<TemplateBlock>.%<TimeDomain>.%<TrackingMode>.%<TreatAsAtomicUnit>.%<TreatAsGroupedWhenPropagatingVariantConditions>.%<TunerSelectOption>.%<Type>.%<UdiffTsProdOutDataTypeStr>.%<UdiffTsProdOutMax>.%<UdiffTsProdOutMin>.%<UintegralTsProdOutDataTypeStr>.%<UintegralTsProdOutMax>.%<UintegralTsProdOutMin>.%<UngainTsProdOutDataTypeStr>.%<UngainTsProdOutMax>.%<UngainTsProdOutMin>.%<UpperIntegratorSaturationLimit>.%<UpperSaturationLimit>.%<UseExternalDerivativeSource>.%<UseExternalTs>.%<UseFilter>.%<UseKiTs>.%<UserDataPersistent>.%<Variant>.%<VariantActivationTime>.%<VariantChoices>.%<VariantChoicesEnumeration>.%<VariantChoicesSpecifier>.%<VariantControl>.%<VariantControlMode>.%<VariantControlVariable>.%<ZeroCross>`.split(`.`),callbacks:[`ClipboardFcn`,`CloseFcn`,`ContinueFcn`,`CopyFcn`,`DeleteChildFcn`,`DeleteFcn`,`DestroyFcn`,`InitFcn`,`LoadFcn`,`ModelCloseFcn`,`MoveFcn`,`NameChangeFcn`,`OpenFcn`,`ParentCloseFcn`,`PauseFcn`,`PostSaveFcn`,`PreCopyFcn`,`PreDeleteFcn`,`PreSaveFcn`,`SCDConfigFcn`,`StartFcn`,`StopFcn`,`UndoDeleteFcn`]},Relay:l}})),f,p=e((()=>{f={"foundation.thermal_liquid.utilities.thermal_liquid_settings":{plot:[`Thermal Liquid Properties`]},"foundation.two_phase_fluid.utilities.two_phase_fluid_properties":{plot:[`Two-Phase Fluid Properties (3D)`,`Two-Phase Fluid Properties (Contour)`]},"batt.cells.batteryEquivalentCircuit":{fault:[`Additional resistance`,`Internal short`],utility:[`Derived data sheet`]},"batt.cells.electrochemical.batterySingleParticle":{fault:[`Additional resistance`]},"fluids.moist_air.turbomachinery.compressor":{plot:[`Compressor map`]},"fluids.moist_air.turbomachinery.fan":{plot:[`Fan characteristics`]},"fluids.moist_air.turbomachinery.positive_displacement_compressor":{plot:[`Volumetric efficiency`]},"fluids.moist_air.turbomachinery.turbine":{plot:[`Turbine map`]},"fluids.moist_air.valves_orifices.directional_control_valves.directional_valve_2_way":{plot:[`Valve characteristics`]},"fluids.moist_air.valves_orifices.directional_control_valves.directional_valve_3_way":{plot:[`Valve characteristics`]},"fluids.moist_air.valves_orifices.directional_control_valves.directional_valve_4_way_2_position":{plot:[`Valve characteristics`]},"fluids.moist_air.valves_orifices.directional_control_valves.directional_valve_4_way_3_position":{plot:[`Valve characteristics`]},"fluids.two_phase_fluid.fluid_machines.centrifugal_pump":{plot:[`Pump characteristics`]},"fluids.two_phase_fluid.fluid_machines.compressor":{plot:[`Compressor map`]},"fluids.two_phase_fluid.fluid_machines.fixed_displacement_pump":{fault:[`Displacement`,`Leakage`,`Shaft friction torque`]},"fluids.two_phase_fluid.fluid_machines.positive_displacement_compressor":{plot:[`Volumetric efficiency`]},"fluids.two_phase_fluid.fluid_machines.turbine":{plot:[`Turbine map`]},"fluids.two_phase_fluid.utilities.two_phase_fluid_predefined_properties":{plot:[`Two-Phase Fluid Properties (3D)`,`Two-Phase Fluid Properties (Contour)`]},"fluids.two_phase_fluid.valves_orifices.directional_control_valves.directional_valve_4_way_2_position_liquid":{plot:[`Valve characteristics`]},"fluids.two_phase_fluid.valves_orifices.directional_control_valves.directional_valve_4_way_3_position_liquid":{plot:[`Valve characteristics`]},"fluids.two_phase_fluid.valves_orifices.flow_control_valves.thermostatic_expansion_valve":{plot:[`4-quadrant diagram`]},"fluids.heat_exchangers.thermal_liquid.heat_exchanger_TL_TL":{utility:[`Derived data sheet`]},"fluids.thermal_liquid.pumps_motors.centrifugal_pump":{plot:[`Pump characteristics`]},"fluids.thermal_liquid.pumps_motors.fixed_displacement_motor":{fault:[`Displacement`,`Leakage`,`Shaft friction torque`]},"fluids.thermal_liquid.pumps_motors.fixed_displacement_pump":{fault:[`Displacement`,`Leakage`,`Shaft friction torque`]},"fluids.thermal_liquid.utilities.thermal_liquid_properties":{plot:[`Thermal Liquid Properties`]},"fluids.thermal_liquid.valves.directional_control_valves.directional_valve_2_way":{fault:[`2-Way Directional Valve Area`],plot:[`Valve characteristics`]},"fluids.thermal_liquid.valves.directional_control_valves.directional_valve_3_way":{fault:[`3-Way Directional Valve Area`],plot:[`Valve characteristics`]},"fluids.thermal_liquid.valves.directional_control_valves.directional_valve_4_way_2_position":{fault:[`4-Way 2-Position Directional Valve Area`],plot:[`Valve characteristics`]},"fluids.thermal_liquid.valves.directional_control_valves.directional_valve_4_way_3_position":{fault:[`4-Way 3-Position Directional Valve Area`],plot:[`Valve characteristics`]},"fluids.thermal_liquid.valves.directional_control_valves.check_valve":{fault:[`Check Valve Area`]},"fluids.thermal_liquid.valves.orifice":{fault:[`Orifice Area`]},"fluids.thermal_liquid.valves.pressure_control_valves.pressure_compensator_valve":{fault:[`Pressure Compensator Valve Area`]},"fluids.thermal_liquid.valves.pressure_control_valves.pressure_reducing_valve":{fault:[`Pressure Reducing Valve Area`]},"fluids.thermal_liquid.valves.pressure_control_valves.pressure_relief_valve":{fault:[`Pressure Relief Valve Area`]}}})),m,h,g=e((()=>{m={OnSwitchValue:`eps`,OffSwitchValue:`eps`,OnOutputValue:`1`,OffOutputValue:`0`,OutMin:`[]`,OutMax:`[]`,OutDataTypeStr:`Inherit: All ports same datatype`,LockScale:`off`,InputProcessing:`Elements as channels (sample based)`,ZeroCross:`on`,SampleTime:`-1`},h={"PID Controller":{Controller:`PID`,Form:`Parallel`,TimeDomain:`Continuous-time`,UseExternalTs:`off`,SampleTime:`-1`,IntegratorMethod:`Forward Euler`,FilterMethod:`Forward Euler`,ControllerParametersSource:`internal`,P:`1`,I:`1`,UseKiTs:`off`,D:`0`,UseExternalDerivativeSource:`off`,N:`100`,UseFilter:`on`,TunerSelectOption:`Transfer Function Based (PID Tuner App)`,ZeroCross:`on`,InitialConditionSource:`internal`,InitialConditionForIntegrator:`0`,InitialConditionForFilter:`0`,DifferentiatorICPrevScaledInput:`0`,ExternalReset:`none`,IgnoreLimit:`off`,TrackingMode:`off`,Kt:`1`,LimitOutput:`off`,SatLimitsSource:`internal`,UpperSaturationLimit:`inf`,LowerSaturationLimit:`-inf`,LinearizeAsGain:`on`,AntiWindupMode:`none`,Kb:`1`,LimitIntegrator:`off`,UpperIntegratorSaturationLimit:`inf`,LowerIntegratorSaturationLimit:`-inf`,RndMeth:`Floor`,SaturateOnIntegerOverflow:`off`,LockScale:`off`,PGainOutDataTypeStr:`Inherit: Inherit via internal rule`,PProdOutDataTypeStr:`Inherit: Inherit via internal rule`,POutMin:`[]`,POutMax:`[]`,IGainOutDataTypeStr:`Inherit: Inherit via internal rule`,IProdOutDataTypeStr:`Inherit: Inherit via internal rule`,IOutMin:`[]`,IOutMax:`[]`,DGainOutDataTypeStr:`Inherit: Inherit via internal rule`,DProdOutDataTypeStr:`Inherit: Inherit via internal rule`,DOutMin:`[]`,DOutMax:`[]`,NGainOutDataTypeStr:`Inherit: Inherit via internal rule`,NProdOutDataTypeStr:`Inherit: Inherit via internal rule`,NOutMin:`[]`,NOutMax:`[]`,SumOutDataTypeStr:`Inherit: Inherit via internal rule`,SumOutMin:`[]`,SumOutMax:`[]`,SaturationOutDataTypeStr:`Inherit: Same as input`,SaturationOutMin:`[]`,SaturationOutMax:`[]`,PParamDataTypeStr:`Inherit: Inherit via internal rule`,PParamMin:`[]`,PParamMax:`[]`,IParamDataTypeStr:`Inherit: Inherit via internal rule`,IParamMin:`[]`,IParamMax:`[]`,DParamDataTypeStr:`Inherit: Inherit via internal rule`,DParamMin:`[]`,DParamMax:`[]`,NParamDataTypeStr:`Inherit: Inherit via internal rule`,NParamMin:`[]`,NParamMax:`[]`,KbParamDataTypeStr:`Inherit: Inherit via internal rule`,KbParamMin:`[]`,KbParamMax:`[]`,KtParamDataTypeStr:`Inherit: Inherit via internal rule`,KtParamMin:`[]`,KtParamMax:`[]`,KbOutDataTypeStr:`Inherit: Inherit via internal rule`,KbOutMin:`[]`,KbOutMax:`[]`,KtOutDataTypeStr:`Inherit: Inherit via internal rule`,KtOutMin:`[]`,KtOutMax:`[]`,IntegratorOutDataTypeStr:`Inherit: Inherit via internal rule`,IntegratorOutMin:`[]`,IntegratorOutMax:`[]`,FilterOutDataTypeStr:`Inherit: Inherit via internal rule`,FilterOutMin:`[]`,FilterOutMax:`[]`,SumI1OutDataTypeStr:`Inherit: Inherit via internal rule`,SumI1OutMin:`[]`,SumI1OutMax:`[]`,SumI2OutDataTypeStr:`Inherit: Inherit via internal rule`,SumI2OutMin:`[]`,SumI2OutMax:`[]`,SumI3OutDataTypeStr:`Inherit: Inherit via internal rule`,SumI3OutMin:`[]`,SumI3OutMax:`[]`,SumI4OutDataTypeStr:`Inherit: Inherit via internal rule`,SumI4OutMin:`[]`,SumI4OutMax:`[]`,SumDOutDataTypeStr:`Inherit: Inherit via internal rule`,SumDOutMin:`[]`,SumDOutMax:`[]`,SumAccumDataTypeStr:`Inherit: Inherit via internal rule`,SumI1AccumDataTypeStr:`Inherit: Inherit via internal rule`,SumI2AccumDataTypeStr:`Inherit: Inherit via internal rule`,SumI3AccumDataTypeStr:`Inherit: Inherit via internal rule`,SumI4AccumDataTypeStr:`Inherit: Inherit via internal rule`,SumDAccumDataTypeStr:`Inherit: Inherit via internal rule`,DifferentiatorOutDataTypeStr:`Inherit: Inherit via internal rule`,DifferentiatorOutMin:`[]`,DifferentiatorOutMax:`[]`,FilterDiffNumProductOutputDataTypeStr:`Inherit: Inherit via internal rule`,FilterDiffDenProductOutputDataTypeStr:`Inherit: Inherit via internal rule`,FilterDiffNumAccumDataTypeStr:`Inherit: Inherit via internal rule`,FilterDiffDenAccumDataTypeStr:`Inherit: Inherit via internal rule`,FilterDiffOutCoefDataTypeStr:`Inherit: Inherit via internal rule`,FilterDiffOutCoefMin:`[]`,FilterDiffOutCoefMax:`[]`,ReciprocalOutDataTypeStr:`Inherit: Inherit via internal rule`,ReciprocalOutMin:`[]`,ReciprocalOutMax:`[]`,SumDenOutDataTypeStr:`Inherit: Inherit via internal rule`,SumDenOutMin:`[]`,SumDenOutMax:`[]`,SumNumOutDataTypeStr:`Inherit: Inherit via internal rule`,SumNumOutMin:`[]`,SumNumOutMax:`[]`,SumDenAccumDataTypeStr:`Inherit: Inherit via internal rule`,SumNumAccumDataTypeStr:`Inherit: Inherit via internal rule`,DivideOutDataTypeStr:`Inherit: Inherit via internal rule`,DivideOutMin:`[]`,DivideOutMax:`[]`,UdiffTsProdOutDataTypeStr:`Inherit: Inherit via internal rule`,UdiffTsProdOutMin:`[]`,UdiffTsProdOutMax:`[]`,NTsProdOutDataTypeStr:`Inherit: Inherit via internal rule`,NTsProdOutMin:`[]`,NTsProdOutMax:`[]`,UintegralTsProdOutDataTypeStr:`Inherit: Inherit via internal rule`,UintegralTsProdOutMin:`[]`,UintegralTsProdOutMax:`[]`,UngainTsProdOutDataTypeStr:`Inherit: Inherit via internal rule`,UngainTsProdOutMin:`[]`,UngainTsProdOutMax:`[]`,ClampingZeroOutDataTypeStr:`Inherit: Inherit via back propagation`,ClampingZeroOutMin:`[]`,ClampingZeroOutMax:`[]`,FilterDenConstantOutDataTypeStr:`Inherit: Inherit via back propagation`,FilterDenConstantOutMin:`[]`,FilterDenConstantOutMax:`[]`,PCopyOutDataTypeStr:`Inherit: Inherit via back propagation`,PCopyOutMin:`[]`,PCopyOutMax:`[]`,NCopyOutDataTypeStr:`Inherit: Inherit via back propagation`,NCopyOutMin:`[]`,NCopyOutMax:`[]`,IntegratorContinuousStateAttributes:`''`,IntegratorStateIdentifier:``,IntegratorStateMustResolveToSignalObject:`off`,FilterContinuousStateAttributes:`''`,FilterStateIdentifier:``,FilterStateMustResolveToSignalObject:`off`},Relay:m}}));export{u as a,c,p as i,t as l,g as n,d as o,f as r,s,h as t,n as u};