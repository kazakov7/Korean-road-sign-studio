import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import * as THREE from 'three'

function signTexture(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d'))
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function makeRoad() {
  const road = new THREE.Group()
  const materials = {
    platform: new THREE.MeshStandardMaterial({ color: '#182538', roughness: 0.72, metalness: 0.22 }),
    side: new THREE.MeshStandardMaterial({ color: '#132033', metalness: 0.4, roughness: 0.48 }),
    road: new THREE.MeshStandardMaterial({ color: '#273245', roughness: 0.92 }),
    walk: new THREE.MeshStandardMaterial({ color: '#405068', roughness: 0.79 }),
    steel: new THREE.MeshStandardMaterial({ color: '#637f9a', roughness: 0.34, metalness: 0.75 }),
    tower: new THREE.MeshStandardMaterial({ color: '#283a55', roughness: 0.54, metalness: 0.45 }),
    lane: new THREE.MeshBasicMaterial({ color: '#c9d9e5' }),
    lime: new THREE.MeshBasicMaterial({ color: '#c6f786' }),
    blue: new THREE.MeshBasicMaterial({ color: '#6c9ce8' }),
  }
  function box(width, height, depth, x, y, z, material, parent = road) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }

  box(10.4, 0.35, 11.3, 0, -0.38, 0, materials.platform)
  box(10.65, 0.08, 11.55, 0, -0.60, 0, materials.side)
  box(7.2, 0.10, 11.28, 0, -0.12, 0, materials.road)
  box(1.55, 0.12, 11.28, -4.34, -0.13, 0, materials.walk)
  box(1.55, 0.12, 11.28, 4.34, -0.13, 0, materials.walk)
  box(10.45, 0.016, 0.026, 0, -0.45, 5.675, materials.blue)
  box(10.3, 0.013, 0.03, 0, -0.17, 5.593, materials.blue)
  box(0.018, 0.018, 11.25, 5.19, -0.45, 0, materials.blue)

  for (const x of [-3.48, 3.48]) {
    box(0.045, 0.012, 11.05, x, -0.064, 0, materials.lane)
    box(0.07, 0.045, 11.2, x, 0.14, 0, materials.steel)
    for (let z = -5; z <= 5; z += 1.25) box(0.06, 0.24, 0.065, x, 0.01, z, materials.steel)
  }
  for (const x of [-1.75, 1.75]) {
    for (let z = -5; z <= 5; z += 1.56) box(0.052, 0.012, 0.66, x, -0.065, z, materials.lane)
  }
  for (const x of [-0.065, 0.065]) box(0.035, 0.010, 11.08, x, -0.063, 0, materials.lime)

  const towerSpecs = [
    [-4.53, -4.66, 2.8], [-3.9, -5.1, 1.65], [-4.63, -3.81, 1.5],
    [4.40, -4.70, 2.15], [4.72, -3.98, 1.4], [4.75, -5.27, 3.1],
  ]
  towerSpecs.forEach(([x, z, height], index) => {
    const tower = new THREE.Group()
    tower.position.set(x, -0.06, z)
    road.add(tower)
    box(0.60, height, 0.65, 0, height / 2, 0, materials.tower, tower)
    box(0.42, 0.15, 0.47, 0, height + 0.04, 0, materials.side, tower)
    for (let row = 0; row < Math.floor(height * 4); row++) {
      const y = 0.2 + row * 0.24
      for (const dx of [-0.16, 0.03, 0.2]) {
        if ((row + index + Math.round(dx * 10)) % 4 === 0) continue
        box(0.07, 0.055, 0.012, dx, y, 0.331, materials.blue, tower)
      }
      box(0.012, 0.06, 0.14, 0.308, y, 0.03, materials.blue, tower)
    }
  })

  for (const [x, z] of [[-4.05, 4.6], [4.2, 3.98], [-4.02, -0.9], [4.2, -2.29]]) {
    box(0.048, 2.3, 0.05, x, 1.08, z, materials.steel)
    const reach = x > 0 ? -0.23 : 0.23
    box(0.46, 0.045, 0.058, x + reach, 2.19, z, materials.steel)
    box(0.21, 0.025, 0.11, x + reach * 1.85, 2.16, z, materials.blue)
  }

  const car = new THREE.Group()
  const carPaint = new THREE.MeshStandardMaterial({ color: '#6796bd', metalness: 0.64, roughness: 0.30 })
  box(0.84, 0.28, 1.7, 0, 0.15, 0, carPaint, car)
  box(0.73, 0.22, 0.87, 0, 0.35, -0.03, materials.side, car)
  box(0.78, 0.045, 1.75, 0, 0.09, 0, materials.side, car)
  for (const x of [-0.27, 0.27]) {
    box(0.19, 0.048, 0.038, x, 0.19, 0.865, materials.lane, car)
    box(0.17, 0.045, 0.035, x, 0.19, -0.866, new THREE.MeshBasicMaterial({ color: '#ea6164' }), car)
  }
  car.position.set(-0.9, -0.04, 0.0)
  road.add(car)
  const secondCar = car.clone()
  secondCar.position.set(2.53, -0.04, -3.45)
  secondCar.rotation.y = Math.PI
  road.add(secondCar)

  const speed = new THREE.Group()
  speed.position.set(2.16, 0, 2.73)
  speed.rotation.y = 0.23
  road.add(speed)
  box(0.10, 2.7, 0.075, 0, 1.25, -0.07, materials.steel, speed)
  box(0.37, 0.09, 0.37, 0, -0.018, -0.07, materials.steel, speed)
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.105, 64), materials.steel)
  rim.rotation.x = Math.PI / 2
  rim.position.y = 2.91
  speed.add(rim)
  const speedMap = signTexture(512, 512, (ctx) => {
    ctx.fillStyle = '#d84147'
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = '#f6f7ee'
    ctx.beginPath()
    ctx.arc(256, 256, 208, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#141c29'
    ctx.font = 'bold 250px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('50', 256, 278)
  })
  const speedFace = new THREE.Mesh(new THREE.CircleGeometry(0.91, 72),
    new THREE.MeshBasicMaterial({ map: speedMap }))
  speedFace.position.set(0, 2.91, 0.055)
  speed.add(speedFace)

  const cornerLines = []
  for (const x of [-1.07, 1.07]) {
    for (const y of [1.86, 3.96]) {
      const dx = Math.sign(x) * 0.24
      const dy = Math.sign(y - 2.91) * 0.24
      cornerLines.push(x - dx, y, 0.18, x, y, 0.18, x, y, 0.18, x, y - dy, 0.18)
    }
  }
  const outline = new THREE.BufferGeometry()
  outline.setAttribute('position', new THREE.Float32BufferAttribute(cornerLines, 3))
  speed.add(new THREE.LineSegments(outline, new THREE.LineBasicMaterial({ color: '#c6f786' })))

  const guide = new THREE.Group()
  guide.position.set(-2.56, 0, -1.98)
  guide.rotation.y = 0.19
  road.add(guide)
  for (const x of [-0.93, 0.93]) box(0.076, 2.28, 0.08, x, 1.05, -0.07, materials.steel, guide)
  box(2.77, 1.28, 0.105, 0, 2.44, 0, materials.steel, guide)
  const directions = signTexture(870, 400, (ctx) => {
    ctx.fillStyle = '#174baa'
    ctx.fillRect(0, 0, 870, 400)
    ctx.strokeStyle = '#e3ecff'
    ctx.lineWidth = 10
    ctx.strokeRect(22, 22, 826, 356)
    ctx.fillStyle = '#f1f5ff'
    ctx.font = 'bold 98px Arial'
    ctx.fillText('서울', 77, 146)
    ctx.fillText('Seoul', 77, 255)
    ctx.font = '38px Arial'
    ctx.fillText('인천  Incheon', 78, 323)
    ctx.beginPath()
    ctx.moveTo(688, 80)
    ctx.lineTo(764, 160)
    ctx.lineTo(720, 160)
    ctx.lineTo(720, 290)
    ctx.lineTo(656, 290)
    ctx.lineTo(656, 160)
    ctx.lineTo(612, 160)
    ctx.closePath()
    ctx.fill()
  })
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.73, 1.255),
    new THREE.MeshBasicMaterial({ map: directions }))
  board.position.set(0, 2.44, 0.055)
  guide.add(board)

  const bollard = new THREE.Group()
  bollard.position.set(-4.15, 0, 2.15)
  bollard.rotation.y = 0.23
  box(0.08, 1.55, 0.07, 0, 0.72, 0, materials.steel, bollard)
  const caution = signTexture(256, 224, (ctx) => {
    ctx.beginPath()
    ctx.moveTo(128, 4)
    ctx.lineTo(251, 216)
    ctx.lineTo(5, 216)
    ctx.closePath()
    ctx.fillStyle = '#e45643'
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(128, 38)
    ctx.lineTo(221, 198)
    ctx.lineTo(35, 198)
    ctx.closePath()
    ctx.fillStyle = '#ffd568'
    ctx.fill()
    ctx.fillStyle = '#192130'
    ctx.font = 'bold 100px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('!', 128, 178)
  })
  const triangle = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.82),
    new THREE.MeshBasicMaterial({ map: caution, transparent: true, alphaTest: 0.4 }))
  triangle.position.set(0, 1.67, 0.055)
  bollard.add(triangle)
  road.add(bollard)

  const grid = new THREE.GridHelper(52, 46, '#253953', '#162841')
  grid.position.y = -0.81
  grid.material.transparent = true
  grid.material.opacity = 0.52
  road.add(grid)
  return road
}

