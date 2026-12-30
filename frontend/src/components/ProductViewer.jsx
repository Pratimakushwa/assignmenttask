
// import { useEffect, useRef, useState } from "react";
// import * as THREE from "three";
// import { OrbitControls } from "three/addons/controls/OrbitControls.js";
// import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// function createDemoModel() {
//   const group = new THREE.Group();

//   const fabric = new THREE.MeshStandardMaterial({
//     color: 0xb68b65,
//     roughness: 0.7,
//   });

//   const wood = new THREE.MeshStandardMaterial({
//     color: 0x493527,
//   });

//   function addMesh(w, h, d, x, y, z, material) {
//     const mesh = new THREE.Mesh(
//       new THREE.BoxGeometry(w, h, d),
//       material
//     );

//     mesh.position.set(x, y, z);
//     group.add(mesh);
//   }

//   addMesh(1.9, 0.35, 1.8, 0, 1.1, 0, fabric);
//   addMesh(1.9, 1.45, 0.35, 0, 1.95, -0.73, fabric);

//   for (const x of [-0.72, 0.72]) {
//     for (const z of [-0.65, 0.65]) {
//       addMesh(0.15, 1, 0.15, x, 0.5, z, wood);
//     }
//   }

//   return group;
// }

// function disposeModel(model) {
//   model?.traverse((child) => {
//     if (!child.isMesh) return;

//     child.geometry?.dispose();

//     const materials = Array.isArray(child.material)
//       ? child.material
//       : [child.material];

//     materials.forEach((material) => {
//       material?.dispose();
//     });
//   });
// }

// function applyWireframe(model, enabled) {
//   model?.traverse((child) => {
//     if (!child.isMesh) return;

//     const materials = Array.isArray(child.material)
//       ? child.material
//       : [child.material];

//     materials.forEach((material) => {
//       if (material && "wireframe" in material) {
//         material.wireframe = enabled;
//       }
//     });
//   });
// }

// export default function ProductViewer({
//   modelFile,
//   modelUrl,
//   backgroundColor,
//   wireframe,
//   resetKey,
//   action,
// }) {
//   const containerRef = useRef(null);
//   const viewerRef = useRef(null);
//   const wireframeRef = useRef(wireframe);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const container = containerRef.current;

//     const scene = new THREE.Scene();
//     scene.background = new THREE.Color("#141821");

//     const width = container.clientWidth || 800;
//     const height = container.clientHeight || 500;

//     const camera = new THREE.PerspectiveCamera(
//       45,
//       width / height,
//       0.01,
//       1000
//     );

//     camera.position.set(5, 3.5, 5);

//     let renderer;

//     try {
//       renderer = new THREE.WebGLRenderer({
//         antialias: true,
//       });
//     } catch {
//       setError("WebGL is unavailable on this browser.");
//       return;
//     }

//     renderer.setSize(width, height);
//     renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
//     renderer.toneMapping = THREE.ACESFilmicToneMapping;
//     renderer.toneMappingExposure = 1.3;

//     renderer.domElement.style.touchAction = "none";
//     renderer.domElement.style.display = "block";

//     container.appendChild(renderer.domElement);

//     scene.add(new THREE.AmbientLight(0xffffff, 1.5));

//     const directionalLight = new THREE.DirectionalLight(
//       0xffffff,
//       3
//     );

//     directionalLight.position.set(5, 8, 5);
//     scene.add(directionalLight);

//     const fillLight = new THREE.DirectionalLight(
//       0xffffff,
//       1
//     );

//     fillLight.position.set(-5, 3, -5);
//     scene.add(fillLight);

//     const grid = new THREE.GridHelper(
//       12,
//       24,
//       0x555b6d,
//       0x303541
//     );

//     scene.add(grid);

//     const controls = new OrbitControls(
//       camera,
//       renderer.domElement
//     );

//     controls.enabled = true;
//     controls.enableRotate = true;
//     controls.enableZoom = true;
//     controls.enablePan = true;
//     controls.enableDamping = true;

//     controls.rotateSpeed = 1;
//     controls.zoomSpeed = 1;
//     controls.panSpeed = 1;

//     controls.minDistance = 0.5;
//     controls.maxDistance = 30;

//     controls.mouseButtons = {
//       LEFT: THREE.MOUSE.ROTATE,
//       MIDDLE: THREE.MOUSE.DOLLY,
//       RIGHT: THREE.MOUSE.PAN,
//     };

//     controls.target.set(0, 1.2, 0);
//     controls.update();
//     controls.saveState();

//     const viewer = {
//       scene,
//       camera,
//       renderer,
//       controls,
//       model: null,
//     };

//     viewerRef.current = viewer;

