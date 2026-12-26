// Coordinates in the exam plots are data coordinates, with x₂ increasing upwards.
const blue = '#2563eb', orange = '#ea580c', red = '#e11d48', green = '#059669'
const ink = '#1e293b', grid = '#e2e8f0'
type Point = [number, number]

function svg(w: number, h: number, alt: string, body: string) {
  return `<svg viewBox="0 0 ${w} ${h}" class="exam-fig-svg" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${w}" height="${h}" fill="#ffffff"/>
    <g font-family="Arial, sans-serif" font-size="14" fill="${ink}" text-anchor="middle">${body}</g>
  </svg>`
}

function label(x: number, y: number, value: string | number, color = ink) {
  return `<text x="${x}" y="${y}" fill="${color}">${value}</text>`
}

function line(d: string, color = ink, width = 2) {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`
}

function marker(x: number, y: number, kind: 'dot' | 'cross' | 'ring', color: string) {
  if (kind === 'cross') return line(`M${x-5} ${y-5}l10 10m-10 0l10 -10`, color, 2.6)
  return `<circle cx="${x}" cy="${y}" r="5" fill="${kind === 'dot' ? color : '#ffffff'}" stroke="${color}" stroke-width="2"/>`
}

function axes(left: number, top: number, scale: number, [xmin,xmax]: Point, [ymin,ymax]: Point, step: number, xName = 'x₁', yName = 'x₂') {
  const x = (v: number) => left + (v-xmin)*scale
  const y = (v: number) => top + (ymax-v)*scale
  const right = x(xmax), bottom = y(ymin)
  let frame = ''
  for (let v=xmin; v<=xmax; v+=step) {
    frame += line(`M${x(v)} ${top}V${bottom}`, grid, 1) + label(x(v), bottom+21, v)
  }
  for (let v=ymin; v<=ymax; v+=step) {
    frame += line(`M${left} ${y(v)}H${right}`, grid, 1) + label(left-23, y(v)+5, v)
  }
  frame += line(`M${left} ${top}V${bottom}H${right}`, ink, 1.5)
  frame += label(right+24, bottom+5, xName) + label(left, top-14, yName)
  const points = (data: Point[], kind: 'dot' | 'cross' | 'ring', color: string) =>
    data.map(([a,b]) => marker(x(a),y(b),kind,color)).join('')
  return { x, y, frame, points }
}

function loo() {
  const {x,y,frame,points} = axes(48,53,64,[0,6],[0,4],0.5)
  const data: Point[] = [[1,1],[2,0.5],[1,2.5],[3,3.5],[5.5,3.5],[5.5,2.5]]
  return svg(478,346,'Six observations A to F. Blue dots denote class 1 and orange crosses denote class 2.',
    frame + marker(164,22,'dot',blue) + label(205,27,'Class 1') +
    marker(271,22,'cross',orange) + label(312,27,'Class 2') +
    points(data.slice(0,3),'dot',blue) + points(data.slice(3),'cross',orange) +
    data.map(([a,b],i) => label(x(a)+13,y(b)-9,'ABCDEF'[i])).join(''))
}

function balls(example: boolean) {
  const {x,y,frame} = axes(55,50,118,[-1,1],[-1,1],0.5)
  const alt = example ? 'Candidate a lies on both unit boundaries. Candidate b is inside the circle and outside the diamond.' :
    'The Manhattan unit ball is contained in the Euclidean unit ball.'
  return svg(445,325,alt,frame +
    `<circle cx="173" cy="168" r="118" fill="${blue}" fill-opacity=".07" stroke="${blue}" stroke-width="2.4"/>
     <path d="M173 50L291 168L173 286L55 168Z" fill="${green}" fill-opacity=".1" stroke="${green}" stroke-width="2.4"/>` +
    line('M55 168H291M173 50V286','#64748b',1) + marker(173,168,'dot',ink) +
    label(371,90,'L₂ unit circle',blue) + label(371,117,'L₁ diamond',green) +
    (example ? label(155,156,'y') + marker(x(0),y(-1),'dot',orange) + marker(x(0.5),y(-0.65),'dot',red) +
      label(372,201,'a = (0, −1)',orange) + label(372,228,'b = (0.5, −0.65)',red) +
      label(188,281,'a',orange) + label(247,244,'b',red) : label(372,194,'B₁(1) ⊂ B₂(1)')))
}

function exam2025() {
  const {x,y,frame,points} = axes(50,55,56,[1,7],[1,7],0.5)
  return svg(432,430,'Two classes with one horizontal split and two vertical branches.',
    frame + marker(136,22,'cross',orange) + label(176,27,'Class 0') +
    marker(248,22,'dot',blue) + label(288,27,'Class 1') +
    line(`M${x(1)} ${y(3.5)}H${x(7)}M${x(4.5)} ${y(7)}V${y(3.5)}M${x(5.5)} ${y(3.5)}V${y(1)}`) +
    points([[2,2],[3,2],[2,3],[5,3],[4,5]],'cross',orange) +
    points([[3,5],[4,4],[6,6],[6,4],[6,2]],'dot',blue))
}

function node(cx: number, cy: number, width: number, name: string, color = blue) {
  return `<rect x="${cx-width/2}" y="${cy-17}" width="${width}" height="34" rx="7" fill="#ffffff" stroke="${color}" stroke-width="1.6"/>` +
    label(cx,cy+5,name)
}

function games() {
  return svg(400,180,'Split on x3. Skill predicts W and chance predicts L. Counts are wins and losses.',
    line('M200 33L100 138M200 33L300 138') + node(200,33,74,'x₃') +
    label(118,79,'S (skill)') + label(291,79,'C (chance)') +
    node(100,138,148,'(3, 2) → W',green) + node(300,138,148,'(1, 4) → L',orange))
}

function gini() {
  const {frame,points} = axes(42,48,36,[-4,5],[0,5],1)
  return svg(632,270,'Ten observations and a tree testing x1 ≤ 0. True predicts 0 and false predicts 1.',
    frame + marker(130,20,'ring',blue) + label(170,25,'Class 0') +
    marker(227,20,'cross',orange) + label(267,25,'Class 1') +
    points([[-3,1],[-3,3],[-2,3],[-1,2]],'ring',blue) +
    points([[-2,4],[-1,4],[1,4],[1,1],[3,1],[4,3]],'cross',orange) +
    line('M512 68L444 195M512 68L580 195') + node(512,68,104,'x₁ ≤ 0') +
    label(449,127,'True') + label(576,127,'False') +
    node(444,195,58,'0') + node(580,195,58,'1',orange))
}

function pruning() {
  const {frame,points} = axes(100,343,240,[0,1.5],[1,2],0.25)
  const levels = [[280,44,145,119,415,119],[145,119,76,200,210,200],[415,119,350,200,484,200]]
  const tree = levels.map(([x,y,l,ly,r,ry],i) =>
    line(`M${l} ${ly}L${x} ${y}L${r} ${ry}`) +
    label((x+l)/2-23,(y+ly)/2-5,'True') + label((x+r)/2+24,(y+ry)/2-5,'False') +
    node(x,y,132,['(1) x₁ > 0.5','(2) x₂ > 1.5','(3) x₁ > 0.1'][i])).join('')
  const leaves = ['L₁  (9, 12)','L₂  (7, 6)','L₃  (8, 9)','L₄  (10, 8)']
  return svg(560,625,'Training tree with class counts at four leaves and a separate six-point validation set.',
    tree + leaves.map((v,i) => node([76,210,350,484][i],200,118,v,'#64748b')).join('') +
    label(280,244,'Training counts (C₀, C₁)') + line('M25 265H535',grid) +
    label(180,302,'Validation data') + marker(289,297,'dot',blue) + label(322,302,'y = 0') +
    marker(384,297,'cross',orange) + label(417,302,'y = 1') +
    frame + points([[0,1.5],[0.25,1.5],[1,1]],'dot',blue) +
    points([[1,2],[1.5,2],[1.5,1]],'cross',orange))
}

// Marker centers in the 120 by 120 drawing space of fig-ex02-stump.
// The solution sheet gives a raster staircase, so the corners are read from the image.
function depthThree() {
  const dots: Point[] = [
    [51.3,36.3], [6.2,81.5], [26.3,76.9], [49.1,56], [51.5,40.1], [28.3,19.3],
    [9.1,41.7], [51.3,53.8], [21.3,92.8], [92.7,9.5], [40.1,39.4], [24.5,19.3],
    [16.8,68.7], [80.4,24], [8.1,33.1], [36.5,28.9], [17.3,65.8], [8.3,40.8],
    [29,85.5], [69.9,38.6], [17.2,69.5], [11.6,56.3], [21.2,26.9], [35.3,17.4],
    [52.5,9.9], [18.6,11.6], [54.8,51.7], [6.5,47.5], [41.5,57.2], [7.9,13.7],
    [80.9,6.4], [13.3,32.5], [87.7,14.4], [9.2,87.6], [65.9,23.2], [19.6,84.1],
    [69.5,9.4], [12.6,101.1], [11,102.6], [30.6,37.1], [13.9,9.6], [33.4,33.8],
    [27.3,51.4], [32.1,60.8], [73.2,24.6], [13.7,61.7], [40.5,7.3], [65.7,33.6],
    [13.3,74.2], [34.3,27.2], [27.1,45.1], [62.9,14.2], [85.6,30.7], [104.3,13.5],
    [7.7,88.9], [72.9,11.6], [48.3,61.7], [48.9,10.1], [20.8,59.6], [8.5,11.7],
    [25.2,78.3], [20.3,26.7], [43.4,12.6], [69.1,19.2], [97.5,16.3], [55.9,55.2],
    [59.2,49.5], [7.8,50.1], [53.1,26.9], [40.2,17.7], [12,68.8], [79.6,14.9],
    [6.2,8.6], [46.9,8.9], [71.6,24.6], [68.3,46.3], [37,50.8], [87.3,21.4],
    [47.5,69.8], [27.6,68.1], [43.3,28], [101.3,16.5], [33.4,21.8], [63.2,27.5],
    [68.1,35], [62.3,30.9], [93.9,19.6], [23.6,63.8], [27,60.2], [33,22.1],
    [51.1,47.6], [22.7,47], [65,43.5], [21.8,33], [30.2,58.1], [41.2,19.8],
    [99.9,11.5], [95.5,21.9], [16.8,43.8], [90.8,7.1], [23.5,33.6], [9.4,74.6],
    [53.9,51.4], [12.3,59.3], [29.1,27.9], [70.3,23], [47.4,33.2], [61.4,55.7],
    [9.7,37.5], [56.4,11.8], [30.1,85.4], [15,67.9], [17.9,45.7], [8.1,107],
    [9.2,32.6], [48.9,33.5], [92.2,15.3], [26.4,46.9], [104.1,7.2], [19.1,26.4],
    [22,85.7], [53,58.8], [83.7,17.9], [9.1,57.8], [41.4,21.3], [66.6,39.6],
    [55.1,46.3], [62.1,15.1], [46.3,13.5]
  ]
  const squares: Point[] = [
    [22,104.3], [15.4,110], [109.7,56.6], [81,80.1], [113.1,33.3], [104.4,82.5],
    [37.3,100.2], [59.3,108.5], [68.2,98.4], [81.2,69.5], [77.9,58.6], [108.3,50.8],
    [103.8,99.4], [49.2,96.4], [106.5,76.6], [87.3,35.7], [101.7,46.8], [87.4,76.5],
    [77.9,47], [50.3,88.6], [103.8,52.2], [102,75.6], [104.4,46.8], [24.8,99.4],
    [107,38.9], [83.1,100.8], [99.2,56], [66.8,112.2], [92.7,89], [93.4,72.3],
    [99.5,33.5], [66.3,99.5], [66.7,112.9], [67.6,92.3], [111.1,22.7], [23.1,112.2],
    [71.7,52.7], [68.9,73.1], [78.5,85.6], [74.3,91.5], [87.6,107], [34.6,107.1],
    [108.9,54], [105.2,44.9], [71.5,54.8], [25,100.6], [95.6,112.6], [92.5,83.3],
    [68.6,94.3], [91.4,48.1], [87.8,38.8], [99.6,79.3], [78.7,65.5], [49.6,79.9],
    [73.4,67.7], [111.5,40.9], [77.8,85], [67.7,63.9], [43.2,106.9], [47,105.6],
    [112.4,94.6], [80.6,52.7], [43.5,89.9], [70.2,80.5], [34,102.2], [84.9,91.7],
    [31.4,103.2], [61.9,62.6], [91.1,111.8], [97.5,56], [82.2,48.3], [92.6,110.5],
    [89.4,35.1], [74.5,76.9], [92.3,66], [38.6,98.8], [103.6,55.7], [111.6,45.4],
    [113.6,55.2], [63.1,99.6], [44.6,111.4], [99.4,39.3], [80.9,93.8], [113.2,92.2],
    [87.3,64.8], [38.3,111.3], [109.9,27.3], [93,38.9], [89,77.2], [97.6,67.9],
    [95.3,46.5], [21.7,105.8], [55.7,102], [93,70.7], [104,110.2], [89.8,100.7],
    [73,113.1], [64.4,113.9], [109,16.3], [104.5,70.9], [33.2,95.5], [94.7,80.7],
    [112.4,85.4], [63.9,80.2], [104.6,74.6], [107.7,110.9], [37.5,113.2], [68.5,80.6],
    [52.3,87.5], [107.5,22.9], [105.7,89.6]
  ]
  const ticks = Array.from({length:6}, (_,i) =>
    line(`M${48+60*i} 32v300M48 ${32+60*i}h300`,grid,1) +
    label(48+60*i,353,i/5) + label(26,337-60*i,i/5)).join('')
  return svg(396,370,'Depth-three tree with a staircase boundary and the original dashed diagonal.',
    ticks + label(48,20,'x₂') + label(375,337,'x₁') +
    `<g transform="translate(48 32) scale(2.5)">
      <rect width="120" height="120" fill="${red}" fill-opacity=".16"/>
      <path d="M0 0H105V31H66V85H22V120H0Z" fill="#ffffff"/>
      <path d="M0 0H105V31H66V85H22V120H0Z" fill="${blue}" fill-opacity=".2"/>
      <path d="M0 120L120 0" stroke="${ink}" stroke-width=".7" stroke-dasharray="3 2"/>
      ${line('M0 0H120V120H0ZM105 0V31H66V85H22V120',ink,0.5)}
      ${dots.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${blue}"/>`).join('')}
      ${squares.map(([x,y]) => `<rect x="${x}" y="${y}" transform="translate(-1.3 -1.3)" width="2.6" height="2.6" fill="${red}"/>`).join('')}
    </g>`)
}

function losses() {
  const {x,y,frame} = axes(55,44,64,[-2,2],[0,4],1,'c − y','Loss')
  return svg(490,340,'Squared loss is a green parabola and absolute loss is a red V.',
    frame + line(`M${x(-2)} ${y(4)}Q${x(0)} ${y(-4)} ${x(2)} ${y(4)}`,green,3) +
    line(`M${x(-2)} ${y(2)}L${x(0)} ${y(0)}L${x(2)} ${y(2)}`,red,3) +
    label(408,99,'Squared loss',green) + label(408,124,'(c − y)²',green) +
    label(408,193,'Absolute loss',red) + label(408,218,'|c − y|',red))
}

// Clip the plot to the half-plane nearer to the site than to each competitor.
function voronoiCell(site: Point, sites: Point[]) {
  let polygon: Point[] = [[0,0],[292,0],[292,186],[0,186]]
  for (const other of sites) {
    if (other === site) continue
    const [a,b] = site, [c,d] = other
    const side = ([x,y]: Point) => (x-(a+c)/2)*(c-a) + (y-(b+d)/2)*(d-b)
    const clipped: Point[] = []
    polygon.forEach((p,i) => {
      const q = polygon[(i+1) % polygon.length]
      const u = side(p), v = side(q)
      if (u <= 0) clipped.push(p)
      if ((u <= 0) !== (v <= 0)) {
        const t = u/(u-v)
        clipped.push([p[0]+t*(q[0]-p[0]), p[1]+t*(q[1]-p[1])])
      }
    })
    polygon = clipped
  }
  return polygon.map(p => p.join(',')).join(' ')
}

function teachVoronoi() {
  const dots: Point[] = [[32,38],[103,29],[177,35],[46,103],[169,102],[110,153],[33,157],[186,163]]
  const noise: Point = [115,95]
  const crosses: Point[] = [noise,[244,24],[220,78],[268,104],[240,152]]
  const sites = [...dots,...crosses]
  const [x,y] = [126,105]
  const distances = sites.map(([a,b]) => Math.hypot(a-x,b-y)).sort((a,b) => a-b)
  const radius = (distances[2]+distances[3])/2
  const cells = sites.map(p => {
    const fill = p === noise ? '#fecdd3' : dots.includes(p) ? '#eff6ff' : '#fff1f2'
    return `<polygon points="${voronoiCell(p,sites)}" fill="${fill}" stroke="#94a3b8" stroke-width="1"/>`
  }).join('')
  const vote = `<rect width="292" height="186" fill="white" stroke="${grid}"/>
    <circle cx="${x}" cy="${y}" r="${radius}" fill="#eff6ff" stroke="${blue}" stroke-width="2" stroke-dasharray="6 4"/>`
  const samples = dots.map(([a,b]) => marker(a,b,'dot',blue)).join('') +
    crosses.map(([a,b]) => marker(a,b,'cross',red)).join('') +
    marker(x,y,'ring','#000') + label(x+9,y+13,'x','#000')
  return svg(640,270,'Blue dots are Class 1 and red crosses are Class 2. The nearest point is red, but two of the three closest are blue.',
    label(160,25,'1-NN (Voronoi cells)') + label(480,25,'3-NN (majority vote)') +
    `<g transform="translate(14 40)">${cells}${samples}</g>
     <g transform="translate(334 40)">${vote}${samples}</g>` +
    label(160,252,'1-NN predicts Red (noise island)',red) + label(480,252,'3-NN: 2 Blue vs 1 Red → Blue',blue))
}

function highlightedNode(cx: number, cy: number, width: number, name: string) {
  return `<rect x="${cx-width/2}" y="${cy-17}" width="${width}" height="34" rx="7" fill="#dbeafe" stroke="${blue}" stroke-width="1.6"/>` +
    label(cx,cy+5,name,blue)
}

function teachPartition() {
  const path = 'M98 32L176 103L253 174L147 245'
  const tree = line('M42 103L98 32M77 174L176 103M253 174L292 245','#94a3b8') +
    line(path,'#bfdbfe',9) + line(path,blue) +
    label(43,66,'True') + label(164,66,'False',blue) +
    label(98,136,'True') + label(241,136,'False',blue) +
    label(171,208,'True',blue) + label(302,208,'False') +
    highlightedNode(98,32,84,'x₂ ≤ 3') + node(42,103,52,'…',ink) +
    highlightedNode(176,103,96,'x₁ ≤ 7.8') + node(77,174,112,'(2, 3, 112)',ink) +
    highlightedNode(253,174,96,'x₂ ≤ 3.9') + highlightedNode(147,245,164,'(4, 0, 1) → Class 1') +
    node(292,245,100,'(0, 24, 1)',ink)
  const {frame,x,y} = axes(383,58,26,[0,10],[0,6],2)
  const region = `<rect x="${x(7.8)}" y="${y(3.9)}" width="${x(10)-x(7.8)}" height="${y(3)-y(3.9)}" fill="#bfdbfe"/>`
  const splits = line(`M${x(0)} ${y(3)}H${x(10)}M${x(7.8)} ${y(6)}V${y(3)}M${x(7.8)} ${y(3.9)}H${x(10)}`)
  return svg(680,280,'False, False, True leads to Class 1 for x = (8.5, 3.5) in the shaded region.',
    tree + line('M351 20V260',grid,1) + frame + region + splits +
    label(x(7.8),45,'x₁ = 7.8') + label(418,y(3)+18,'x₂ = 3') + label(615,y(3.9)-9,'x₂ = 3.9') +
    label(477,95,'x = (8.5, 3.5)',blue) + line(`M516 101L${x(8.5)} ${y(3.5)}`,blue,1.5) +
    marker(x(8.5),y(3.5),'dot',blue) + label(633,130,'R',blue) +
    label(513,262,'R = {x₁ > 7.8,  3 &lt; x₂ ≤ 3.9}',blue))
}

function teachQuadrants() {
  const {frame,x,y} = axes(135,68,29,[0,10],[0,6],1)
  const cluster = (a: number, b: number, name: string, color: string) =>
    marker(x(a),y(b),'dot',color) + label(x(a),y(b)+21,name,color)
  return svg(560,280,'Both first splits leave green in the majority on both sides, giving zero misclassification gain.',
    label(280,21,'Parent: (160 green, 40 red), i<tspan dy="3" font-size="10">E</tspan><tspan dy="-3"> = 40/200</tspan>') +
    label(280,42,'x₁ ≤ 5 or x₂ ≤ 3 → (100, 0) &amp; (60, 40), Δi<tspan dy="3" font-size="10">E</tspan><tspan dy="-3"> = 0</tspan>',blue) +
    frame + `<g stroke-dasharray="6 5">${line(`M${x(5)} ${y(6)}V${y(0)}M${x(0)} ${y(3)}H${x(10)}`,blue)}</g>` +
    cluster(2,5,'40 green',green) + cluster(8,5,'60 green',green) +
    cluster(2,1,'60 green',green) + cluster(8,1,'40 red',red))
}

function teachPruning() {
  return svg(640,260,'Pooling the training counts at t gives Class 1. Both trees make one validation error, so prune.',
    label(151,24,'Original Tree T') + label(495,24,'Pruned Tree T ∖ Tₜ') +
    line('M116 113L181 59L246 113M79 174L116 113L225 174M451 113L503 59L581 113') +
    node(181,59,72,'Root',ink) + highlightedNode(116,113,46,'t') + node(246,113,64,'Leaf',ink) +
    node(79,174,142,'(9, 12) → Class 1',ink) + node(225,174,136,'(7, 6) → Class 0',ink) +
    label(151,213,'train counts (C0, C1)') +
    label(329,91,'Prune Tₜ',blue) + line('M293 113H365L355 104M365 113L355 122',blue,3) +
    node(503,59,72,'Root',ink) + highlightedNode(451,113,128,'t → Class 1') + node(581,113,64,'Leaf',ink) +
    label(501,179,'Pooled train: (16, 18) → Class 1',blue) +
    line('M20 226H620',grid,1) +
    label(320,248,'Score on validation set D<tspan dy="3" font-size="10">V</tspan><tspan dy="-3"> (4 pts): 1 error before vs 1 error after → prune</tspan>'))
}

export const FIGURES_CH01: Record<string, string> = {
  'fig-teach-knn-voronoi': teachVoronoi(),
  'fig-teach-dt-partition': teachPartition(),
  'fig-teach-dt-quadrants': teachQuadrants(),
  'fig-teach-dt-pruning': teachPruning(),
  'fig-ex02-loo': loo(),
  'fig-ex02-balls': balls(false),
  'fig-ex02-depth3': depthThree(),
  'fig-ex02-games': games(),
  'fig-ex02-order': balls(true),
  'fig-e25-dt': exam2025(),
  'fig-r23-pruning': pruning(),
  'fig-r22-gini': gini(),
  'fig-bishop-loss': losses(),
}
