export type GlossaryContext = 'any' | 'gear' | 'screw' | 'bolt'

export interface GlossaryTerm {
  id: string
  name: string
  symbol: string
  aliases: string[]
  contextAliases?: Partial<Record<Exclude<GlossaryContext, 'any'>, string[]>>
  short: string
  detail: string
  example: string
}

export const GLOSSARY: GlossaryTerm[] = [
  {
    id: 'ka',
    name: '工况系数',
    symbol: 'K_A',
    aliases: ['工况系数', 'K_A', 'KA'],
    short: '考虑原动机和工作机冲击大小的放大系数，用来把名义载荷放大成计算载荷。',
    detail:
      '齿轮、丝杠和螺栓的实际载荷往往比名义功率或名义力更大，因为启动、冲击和载荷波动都会增加负担。教材把这种影响集中用工况系数 K_A 表示。原动机越不平稳、工作机冲击越大，K_A 越大。计算时先求名义载荷，再乘以 K_A。',
    example: '电动机驱动、工作机有轻微冲击时，可取 K_A = 1.25。若名义圆周力为 1000 N，计算载荷按 1250 N 考虑。',
  },
  {
    id: 'kv',
    name: '动载系数',
    symbol: 'K_V',
    aliases: ['动载系数', 'K_V'],
    short: '考虑齿轮制造误差和运转振动引起的附加动载荷。',
    detail:
      '齿廓误差、基节误差和轴系变形会使啮合不平稳，产生比静载荷更大的瞬时载荷。动载系数 K_V 随精度等级和圆周速度增大。精度越高、速度越低，K_V 越接近 1。',
    example: '本工作台按精度等级取值：7 级取 K_V = 1.15。若静圆周力为 1500 N，计入动载后相当于 1725 N。',
  },
  {
    id: 'kalpha',
    name: '齿间载荷分配系数',
    symbol: 'K_α',
    aliases: ['齿间载荷分配系数', 'K_α', 'K_a'],
    short: '考虑同时啮合的几对齿之间载荷分配不均匀。',
    detail:
      '重合度大于 1 时，常有两对齿同时接触。由于制造误差和轮齿变形，载荷不会完全平均分配。K_α 用来修正这种不均匀。精度较高时可取 1.0，精度较低时取大于 1 的值。',
    example: '7 级精度齿轮可取 K_α = 1.0，表示按理想分配处理；8 级可取 1.1。',
  },
  {
    id: 'kbeta',
    name: '齿向载荷分布系数',
    symbol: 'K_β',
    aliases: ['齿向载荷分布系数', 'K_β', 'K_b'],
    short: '考虑载荷沿齿宽方向分布不均匀。',
    detail:
      '轴的弯曲、扭转变形和轴承布置会使齿面一端接触更重。齿越宽、支承越不对称，这种偏载越明显。K_β 把这种影响计入强度计算。齿宽系数增大时，K_β 通常也增大。',
    example: '齿宽系数 φ_d = 1.0 且对称布置时，本工作台取 K_β ≈ 1.20。',
  },
  {
    id: 'k',
    name: '载荷系数',
    symbol: 'K',
    aliases: ['载荷系数', 'K'],
    short: '把工况、动载和载荷分布等影响合在一起的总修正系数。',
    detail:
      '齿轮强度计算不直接用名义圆周力，而用计算载荷 K F_t。本工作台取 K = K_A K_V K_α K_β。K 越大，算出的接触应力和弯曲应力越大，越不容易通过校核。',
    example: '若 K_A=1.25、K_V=1.15、K_α=1.0、K_β=1.20，则 K ≈ 1.725。名义圆周力 1500 N 对应计算载荷约 2588 N。',
  },
  {
    id: 'module',
    name: '模数',
    symbol: 'm',
    aliases: ['标准模数', '法向模数', '端面模数', '模数'],
    contextAliases: { gear: ['mn', 'm_n', 'mt', 'm_t'] },
    short: '齿轮轮齿大小的基本参数，单位是毫米。模数越大，齿越大。',
    detail:
      '模数 m 决定齿的大小。分度圆直径 d = m z，所以齿数不变时，模数增大，齿轮也增大。模数必须从 GB/T 1357 标准系列中选取，优先用第一系列。强度不够时，增大模数是最直接的办法之一。',
    example: 'm = 3 mm、z = 24 的直齿轮，分度圆直径 d = 3 × 24 = 72 mm。',
  },
  {
    id: 'teeth',
    name: '齿数',
    symbol: 'z',
    aliases: ['小齿轮齿数', '大齿轮齿数', '齿数'],
    contextAliases: { gear: ['z1', 'z2', 'z_1', 'z_2'] },
    short: '齿轮上轮齿的个数。齿数和模数一起决定齿轮直径。',
    detail:
      '齿数 z 必须是整数。小齿轮齿数太少容易根切，标准直齿轮通常不少于 17。大、小齿轮齿数之比就是齿数比，决定减速或增速程度。',
    example: 'z₁ = 24、z₂ = 72 时，齿数比 u = 3，大齿轮转一圈，小齿轮转三圈。',
  },
  {
    id: 'pitch-diameter',
    name: '分度圆直径',
    symbol: 'd',
    aliases: ['分度圆直径', '分度圆'],
    contextAliases: { gear: ['d1', 'd2', 'd_1', 'd_2', 'dm1', 'd_m1'] },
    short: '齿轮上用来计算齿距和中心距的参考圆直径。',
    detail:
      '分度圆是齿轮几何计算的基准。直齿轮 d = m z；斜齿轮 d = m_n z / cosβ。一对标准齿轮的中心距等于两分度圆半径之和。圆周力也按分度圆直径计算：F_t = 2T / d。',
    example: 'm = 3 mm、z₁ = 24 时，d₁ = 72 mm。',
  },
  {
    id: 'tip-diameter',
    name: '齿顶圆直径',
    symbol: 'd_a',
    aliases: ['齿顶圆直径', '齿顶圆', 'd_a', 'da', 'da1', 'da2'],
    short: '通过齿顶的圆的直径，也就是齿轮外圆直径。',
    detail:
      '标准外齿轮齿顶高 h_a = h_a* m，通常 h_a* = 1，所以 d_a = d + 2m。齿顶圆决定齿轮毛坯外径，也用于计算重合度。',
    example: 'd = 72 mm、m = 3 mm 时，d_a = 78 mm。',
  },
  {
    id: 'root-diameter',
    name: '齿根圆直径',
    symbol: 'd_f',
    aliases: ['齿根圆直径', '齿根圆', 'd_f', 'df', 'df1', 'df2', 'd_f1', 'd_f2'],
    short: '通过齿根的圆的直径。',
    detail:
      '齿根圆比分度圆小。标准齿轮齿根高 h_f = (h_a* + c*) m，通常为 1.25m，所以 d_f = d − 2.5m。齿根是弯曲疲劳最容易出问题的位置。',
    example: 'd = 72 mm、m = 3 mm 时，d_f = 64.5 mm。',
  },
  {
    id: 'center-distance',
    name: '中心距',
    symbol: 'a',
    aliases: ['中心距'],
    short: '一对啮合齿轮两轴线之间的距离。',
    detail:
      '标准安装时，中心距等于两分度圆半径之和。直齿轮 a = m(z₁+z₂)/2；斜齿轮还要除以 cosβ。中心距决定箱体轴承孔的位置。',
    example: 'm = 3 mm、z₁ = 24、z₂ = 72 时，a = 144 mm。',
  },
  {
    id: 'face-width',
    name: '齿宽',
    symbol: 'b',
    aliases: ['齿宽系数', '齿宽', 'φ_d', 'φ_R', 'phi_d', 'phi_R'],
    short: '轮齿沿轴线方向的宽度。齿越宽，承载能力通常越高。',
    detail:
      '齿宽 b 常由齿宽系数确定：圆柱齿轮 b = φ_d d₁，锥齿轮 b = φ_R R。齿宽增大可降低接触应力和弯曲应力，但过宽会加重偏载，所以要同时看 K_β。',
    example: 'd₁ = 72 mm、φ_d = 1.0 时，齿宽 b = 72 mm。',
  },
  {
    id: 'helix',
    name: '螺旋角',
    symbol: 'β',
    aliases: ['螺旋角', 'β'],
    short: '斜齿轮轮齿相对轴线倾斜的角度。',
    detail:
      '螺旋角 β 越大，传动越平稳，但轴向力也越大。常用范围约 8°～20°。斜齿轮分度圆直径、当量齿数和轴向力都与 β 有关。直齿轮可看成 β = 0。',
    example: 'β = 12° 时，轴向力 F_a = F_t tan12°。若 F_t = 1500 N，则 F_a ≈ 319 N。',
  },
  {
    id: 'pressure-angle',
    name: '压力角',
    symbol: 'α',
    aliases: ['压力角', 'α', 'αn', 'α_n', 'αt', 'α_t'],
    short: '齿廓在分度圆处的压力方向与圆周方向的夹角，标准值通常为 20°。',
    detail:
      '压力角决定径向力大小。压力角越大，径向力越大，轮齿也更尖一些。我国标准渐开线齿轮分度圆压力角一般为 20°。',
    example: '直齿轮 α = 20°、F_t = 1500 N 时，径向力 F_r = 1500 × tan20° ≈ 546 N。',
  },
  {
    id: 'torque',
    name: '转矩',
    symbol: 'T',
    aliases: ['小齿轮转矩', '驱动力矩', '转矩'],
    contextAliases: { gear: ['T1', 'T_1'], screw: ['T1', 'T_1'] },
    short: '使零件转动的力矩。功率越大、转速越低，转矩越大。',
    detail:
      '教材常用公式 T = 9.55×10^6 P / n，其中 P 为 kW，n 为 r/min，得到的 T 单位是 N·mm。转矩用来求圆周力和驱动力矩。',
    example: 'P = 5.5 kW、n = 960 r/min 时，T ≈ 54714 N·mm，也就是约 54.7 N·m。',
  },
  {
    id: 'ft',
    name: '圆周力',
    symbol: 'F_t',
    aliases: ['圆周力', 'F_t'],
    short: '沿齿轮分度圆切线方向的力，是传递转矩的主力。',
    detail:
      '圆周力 F_t = 2T / d。它既产生齿面接触应力，也产生齿根弯曲应力，是齿轮强度计算的基本载荷。',
    example: 'T = 54700 N·mm、d₁ = 72 mm 时，F_t ≈ 1519 N。',
  },
  {
    id: 'fr',
    name: '径向力',
    symbol: 'F_r',
    aliases: ['径向力', 'F_r', 'Fr', 'Fr1', 'F_r1'],
    short: '沿齿轮半径方向、指向轴心的力。',
    detail:
      '径向力使轴弯曲，并增加轴承载荷。直齿轮 F_r = F_t tanα。斜齿轮还要考虑螺旋角，F_r = F_t tanα_n / cosβ。',
    example: 'F_t = 1500 N、α = 20° 的直齿轮，F_r ≈ 546 N。',
  },
  {
    id: 'fa',
    name: '轴向力',
    symbol: 'F_a',
    aliases: ['轴向力', 'F_a', 'Fa', 'Fa1', 'F_a1'],
    short: '沿齿轮轴线方向的力。直齿轮没有轴向力，斜齿轮和锥齿轮有。',
    detail:
      '斜齿轮 F_a = F_t tanβ。轴向力需要由轴承承受，并影响轴的结构设计。螺旋角越大，轴向力越大。锥齿轮的径向力和轴向力与分锥角有关。',
    example: 'F_t = 1500 N、β = 12° 时，F_a ≈ 319 N。',
  },
  {
    id: 'sigma-h',
    name: '接触应力',
    symbol: 'σ_H',
    aliases: ['接触安全裕度', '许用接触应力', '接触疲劳极限', '接触应力', 'σ_Hlim', '[σ_H]', 'σ_H'],
    short: '齿面接触处的挤压应力。超过许用值时，齿面容易点蚀。',
    detail:
      '接触应力 σ_H 反映齿面抗点蚀能力。计算时综合考虑材料弹性、齿形、重合度和载荷。许用接触应力 [σ_H] = σ_Hlim / S_H。σ_H 必须小于或等于 [σ_H]。两轮材料不同时，接触疲劳极限取较小值。',
    example: '若算出 σ_H = 340 MPa，而 [σ_H] = 552 MPa，则接触强度合格，裕度约为 62%。',
  },
  {
    id: 'sigma-f',
    name: '弯曲应力',
    symbol: 'σ_F',
    aliases: ['小轮弯曲裕度', '大轮弯曲裕度', '弯曲裕度', '许用弯曲应力', '弯曲疲劳极限', '弯曲应力', 'σ_Flim', '[σ_F]', 'σ_F', 'σ_F1', 'σ_F2', '[σ_F1]', '[σ_F2]'],
    short: '齿根受弯时的应力。超过许用值时，轮齿容易折断。',
    detail:
      '弯曲应力 σ_F 按齿根危险截面计算，并乘以齿形系数和应力修正系数。许用弯曲应力 [σ_F] = σ_Flim · Y_ST / S_F。小齿轮和大齿轮要分别校核，因为齿形和材料可能不同。',
    example: '若小齿轮 σ_F1 = 80 MPa，[σ_F1] = 430 MPa，则弯曲强度合格。',
  },
  {
    id: 'yfa',
    name: '齿形系数',
    symbol: 'Y_Fa',
    aliases: ['齿形系数', 'Y_Fa', 'Y_Fa1', 'Y_Fa2'],
    short: '反映齿形对齿根弯曲应力影响的系数。齿数越少，齿形系数通常越大。',
    detail:
      'Y_Fa 只与齿形有关，与模数无关。标准外齿轮按齿数或当量齿数查表。齿数少的齿轮齿根更弱，Y_Fa 更大，弯曲应力也更大。表中没有的齿数用线性插值。',
    example: 'z = 20 时，教材表给出 Y_Fa ≈ 2.80；z = 40 时，Y_Fa ≈ 2.40。',
  },
  {
    id: 'ysa',
    name: '应力修正系数',
    symbol: 'Y_Sa',
    aliases: ['应力修正系数', 'Y_Sa', 'Y_Sa1', 'Y_Sa2'],
    short: '考虑齿根圆角应力集中等影响的修正系数。',
    detail:
      '齿根过渡圆角会引起应力集中。Y_Sa 把这种影响和压应力等效应计入弯曲强度公式。它同样按齿数或当量齿数查表。',
    example: 'z = 20 时，Y_Sa ≈ 1.55。弯曲应力公式中会同时乘上 Y_Fa 和 Y_Sa。',
  },
  {
    id: 'yst',
    name: '试验齿轮应力修正系数',
    symbol: 'Y_ST',
    aliases: ['试验齿轮应力修正系数', 'Y_ST'],
    short: '把材料试验得到的弯曲疲劳极限换算到许用应力时使用的系数，教材取 2.0。',
    detail:
      '材料表中的 σ_Flim 来自标准试验齿轮。实际计算许用弯曲应力时，要乘以 Y_ST。本工作台按教材取 Y_ST = 2.0，即 [σ_F] = σ_Flim × 2.0 / S_F。',
    example: 'σ_Flim = 280 MPa、S_F = 1.3 时，[σ_F] = 280 × 2.0 / 1.3 ≈ 431 MPa。',
  },
  {
    id: 'ze',
    name: '弹性系数',
    symbol: 'Z_E',
    aliases: ['弹性系数', 'Z_E'],
    short: '反映配对齿轮材料弹性模量和泊松比的系数。',
    detail:
      '钢对钢时 Z_E 约为 189.8 √MPa。材料越“软”，同样载荷下接触变形越大，Z_E 也不同。一对齿轮的 Z_E 由两个齿轮的材料共同决定。',
    example: '两个钢齿轮啮合时，可取 Z_E = 189.8 √MPa。',
  },
  {
    id: 'zh',
    name: '节点区域系数',
    symbol: 'Z_H',
    aliases: ['节点区域系数', 'Z_H'],
    short: '反映节点处齿廓形状对接触应力影响的系数。',
    detail:
      '标准直齿轮、压力角 20° 时，Z_H = 2.5。斜齿轮的 Z_H 还与螺旋角有关。它出现在接触应力公式的前面，直接影响 σ_H 大小。',
    example: '直齿标准齿轮 α = 20° 时，Z_H = 2.5。',
  },
  {
    id: 'contact-ratio',
    name: '重合度',
    symbol: 'ε',
    aliases: ['重合度系数', '重合度', 'Z_ε', 'Y_ε', 'Z_eps', 'Y_eps', 'ε_α', 'ε_β', 'epsA'],
    short: '同时参与啮合的平均齿对数。重合度越大，传动通常越平稳。',
    detail:
      '端面重合度 ε_α 大于 1，表示前一对齿尚未退出时后一对齿已经进入啮合。接触强度用 Z_ε 修正，弯曲强度用 Y_ε 修正。斜齿轮还有轴向重合度。',
    example: '若 ε_α = 1.65，则平均约有 1.65 对齿同时分担载荷。',
  },
  {
    id: 'zv',
    name: '当量齿数',
    symbol: 'z_v',
    aliases: ['当量齿数', 'z_v', 'zv', 'zv1', 'zv2', 'z_v1', 'z_v2'],
    short: '把斜齿轮或锥齿轮折算成齿形相近的直齿圆柱齿轮时所用的齿数。',
    detail:
      '斜齿轮 z_v = z / cos³β，锥齿轮 z_v = z / cosδ。查 Y_Fa、Y_Sa 和判断根切时，要用当量齿数，而不是真实齿数。',
    example: 'z = 22、β = 12° 时，z_v = 22 / cos³12° ≈ 23.5。',
  },
  {
    id: 'undercut',
    name: '根切',
    symbol: 'z_min',
    aliases: ['最少齿数', '根切', 'z_min'],
    short: '齿数太少时，刀具会切掉齿根一部分，削弱轮齿。',
    detail:
      '标准直齿轮不根切的最少齿数约为 17。斜齿轮和锥齿轮的最少齿数更小。若 z₁ 小于 z_min，应增加齿数、改用斜齿，或采用正变位。',
    example: '直齿轮 z₁ = 12 时会发生根切风险；改为 z₁ = 20 通常可以避免标准安装下的根切。',
  },
  {
    id: 'ratio',
    name: '齿数比',
    symbol: 'u',
    aliases: ['齿数比'],
    short: '大齿轮齿数与小齿轮齿数之比，表示减速或增速程度。',
    detail:
      '减速传动中 u = z₂ / z₁ ≥ 1。接触强度公式里会出现 (u+1)/u。齿数比越大，同样中心距下小齿轮相对更小。',
    example: 'z₁ = 24、z₂ = 72 时，u = 3。',
  },
  {
    id: 'safety',
    name: '安全系数',
    symbol: 'S',
    aliases: ['接触安全系数', '弯曲安全系数', '强度安全系数', '压杆安全系数', '安全系数', 'S_H', 'S_F', 'S_0'],
    short: '把材料极限应力缩小后作为许用应力的系数。安全系数越大，设计越保守。',
    detail:
      '许用应力 = 极限应力 / 安全系数。齿轮接触强度常用 S_H，弯曲强度常用 S_F。螺栓和丝杠也用安全系数把屈服强度变成许用应力。安全系数过小可能不安全，过大则零件偏大。',
    example: 'σ_s = 640 MPa、S = 1.5 时，许用应力 [σ] ≈ 427 MPa。',
  },
  {
    id: 'accuracy',
    name: '精度等级',
    symbol: '',
    aliases: ['精度等级'],
    short: '表示齿轮制造精确程度的等级。数字越小，精度越高。',
    detail:
      '常用 6、7、8、9 级。精度影响动载系数和齿间载荷分配系数。高精度齿轮运转更平稳，但加工成本更高。一般传动常用 7 级或 8 级。',
    example: '机床主轴附近的齿轮常用 6～7 级；一般减速器常用 7～8 级。',
  },
  {
    id: 'cone-angle',
    name: '分锥角',
    symbol: 'δ',
    aliases: ['分锥角', 'δ', 'δ1', 'δ2', 'δ_1', 'δ_2'],
    short: '锥齿轮分度圆锥母线与轴线之间的夹角。',
    detail:
      '正交直齿锥齿轮满足 δ₁ + δ₂ = 90°，且 tanδ₁ = z₁ / z₂。分锥角用于计算当量齿数、齿顶圆和轴向力、径向力。',
    example: 'z₁ = 20、z₂ = 40 时，δ₁ = arctan(0.5) ≈ 26.57°，δ₂ ≈ 63.43°。',
  },
  {
    id: 'cone-distance',
    name: '锥距',
    symbol: 'R',
    aliases: ['锥距'],
    short: '锥齿轮分度圆锥顶点到大端分度圆的距离。',
    detail:
      '正交锥齿轮 R = (m/2) √(z₁² + z₂²)。齿宽常取 b = φ_R R，且通常不超过 R/3。锥距相当于锥齿轮的“半径尺度”。',
    example: 'm = 4 mm、z₁ = 20、z₂ = 40 时，R ≈ 89.44 mm。',
  },
  {
    id: 'lead',
    name: '导程',
    symbol: 'P_h',
    aliases: ['导程', 'P_h'],
    short: '螺纹或丝杠旋转一周时，螺母沿轴线移动的距离。',
    detail:
      '单线螺纹的导程等于螺距；多线螺纹的导程等于线数乘螺距。导程越大，同样转速下移动越快，但螺旋升角也越大，自锁更困难。',
    example: '滚珠丝杠 3210 的导程 P_h = 10 mm，丝杠转一圈，螺母移动 10 mm。',
  },
  {
    id: 'helix-angle-screw',
    name: '螺旋升角',
    symbol: 'ψ',
    aliases: ['螺旋升角', 'ψ'],
    short: '螺纹展开后，螺旋线与垂直于轴线的平面之间的夹角。',
    detail:
      '螺旋升角 ψ = arctan(P_h / (π d₂))。升角越大，传动效率通常越高；升角小于当量摩擦角时，螺旋可以自锁。滚珠丝杠因为摩擦很小，一般不能自锁。',
    example: 'Tr32×6 的中径 d₂ = 29 mm，ψ = arctan(6 / (π×29)) ≈ 3.77°。',
  },
  {
    id: 'efficiency',
    name: '效率',
    symbol: 'η',
    aliases: ['传动效率', '效率', 'η'],
    short: '输出有用功与输入功之比。摩擦越大，效率越低。',
    detail:
      '螺旋传动效率 η = tanψ / tan(ψ + ρ′)。滚珠丝杠摩擦小，效率常在 0.90 以上；梯形丝杠摩擦大，效率明显更低。效率用于由轴向力求驱动力矩。',
    example: '若轴向力 2000 N、导程 10 mm、效率 0.92，则驱动力矩约为 3.46 N·m。',
  },
  {
    id: 'friction-angle',
    name: '当量摩擦角',
    symbol: 'ρ_v',
    aliases: ['当量摩擦角', '当量摩擦', '滚动摩擦系数', 'ρ_v', 'ρ′', "ρ'", 'f′', "f'"],
    short: '把螺纹牙侧摩擦折算成类似平面摩擦后得到的摩擦角。',
    detail:
      '梯形螺纹牙型角为 30°，当量摩擦系数 f_v = f / cos15°，当量摩擦角 ρ_v = arctan f_v。自锁条件是螺旋升角 ψ ≤ ρ_v。',
    example: '钢对青铜 f = 0.09 时，ρ_v ≈ 5.3°。若 ψ = 3.8°，则可以自锁。',
  },
  {
    id: 'self-lock',
    name: '自锁',
    symbol: '',
    aliases: ['自锁'],
    short: '即使撤去驱动力，也不会在轴向载荷作用下自行反转。',
    detail:
      '滑动螺旋常要求自锁，以免重物自行下落。条件是螺旋升角不大于当量摩擦角。滚珠丝杠效率高，通常不能自锁，需要制动器或电机抱闸。',
    example: '起重用梯形丝杠一般要求自锁；数控机床滚珠丝杠一般不靠自锁，而靠电机制动。',
  },
  {
    id: 'ca',
    name: '额定动载荷',
    symbol: 'C_a',
    aliases: ['额定动载荷', 'C_a'],
    short: '滚动螺旋在额定寿命下能够承受的轴向载荷。',
    detail:
      '滚珠丝杠寿命按 L_10 = (C_a / F)³ × 10^6 转计算。C_a 越大，同样载荷下寿命越长。选型时若寿命不够，通常改用更大规格以提高 C_a。',
    example: '若 C_a = 32.5 kN，工作载荷 2.75 kN，则寿命比小载荷时短，但仍可能满足上万小时要求。',
  },
  {
    id: 'c0a',
    name: '额定静载荷',
    symbol: 'C_0a',
    aliases: ['额定静载荷', 'C_0a'],
    short: '滚动螺旋在静止或极低速时允许承受的最大轴向载荷。',
    detail:
      '静载校核防止滚道产生过大永久变形。本工作台按 F ≤ C_0a / S_0 检查，并取 S_0 = 2。静载不够时，应加大丝杠规格。',
    example: 'C_0a = 59 kN 时，静载许用值约为 29.5 kN。',
  },
  {
    id: 'life',
    name: '疲劳寿命',
    symbol: 'L_10h',
    aliases: ['寿命裕度', '疲劳寿命', '额定寿命', '要求寿命', 'L_10h', 'L_10', 'L10h', 'L10'],
    short: '一批相同滚动元件中，90% 能够达到的工作寿命。',
    detail:
      'L_10 以百万转为单位，L_10h 换算成小时：L_10h = L_10 / (60 n)。要求寿命常见为数千到上万小时。寿命不够时，可降低载荷、提高额定动载荷或降低转速。',
    example: '若算出 L_10h = 12000 h，而要求 8000 h，则寿命校核合格。',
  },
  {
    id: 'critical-speed',
    name: '临界转速',
    symbol: 'n_c',
    aliases: ['转速裕度', '临界转速', 'n_c', 'nc'],
    short: '丝杠接近横向共振时的转速。工作转速应明显低于它。',
    detail:
      '临界转速与支承方式、底径和支承距有关：n_c = f_n d₂ × 10^7 / L_b²。本工作台要求 n ≤ 0.8 n_c。支承距越长、直径越小，临界转速越低。',
    example: '若 n_c = 4000 r/min，则许用工作转速为 3200 r/min。',
  },
  {
    id: 'buckling',
    name: '压杆稳定',
    symbol: 'F_cr',
    aliases: ['稳定裕度', '压杆稳定', '临界压缩载荷', 'F_cr', 'Fcr'],
    short: '细长丝杠受压时不发生突然弯曲失稳的校核。',
    detail:
      '受压丝杠可能在强度足够时先失稳。临界载荷按欧拉公式并计入支承系数：F_cr = f_k π² E I / L_b²。工作压力应小于 F_cr 除以稳定安全系数。',
    example: '两端支承越接近“固定”，f_k 越大，同样尺寸下能承受的压力也越大。',
  },
  {
    id: 'support',
    name: '支承距',
    symbol: 'L_b',
    aliases: ['支承方式', '支承距', 'L_b'],
    short: '丝杠两个支承之间的距离，以及两端是固定还是游动。',
    detail:
      '支承距影响临界转速和压杆稳定。一端固定一端自由最不利，两端固定最有利。设计时要同时选定支承距和支承方式。',
    example: '同样直径的丝杠，支承距从 400 mm 增加到 800 mm 后，临界转速大约降为原来的 1/4。',
  },
  {
    id: 'wear-pressure',
    name: '工作压强',
    symbol: 'p',
    aliases: ['耐磨裕度', '工作压强', '耐磨', '[p]'],
    short: '滑动螺旋螺纹接触面上的平均压力，用来判断磨损快慢。',
    detail:
      '梯形丝杠常按 p = F / (π d₂ H₁ z) ≤ [p] 做耐磨性计算。螺母越高、直径越大，压强越小。青铜螺母的许用压强高于铸铁螺母。',
    example: '若算出 p = 3.7 MPa，青铜许用压强 [p] = 11 MPa，则耐磨性合格。',
  },
  {
    id: 'sigma-ca',
    name: '当量应力',
    symbol: 'σ_ca',
    aliases: ['强度裕度', '当量拉应力', '当量应力', 'σ_ca'],
    short: '把拉伸和扭转等几种应力合成后的相当应力，便于和许用应力比较。',
    detail:
      '螺栓拧紧时既受拉又受扭，教材用 σ_ca = 1.3 F / A_s 计入扭转影响。丝杠则常用第四强度理论 σ_ca = √(σ² + 3τ²)。当量应力必须不超过许用应力。',
    example: 'M12 螺栓 F₂ = 5880 N、A_s = 84.3 mm² 时，σ_ca = 1.3 × 5880 / 84.3 ≈ 90.7 MPa。',
  },
  {
    id: 'preload',
    name: '预紧力',
    symbol: 'F_0',
    aliases: ['残余预紧系数', '残余预紧力', '预紧力', 'F_0', 'F0', 'F_1', 'F1', 'κ'],
    short: '拧紧螺栓后、承受工作载荷之前，螺栓中已经存在的拉力。',
    detail:
      '预紧力把被连接件压紧。受轴向工作载荷后，螺栓总拉力增大，接合面压力减小，剩下的压紧力叫残余预紧力 F₁。F₁ 必须大于零，否则接合面会分开。受横向载荷时，预紧力靠摩擦力防止滑动。',
    example: '一般连接常取残余预紧力为工作载荷的 0.2～0.6 倍。工作载荷 4200 N、κ = 0.4 时，F₁ = 1680 N。',
  },
  {
    id: 'total-bolt-load',
    name: '螺栓总拉力',
    symbol: 'F_2',
    aliases: ['螺栓总拉力', '总拉力', 'F_2', 'F2'],
    short: '螺栓在预紧后又承受工作载荷时的总拉力。',
    detail:
      '受轴向工作载荷时，F₂ = F₁ + F，并不等于预紧力加全部工作载荷那么简单，因为一部分工作载荷由被连接件变形分担。强度校核用 F₂ 计算当量应力。',
    example: 'F₁ = 1680 N、F = 4200 N 时，F₂ = 5880 N。',
  },
  {
    id: 'stress-area',
    name: '应力截面积',
    symbol: 'A_s',
    aliases: ['应力截面积', 'A_s'],
    short: '按螺纹小径和中径折算的危险截面积，用于螺栓强度计算。',
    detail:
      '螺纹牙底的实际承载面积小于按公称直径算出的圆面积。GB/T 196 给出了粗牙螺纹的应力截面积 A_s。螺栓拉应力按 A_s 计算，而不是按 πd²/4。',
    example: 'M12 粗牙螺纹 A_s = 84.3 mm²。',
  },
  {
    id: 'yield',
    name: '屈服强度',
    symbol: 'σ_s',
    aliases: ['屈服强度', '抗拉强度', 'σ_s', 'σ_b'],
    short: '材料开始明显塑性变形时的应力。螺栓许用应力通常由它除以安全系数得到。',
    detail:
      '性能等级 8.8 表示抗拉强度约 800 MPa、屈服强度约为抗拉强度的 80%，即 640 MPa。设计紧螺栓时，常用 [σ] = σ_s / S。',
    example: '8.8 级螺栓 σ_s = 640 MPa，控制预紧且 S = 1.5 时，[σ] ≈ 427 MPa。',
  },
  {
    id: 'grade',
    name: '性能等级',
    symbol: '',
    aliases: ['性能等级'],
    short: '螺栓机械性能的标记，如 8.8、10.9。小数点前表示抗拉强度，后面表示屈强比。',
    detail:
      'GB/T 3098.1 规定了 4.8 到 12.9 等常用等级。等级越高，强度越高，但对制造和拧紧控制的要求也更高。一般机械常用 8.8 级。',
    example: '10.9 级表示抗拉强度约 1000 MPa，屈服强度约 900 MPa。',
  },
  {
    id: 'stiffness',
    name: '相对刚度',
    symbol: 'C',
    aliases: ['相对刚度', '相对刚度垫片', 'C_b', 'C_m'],
    short: '螺栓刚度在螺栓与被连接件总刚度中所占的比例。',
    detail:
      '工作载荷只有一部分加到螺栓上，比例为 C_b / (C_b + C_m)。金属垫片或无垫片时，这个比例常取 0.2～0.3。垫片越软，螺栓分担的工作载荷越大。',
    example: '金属垫片取 C = 0.25 时，工作载荷 4200 N 中约有 1050 N 加到螺栓总拉力里。',
  },
  {
    id: 'tightening-torque',
    name: '拧紧力矩',
    symbol: 'T',
    aliases: ['拧紧力矩'],
    short: '把螺栓拧到所需预紧力时，扳手需要施加的力矩。',
    detail:
      '教材给出估算公式 T ≈ 0.2 F_0 d，其中 F_0 为 N，d 为 mm，T 为 N·m。它用于选择扳手或设定拧紧工具，不是强度校核本身。',
    example: 'F_0 = 4830 N、d = 12 mm 时，T ≈ 11.6 N·m。',
  },
  {
    id: 'kf',
    name: '可靠性系数',
    symbol: 'K_f',
    aliases: ['可靠性系数', 'K_f'],
    short: '受横向载荷时，为防止接合面滑动而附加的安全裕度。',
    detail:
      '普通螺栓靠预紧后的摩擦力承受横向载荷。为了可靠，要求 F_0 ≥ K_f F_R / (μ m z)。K_f 通常取 1.1～1.3。',
    example: 'F_R = 1800 N、K_f = 1.2、μ = 0.15、m = 1、z = 4 时，所需预紧力为 3600 N。',
  },
  {
    id: 'friction-coeff',
    name: '摩擦系数',
    symbol: 'μ',
    aliases: ['摩擦系数', 'μ'],
    short: '两个接触表面之间摩擦力与正压力的比值。',
    detail:
      '螺栓防滑计算用接合面摩擦系数 μ。钢对钢干燥表面常取 0.15 左右。表面有油、锈或涂层时，μ 会变化，必须按实际工况选取。',
    example: 'μ 从 0.15 降到 0.10 时，同样横向载荷所需的预紧力增大到原来的 1.5 倍。',
  },
  {
    id: 'pitch-diameter-screw',
    name: '中径',
    symbol: 'd_2',
    aliases: ['公称直径', '中径', '小径', '底径'],
    contextAliases: { screw: ['d0', 'd_0', 'd2', 'd_2', 'd3', 'd_3'] },
    short: '螺纹或丝杠计算中最常用的直径。中径用于升角和力矩，小径或底径用于强度和稳定。',
    detail:
      '普通螺纹和梯形螺纹都有大径、中径和小径。螺旋升角按中径计算；螺杆强度和压杆稳定常按小径或底径计算。滚珠丝杠则常用公称直径 d₀ 和底径 d₂。',
    example: 'Tr32×6 的大径 32 mm、中径 29 mm、小径 25 mm。',
  },
  {
    id: 'allowable',
    name: '许用应力',
    symbol: '[σ]',
    aliases: ['许用应力', '[σ]'],
    short: '设计时允许零件达到的最大应力，等于极限应力除以安全系数。',
    detail:
      '强度校核的基本形式是：工作应力 ≤ 许用应力。许用应力已经包含了安全储备。不同失效形式对应不同许用应力，例如许用接触应力、许用弯曲应力和螺栓许用拉应力。',
    example: '工作应力 90 MPa、许用应力 427 MPa 时，强度合格且裕度较大。',
  },
  {
    id: 'power',
    name: '功率',
    symbol: 'P',
    aliases: ['驱动功率', '功率'],
    short: '单位时间传递的功。齿轮和丝杠计算里，功率通常以千瓦计。',
    detail:
      '功率 P 和转速 n 一起决定转矩：T = 9.55×10^6 P / n。功率不变时，转速越低，转矩越大，零件受力也越大。丝杠的驱动功率则由驱动力矩和转速反算。',
    example: 'P = 5.5 kW、n = 960 r/min 时，小齿轮转矩约为 54.7 N·m。',
  },
  {
    id: 'speed',
    name: '转速',
    symbol: 'n',
    aliases: ['工作转速', '转速'],
    contextAliases: { gear: ['n1', 'n_1'], screw: ['n1', 'n_1'] },
    short: '零件每分钟转过的圈数，单位是 r/min。',
    detail:
      '转速越高，同样功率下转矩越小，但齿轮动载、丝杠临界转速和寿命小时数都会变化。滚珠丝杠的工作转速应低于临界转速的 0.8 倍。',
    example: '电动机转速 960 r/min，表示每分钟转 960 圈。',
  },
  {
    id: 'helix-factor',
    name: '螺旋角系数',
    symbol: 'Z_β',
    aliases: ['螺旋角系数', 'Z_β', 'Y_β', 'Z_beta', 'Y_beta'],
    short: '斜齿轮因螺旋角带来的接触强度或弯曲强度修正系数。直齿轮取 1。',
    detail:
      '斜齿轮接触线倾斜，接触强度用 Z_β 修正，弯曲强度用 Y_β 修正。螺旋角增大时，这两个系数通常小于 1，表示同样尺寸下斜齿轮更有利。直齿轮和直齿锥齿轮取 1。',
    example: 'β = 12° 的斜齿轮，Z_β 约为 0.99，σ_H 会比同样参数的直齿轮略低。',
  },
  {
    id: 'calc-load',
    name: '计算载荷',
    symbol: 'F_c',
    aliases: ['计算轴向载荷', '轴向工作载荷', '横向工作载荷', '计算载荷', 'F_c', 'F_R,c', 'F_R'],
    short: '名义载荷乘以工况系数后，真正拿去校核的载荷。',
    detail:
      '工作机给出的力是名义载荷。考虑启动和冲击后，计算载荷 F_c = K_A F。丝杠寿命、螺栓强度和横向防滑都应按计算载荷，而不是只按名义力。',
    example: '名义轴向力 2000 N、K_A = 1.25 时，计算载荷为 2500 N。',
  },
  {
    id: 'screw-pitch',
    name: '螺距',
    symbol: 'P',
    aliases: ['基本牙高', '螺距', 'H1', 'H_1'],
    short: '相邻两牙对应点之间的轴向距离。梯形螺纹的牙高也由螺距决定。',
    detail:
      '单线螺纹的导程等于螺距。梯形螺纹中径 d₂ = d − 0.5P，基本牙高 H₁ = 0.5P。螺距越大，同样直径下螺旋升角越大。',
    example: 'Tr32×6 的螺距 P = 6 mm，中径 d₂ = 29 mm。',
  },
  {
    id: 'joint-faces',
    name: '接合面数',
    symbol: 'm',
    aliases: ['接合面数'],
    short: '被连接件之间靠摩擦传力的接触面数目。',
    detail:
      '受横向载荷的普通螺栓靠接合面摩擦力防滑。接合面数 m 越多，同样预紧力能提供的摩擦力越大。两块板搭接时通常 m = 1。',
    example: '两块钢板用螺栓搭接，接合面数 m = 1。若做成双剪夹板连接，m = 2。',
  },
  {
    id: 'bolt-count',
    name: '螺栓数目',
    symbol: 'z',
    aliases: ['螺栓数目'],
    short: '同一连接中共同承受载荷的螺栓个数。',
    detail:
      '螺栓数目增加后，每个螺栓分担的工作载荷减小。横向载荷计算里，总摩擦力与螺栓数目 z 成正比。布置时应使各螺栓受力尽量均匀。',
    example: '4 个螺栓共同承受 1800 N 横向力时，平均每个螺栓分担 450 N。',
  },
  {
    id: 'addendum-coeff',
    name: '齿顶高系数',
    symbol: 'h_a*',
    aliases: ['顶隙系数', '齿顶高系数', 'ha*', 'h_a*', 'c*', 'c_star'],
    short: '决定齿顶高和齿根高的标准系数。正常齿制通常 h_a* = 1，c* = 0.25。',
    detail:
      '齿顶高 h_a = h_a* m，齿根高 h_f = (h_a* + c*) m。这两个系数决定齿顶圆、齿根圆和最少齿数。短齿制的齿顶高系数小于 1。',
    example: 'm = 3 mm、h_a* = 1、c* = 0.25 时，齿顶高 3 mm，齿根高 3.75 mm。',
  },
]

