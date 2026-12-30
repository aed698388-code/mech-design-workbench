export function polar(cx: number, cy: number, r: number, a: number): [number, number] {
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}

export function gearOutlinePath(
  cx: number,
  cy: number,
  z: number,
  module: number,
  rotDeg: number,
  scale: number,
): string {
  const teeth = Math.max(8, Math.round(z))
  const rp = ((module * z) / 2) * scale
  const ra = rp + module * scale
  const rf = Math.max(rp - 1.25 * module * scale, module * scale * 1.2)
  const pitch = (2 * Math.PI) / teeth
  const rot = (rotDeg * Math.PI) / 180
  const cmds: string[] = []

  for (let i = 0; i < teeth; i += 1) {
    const c = rot + i * pitch
    const aRoot0 = c - pitch * 0.5
    const aFlank0 = c - pitch * 0.28
    const aTip0 = c - pitch * 0.16
    const aTip1 = c + pitch * 0.16
    const aFlank1 = c + pitch * 0.28
    const aRoot1 = c + pitch * 0.5
    const p0 = polar(cx, cy, rf, aRoot0)
    const p1 = polar(cx, cy, rf, aFlank0)
    const p2 = polar(cx, cy, ra, aTip0)
    const p3 = polar(cx, cy, ra, aTip1)
    const p4 = polar(cx, cy, rf, aFlank1)
    const p5 = polar(cx, cy, rf, aRoot1)
    if (i === 0) cmds.push(`M ${p0[0].toFixed(2)} ${p0[1].toFixed(2)}`)
    else cmds.push(`L ${p0[0].toFixed(2)} ${p0[1].toFixed(2)}`)
    cmds.push(`L ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`)
    cmds.push(`L ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`)
    cmds.push(`A ${ra.toFixed(2)} ${ra.toFixed(2)} 0 0 1 ${p3[0].toFixed(2)} ${p3[1].toFixed(2)}`)
    cmds.push(`L ${p4[0].toFixed(2)} ${p4[1].toFixed(2)}`)
    cmds.push(`L ${p5[0].toFixed(2)} ${p5[1].toFixed(2)}`)
    cmds.push(`A ${rf.toFixed(2)} ${rf.toFixed(2)} 0 0 1 ${polar(cx, cy, rf, aRoot0 + pitch)[0].toFixed(2)} ${polar(cx, cy, rf, aRoot0 + pitch)[1].toFixed(2)}`)
  }
  cmds.push('Z')
  return cmds.join(' ')
}

export function circlePath(cx: number, cy: number, r: number): string {
  return `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0`
}