//     const resizeObserver = new ResizeObserver(() => {
//       const w = container.clientWidth;
//       const h = container.clientHeight;

//       if (!w || !h) return;

//       renderer.setSize(w, h);
//       camera.aspect = w / h;
//       camera.updateProjectionMatrix();
//     });

//     resizeObserver.observe(container);

//     renderer.setAnimationLoop(() => {
//       controls.update();
//       renderer.render(scene, camera);
//     });

//     return () => {
//       resizeObserver.disconnect();

//       renderer.setAnimationLoop(null);

//       disposeModel(viewer.model);

//       grid.geometry.dispose();
//       grid.material.dispose();

//       controls.dispose();
//       renderer.dispose();
//       renderer.domElement.remove();

//       viewerRef.current = null;
//     };
//   }, []);

//   useEffect(() => {
//     const viewer = viewerRef.current;
//     if (!viewer) return;

//     let cancelled = false;

//     function showModel(model) {
//       if (cancelled) {
//         disposeModel(model);
//         return;
//       }

//       // Calculate model size
//       const bounds = new THREE.Box3().setFromObject(model);

//       if (bounds.isEmpty()) {
//         disposeModel(model);
//         setError("This file contains no visible 3D geometry.");
//         setLoading(false);
//         return;
//       }

//       const size = bounds.getSize(new THREE.Vector3());
//       const center = bounds.getCenter(new THREE.Vector3());

//       const maxSize = Math.max(size.x, size.y, size.z);
//       const scale = maxSize > 0 ? 2.8 / maxSize : 1;

//       const wrapper = new THREE.Group();
//       wrapper.add(model);

//       model.position.sub(center);

//       wrapper.scale.setScalar(scale);
//       wrapper.position.y = (size.y * scale) / 2;

//       if (viewer.model) {
//         viewer.scene.remove(viewer.model);
//         disposeModel(viewer.model);
//       }

//       viewer.scene.add(wrapper);
//       viewer.model = wrapper;

//       applyWireframe(wrapper, wireframeRef.current);

//       const targetHeight = (size.y * scale) / 2;

//       const distance = Math.max(
//         5.5,
//         5.5 / Math.max(viewer.camera.aspect, 0.2)
//       );

//       viewer.controls.target.set(0, targetHeight, 0);

//       viewer.camera.position.set(
//         distance,
//         targetHeight + 2,
//         distance
//       );

//       viewer.controls.update();
//       viewer.controls.saveState();

//       setLoading(false);
//     }

//    async function loadModel() {
//   setError("");

//   if (!modelFile && !modelUrl) {
//     showModel(createDemoModel());
//     return;
//   }

//   setLoading(true);

//   try {
//     const loader = new GLTFLoader();

//     let gltf;

//     if (modelUrl) {
//       gltf = await loader.loadAsync(modelUrl);
//     } else {
//       const buffer = await modelFile.arrayBuffer();
//       gltf = await loader.parseAsync(buffer, "");
//     }

//     showModel(gltf.scene);
//   } catch (err) {
//     console.error("Model loading error:", err);

//     if (!cancelled) {
//       setError(
//         "Could not load model: " + err.message
//       );
//       setLoading(false);
//     }
//   }
// }

//     loadModel();

//     return () => {
//       cancelled = true;
//     };
//   }, [modelFile, modelUrl]);

//   useEffect(() => {
//     if (viewerRef.current) {
//       viewerRef.current.scene.background =
//         new THREE.Color(backgroundColor);
//     }
//   }, [backgroundColor]);

//   useEffect(() => {
//     wireframeRef.current = wireframe;

//     applyWireframe(
//       viewerRef.current?.model,
//       wireframe
//     );
//   }, [wireframe]);

//   useEffect(() => {
//     viewerRef.current?.controls.reset();
//   }, [resetKey]);

//   // Clickable rotation, zoom and pan buttons
//   useEffect(() => {
//     const viewer = viewerRef.current;

//     if (!viewer || !action) return;

//     const { camera, controls } = viewer;

//     if (action.type === "rotate") {
//       const offset = camera.position
//         .clone()
//         .sub(controls.target);

//       offset.applyAxisAngle(
//         new THREE.Vector3(0, 1, 0),
//         Math.PI / 6
//       );

//       camera.position
//         .copy(controls.target)
//         .add(offset);
//     }

//     if (action.type === "zoom") {
//       const distance = camera.position.distanceTo(
//         controls.target
//       );

//       if (distance > 0.8) {
//         camera.position.lerp(controls.target, 0.2);
//       }
//     }

//     if (action.type === "pan") {
//       camera.updateMatrixWorld();

//       const offset = new THREE.Vector3()
//         .setFromMatrixColumn(camera.matrixWorld, 0)
//         .normalize()
//         .multiplyScalar(0.35);