export default function RoadScene() {
  const { t } = useTranslation()
  const host = useRef(null)

  useEffect(() => {
    const container = host.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    renderer.setClearColor(0x0a1421, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.27
    renderer.domElement.setAttribute('aria-hidden', 'true')
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2('#101721', 0.018)
    const road = makeRoad()
    scene.add(road)
    scene.add(new THREE.HemisphereLight('#b6d2ff', '#263d53', 2.5))
    const key = new THREE.DirectionalLight('#d9edff', 3.5)
    key.position.set(3, 9, 8)
    scene.add(key)
    const rim = new THREE.DirectionalLight('#5882ff', 2.3)
    rim.position.set(-5, 4, -5)
    scene.add(rim)

    const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 100)
    camera.position.set(9.0, 7.1, 13.5)
    camera.lookAt(0, 0.8, 0.15)
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = true
    let frame = 0
    let pointer = 0

    const draw = (time = 0) => {
      if (container.clientWidth <= 0) return
      const movement = motion.matches ? 0 : Math.sin(time / 3900) * 0.033
      road.rotation.y += ((-0.17 + pointer * 0.18 + movement) - road.rotation.y) * 0.045
      renderer.render(scene, camera)
      container.dataset.ready = 'true'
    }
    const loop = (time) => {
      if (visible && !document.hidden) draw(time)
      frame = requestAnimationFrame(loop)
    }
    const resize = new ResizeObserver(() => {
      if (!container.clientWidth || !container.clientHeight) return
      const aspect = container.clientWidth / container.clientHeight
      const height = Math.max(9.1, 12.9 / aspect)
      camera.left = -height * aspect / 2
      camera.right = height * aspect / 2
      camera.top = height / 2
      camera.bottom = -height / 2
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
      draw()
    })
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    const move = (event) => {
      const bounds = container.getBoundingClientRect()
      pointer = (event.clientX - bounds.left) / bounds.width - 0.5
    }
    const leave = () => { pointer = 0 }
    const contextLost = () => { delete container.dataset.ready }
    resize.observe(container)
    intersection.observe(container)
    container.addEventListener('pointermove', move)
    container.addEventListener('pointerleave', leave)
    renderer.domElement.addEventListener('webglcontextlost', contextLost)
    road.rotation.y = -0.17
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      intersection.disconnect()
      container.removeEventListener('pointermove', move)
      container.removeEventListener('pointerleave', leave)
      renderer.domElement.removeEventListener('webglcontextlost', contextLost)
      scene.traverse((object) => {
        object.geometry?.dispose()
        if (object.material?.map) object.material.map.dispose()
        object.material?.dispose()
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={host} className="road-scene" role="img" aria-label={t('home.heroScene')} />
}
