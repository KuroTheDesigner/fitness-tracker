import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const base = import.meta.env.BASE_URL

// Plays an exercise's looping rep and lets the person drag to turn it. Opens at the same angle as the stills.
export default function Viewer3D({ entry }) {
  const box = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = box.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(el.clientWidth, el.clientHeight)
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.add(new THREE.HemisphereLight(0xffffff, 0x1a2220, 1.7))
    const key = new THREE.DirectionalLight(0xffffff, 2.4)
    key.position.set(-2, 4, 3)
    const rim = new THREE.DirectionalLight(0xbfffe0, 1.6)
    rim.position.set(2, 3, -4)
    scene.add(key, rim)

    const camera = new THREE.PerspectiveCamera(35, el.clientWidth / el.clientHeight, 0.05, 50)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableDamping = true

    let mixer
    let last = performance.now()
    renderer.setAnimationLoop((now) => {
      mixer?.update((now - last) / 1000)
      last = now
      controls.update()
      renderer.render(scene, camera)
    })

    let live = true
    ;(async () => {
      const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base + entry.glb)
      if (!live) return
      scene.add(gltf.scene)
      const clip = THREE.AnimationClip.findByName(gltf.animations, 'rep') || gltf.animations[0]
      if (clip) {
        mixer = new THREE.AnimationMixer(gltf.scene)
        mixer.clipAction(clip).play()
      }
      const { azimuth, elevation, distance } = entry.camera
      const az = THREE.MathUtils.degToRad(azimuth)
      const el2 = THREE.MathUtils.degToRad(elevation)
      controls.target.fromArray(entry.target)
      camera.position
        .set(Math.sin(az) * Math.cos(el2), Math.sin(el2), Math.cos(az) * Math.cos(el2))
        .multiplyScalar(distance)
        .add(controls.target)
      controls.minDistance = distance * 0.5
      controls.maxDistance = distance * 1.6
      controls.update()
    })().catch(() => live && setFailed(true))

    return () => {
      live = false
      renderer.setAnimationLoop(null)
      controls.dispose()
      scene.traverse((o) => {
        o.geometry?.dispose()
        for (const m of [].concat(o.material || [])) m.dispose()
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [entry])

  return (
    <div ref={box} className="viewer-3d">
      {failed && <p className="p-6 text-center">Could not load the 3D model.</p>}
    </div>
  )
}