//       camera.position.add(offset);
//       controls.target.add(offset);
//     }

//     controls.update();
//   }, [action]);

//   return (
//     <div className="viewer-container">
//       <div
//         ref={containerRef}
//         className="viewer-canvas"
//       />

//       {loading && (
//         <div className="viewer-message">
//           Loading 3D model...
//         </div>
//       )}

//       {error && (
//         <div className="viewer-message viewer-error">
//           {error}
//         </div>
//       )}
//     </div>
//   );
// }
import {useEffect,useRef,useState} from "react";
import * as THREE from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";

function demo(){
  const group=new THREE.Group();
  const upholstery=new THREE.MeshStandardMaterial({color:"#c7ae90",roughness:.92});
  upholstery.name="upholstery";
  const wood=new THREE.MeshStandardMaterial({color:"#493020",roughness:.48});
  function cushion(w,h,d,x,y,z,r){
    const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,5,r),upholstery);
    mesh.position.set(x,y,z);group.add(mesh);return mesh;
  }
  cushion(2.15,.34,1.95,0,.73,0,.14);
  cushion(1.78,.35,1.68,0,1.02,.08,.16);
  const back=cushion(1.92,1.42,.43,0,1.64,-.71,.18);back.rotation.x=-.13;
  for(const x of [-.98,.98]) cushion(.34,.75,1.82,x,1.14,0,.15);
  for(const x of [-.82,.82])for(const z of [-.7,.7]){
    const leg=new THREE.Mesh(new THREE.CylinderGeometry(.085,.055,.61,24),wood);
    leg.position.set(x,.3,z);leg.rotation.z=x>0?-.14:.14;group.add(leg);
  }
  return group;
}
function dispose(root){
  const geometries=new Set(),materials=new Set(),textures=new Set();
  root?.traverse(o=>{if(!o.isMesh)return;if(o.geometry)geometries.add(o.geometry);for(const m of [].concat(o.material||[])){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});
  textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
}
function styleModel(root,wireframe,tint,isDemo){
  root?.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;
    for(const m of [].concat(o.material||[])){
      if("wireframe" in m)m.wireframe=wireframe;
      if(m.color && (!isDemo || m.name==="upholstery")){
        if(!m.userData.originalColor)m.userData.originalColor=m.color.clone();
        if(tint)m.color.set(tint);else m.color.copy(m.userData.originalColor);
      }
    }
  });
}
export default function ProductViewer({modelFile,modelUrl,backgroundColor,wireframe,materialColor,autoRotate,gridVisible,resetKey,action,onStatus}){
  const containerRef=useRef(null),ref=useRef(null);
  const current=useRef({wireframe,materialColor});
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    const container=containerRef.current;
    const scene=new THREE.Scene();
    scene.background=new THREE.Color("#151922");
    const camera=new THREE.PerspectiveCamera(40,1,.01,100);
    camera.position.set(4,2.8,4);
    let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true});}
    catch{setError("WebGL is unavailable.");setLoading(false);onStatus?.("error");return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff,0x747985,1.75));
    scene.add(new THREE.AmbientLight(0xffffff,.65));
    const key=new THREE.DirectionalLight(0xfff4e5,3.1);key.position.set(4,7,4);key.castShadow=true;
    key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.normalBias=.025;key.shadow.bias=-.0002;scene.add(key);
    const fill=new THREE.DirectionalLight(0xc8d8ff,1.8);fill.position.set(-4,3,-3);scene.add(fill);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.ShadowMaterial({opacity:.24}));floor.rotation.x=-Math.PI/2;floor.position.y=-.015;floor.receiveShadow=true;scene.add(floor);
    const grid=new THREE.GridHelper(8,32,0x818b9a,0x818b9a);grid.material.transparent=true;grid.material.opacity=.19;grid.visible=false;scene.add(grid);
    const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.minDistance=.6;controls.maxDistance=35;controls.autoRotateSpeed=1.25;controls.target.set(0,1.3,0);controls.update();
    const viewer={scene,camera,renderer,controls,grid,model:null,isDemo:true,entry:null,fitDistance:5};
    ref.current=viewer;
    function resize(){const w=container.clientWidth,h=container.clientHeight;if(w&&h){camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}}
    resize();const observer=new ResizeObserver(resize);observer.observe(container);
    renderer.setAnimationLoop(()=>{
      if(viewer.entry&&viewer.model){
        const t=Math.min(1,(performance.now()-viewer.entry.time)/450);
        const eased=1-Math.pow(1-t,3);
        viewer.model.scale.setScalar(viewer.entry.scale*(.92+.08*eased));
        viewer.model.position.y=viewer.entry.height*(.92+.08*eased)/2;
        if(t===1)viewer.entry=null;
      }
      controls.update();renderer.render(scene,camera);
    });
    return ()=>{observer.disconnect();renderer.setAnimationLoop(null);dispose(viewer.model);dispose(floor);grid.geometry.dispose();grid.material.dispose();controls.dispose();renderer.dispose();renderer.domElement.remove();ref.current=null;};
  },[onStatus]);
  useEffect(()=>{
    const viewer=ref.current;if(!viewer)return;
    let cancelled=false;
    async function load(){
      setLoading(true);setError("");onStatus?.("loading");
      try{
        const isDemo=!modelUrl&&!modelFile;
        const loader=new GLTFLoader();
        const model=isDemo?demo():(modelUrl?await loader.loadAsync(modelUrl):await loader.parseAsync(await modelFile.arrayBuffer(),"")).scene;
        if(cancelled){dispose(model);return;}
        const bounds=new THREE.Box3().setFromObject(model);
        if(bounds.isEmpty()){dispose(model);throw new Error("Model has no visible geometry.");}
        const center=bounds.getCenter(new THREE.Vector3());
        const size=bounds.getSize(new THREE.Vector3());
        const scale=2.8/Math.max(size.x,size.y,size.z,.001);
        const centered=new THREE.Group();centered.position.copy(center).negate();centered.add(model);
        const wrapper=new THREE.Group();wrapper.add(centered);wrapper.scale.setScalar(scale);wrapper.position.y=size.y*scale/2;
        if(viewer.model){viewer.scene.remove(viewer.model);dispose(viewer.model);}
        viewer.scene.add(wrapper);viewer.model=wrapper;viewer.isDemo=isDemo;
        styleModel(wrapper,current.current.wireframe,current.current.materialColor,isDemo);
        const sphereRadius=size.length()*scale/2;
        const vfov=THREE.MathUtils.degToRad(viewer.camera.fov);
        const hfov=2*Math.atan(Math.tan(vfov/2)*viewer.camera.aspect);
        viewer.fitDistance=Math.max(3,sphereRadius/Math.sin(Math.min(vfov,hfov)/2)*1.04);
        viewer.controls.target.set(0,size.y*scale/2,0);
        viewer.camera.position.copy(new THREE.Vector3(1,.49,1).normalize().multiplyScalar(viewer.fitDistance).add(viewer.controls.target));
        viewer.controls.update();viewer.controls.saveState();
        if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){viewer.entry={time:performance.now(),scale,height:size.y*scale};}
        else viewer.entry=null;
        setLoading(false);onStatus?.("ready");
      }catch(e){if(!cancelled){console.error(e);setError(e.message||"Model could not be loaded.");setLoading(false);onStatus?.("error");}}
    }
    load();return()=>{cancelled=true;};
  },[modelFile,modelUrl,onStatus]);
  useEffect(()=>{if(ref.current)ref.current.scene.background.set(backgroundColor);},[backgroundColor]);
  useEffect(()=>{current.current={wireframe,materialColor};const v=ref.current;if(v)styleModel(v.model,wireframe,materialColor,v.isDemo);},[wireframe,materialColor]);
  useEffect(()=>{if(ref.current)ref.current.controls.autoRotate=autoRotate;},[autoRotate]);
  useEffect(()=>{if(ref.current)ref.current.grid.visible=gridVisible;},[gridVisible]);
  useEffect(()=>{ref.current?.controls.reset();},[resetKey]);
  useEffect(()=>{
    const v=ref.current;if(!v||!action)return;
    const {camera,controls}=v,t=controls.target;
    const offset=camera.position.clone().sub(t);
    if(action.type==="rotate")offset.applyAxisAngle(new THREE.Vector3(0,1,0),Math.PI/6);
    if(action.type==="zoom")offset.multiplyScalar(.8);
    if(action.type==="zoomout")offset.multiplyScalar(1.25);
    const directions={front:[0,0,1],side:[1,0,0],top:[0,1,.001],iso:[1,.49,1]};
    if(directions[action.type])offset.set(...directions[action.type]).normalize().multiplyScalar(v.fitDistance);
    if(action.type==="pan"){camera.updateMatrixWorld();t.add(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0).normalize().multiplyScalar(.35));}
    offset.setLength(THREE.MathUtils.clamp(offset.length(),controls.minDistance,controls.maxDistance));
    camera.position.copy(t).add(offset);controls.update();
  },[action]);
  return <div className="viewer-container"><div className="viewer-canvas" ref={containerRef}/>{loading&&<div className="viewer-feedback"><span className="loading-ring"/>Loading model…</div>}{error&&<div className="viewer-feedback error" role="alert">Unable to render: {error}</div>}</div>;
}
