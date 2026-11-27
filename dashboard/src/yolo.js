const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

function iou(a, b) {
  const width = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]))
  const height = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
  const area = width * height
  const union = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - area
  return union ? area / union : 0
}

export function decode(output, frame, config) {
  const { data, dims } = output
  const count = dims[2]
  if (dims.length !== 3 || dims[1] !== config.labels.length + 4) {
    throw new Error('Model chiqish shakli mos kelmadi.')
  }
  const candidates = []
  for (let index = 0; index < count; index++) {
    let confidence = 0.05
    let classId = -1
    for (let label = 0; label < config.labels.length; label++) {
      const score = data[(label + 4) * count + index]
      if (score > confidence) {
        confidence = score
        classId = label
      }
    }
    if (classId < 0) continue
    const x = data[index]
    const y = data[count + index]
    const width = data[2 * count + index]
    const height = data[3 * count + index]
    candidates.push({
      classId, confidence,
      box: [x - width / 2, y - height / 2, x + width / 2, y + height / 2],
    })
  }
  candidates.sort((a, b) => b.confidence - a.confidence)

  const picked = []
  for (const result of candidates.slice(0, 3000)) {
    if (picked.some((other) => result.classId === other.classId && iou(result.box, other.box) > config.iou)) continue
    picked.push(result)
    if (picked.length === 300) break
  }

  return picked.map(({ classId, confidence, box }) => {
    const normalizeX = (value) => clamp((value - frame.left) / (frame.ratio * frame.width), 0, 1)
    const normalizeY = (value) => clamp((value - frame.top) / (frame.ratio * frame.height), 0, 1)
    return {
      classId, confidence, label: config.labels[classId],
      box: [normalizeX(box[0]), normalizeY(box[1]), normalizeX(box[2]), normalizeY(box[3])],
    }
  }).filter(({ box }) => box[2] > box[0] && box[3] > box[1])
}