const SUBSCRIPT: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  ₐ: 'a',
  ₑ: 'e',
  ₕ: 'h',
  ᵢ: 'i',
  ⱼ: 'j',
  ₖ: 'k',
  ₗ: 'l',
  ₘ: 'm',
  ₙ: 'n',
  ₒ: 'o',
  ₚ: 'p',
  ᵣ: 'r',
  ₛ: 's',
  ₜ: 't',
  ᵤ: 'u',
  ᵥ: 'v',
  ₓ: 'x',
}

function normalizeAlias(alias: string): string {
  return [...alias].map((ch) => SUBSCRIPT[ch] ?? ch).join('')
}

const aliasCache = new Map<GlossaryContext, { alias: string; term: GlossaryTerm }[]>()

export function glossaryTerm(id: string): GlossaryTerm | undefined {
  return GLOSSARY.find((term) => term.id === id)
}

export function glossaryAliases(context: GlossaryContext = 'any'): { alias: string; term: GlossaryTerm }[] {
  const cached = aliasCache.get(context)
  if (cached) return cached
  const aliases = GLOSSARY.flatMap((term) => {
    const extra = context === 'any' ? [] : (term.contextAliases?.[context] ?? [])
    return [...term.aliases, ...extra].map((alias) => ({ alias: normalizeAlias(alias), term }))
  }).sort((a, b) => b.alias.length - a.alias.length || a.alias.localeCompare(b.alias))
  aliasCache.set(context, aliases)
  return aliases
}
