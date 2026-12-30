
// import { useRef, useState } from "react";

// import {
//   Box,
//   Upload,
//   RotateCcw,
//   Palette,
//   Grid3X3,
//   FileBox,
//   X,
//   Move,
//   ZoomIn,
//   Save,
//   Download,
// } from "lucide-react";

// import ProductViewer from "./components/ProductViewer.jsx";

// import {
//   uploadModel,
//   saveViewerSettings,
//   fetchViewerSettings,
// } from "./services/api.js";

// import "./App.css";

// export default function App() {
//   const [modelFile, setModelFile] = useState(null);
//   const [modelUrl, setModelUrl] = useState(null);

//   const [backgroundColor, setBackgroundColor] =
//     useState("#141821");

//   const [wireframe, setWireframe] = useState(false);
//   const [resetKey, setResetKey] = useState(0);
//   const [action, setAction] = useState(null);
//   const [dragging, setDragging] = useState(false);

//   const [uploading, setUploading] = useState(false);
//   const [settingsBusy, setSettingsBusy] = useState(false);

//   const [error, setError] = useState("");
//   const [message, setMessage] = useState("");
//   const [savedAt, setSavedAt] = useState(null);

//   const fileInputRef = useRef(null);

//   const fileName = modelFile?.name || "Demo Chair";

//   const loadFile = async (file) => {
//     if (!file || uploading) return;

//     setError("");
//     setMessage("");

//     if (!/\.(glb|gltf)$/i.test(file.name)) {
//       setError("Only GLB and GLTF files are allowed.");
//       return;
//     }

//     if (file.size > 50 * 1024 * 1024) {
//       setError("Maximum file size is 50 MB.");
//       return;
//     }

//     try {
//       setUploading(true);

//       const result = await uploadModel(file);

//       setModelUrl(result.fileUrl);
//       setModelFile(file);

//       setMessage("Model uploaded to server successfully.");
//     } catch (err) {
//       setError(err.message || "Model upload failed.");
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleSaveSettings = async () => {
//     setSettingsBusy(true);
//     setError("");
//     setMessage("");

//     try {
//       const result = await saveViewerSettings({
//         backgroundColor,
//         wireframe,
//       });

//       setSavedAt(result.settings.timestamp);
//       setMessage("Settings saved to MongoDB successfully.");
//     } catch (err) {
//       setError(err.message || "Failed to save settings.");
//     } finally {
//       setSettingsBusy(false);
//     }
//   };

//   const handleLoadSettings = async () => {
//     setSettingsBusy(true);
//     setError("");
//     setMessage("");

//     try {
//       const result = await fetchViewerSettings();

//       if (!result.settings?.length) {
//         setMessage("No saved settings found.");
//         return;
//       }

//       const latest = result.settings[0];

//       setBackgroundColor(latest.backgroundColor);
//       setWireframe(latest.wireframe);
//       setSavedAt(latest.timestamp);

//       setMessage("Saved settings loaded successfully.");
//     } catch (err) {
//       setError(err.message || "Failed to load settings.");
//     } finally {
//       setSettingsBusy(false);
//     }
//   };

//   function resetViewer() {
//     setBackgroundColor("#141821");
//     setWireframe(false);
//     setResetKey((key) => key + 1);
//   }

//   function runAction(type) {
//     setAction({ type, id: Date.now() });
//   }

//   function removeModel() {
//     setModelFile(null);
//     setModelUrl(null);
//     setError("");
//     setMessage("");
//   }

//   return (
//     <div className="app">
//       <header className="topbar">
//         <div className="brand">
//           <div className="brand-icon">
//             <Box size={26} />
//           </div>

//           <div>
//             <h1>
//               FormSpace
//               <span className="brand-dot">.</span>
//             </h1>

//             <span className="brand-subtitle">
//               Interactive 3D Studio
//             </span>
//           </div>
//         </div>

//         <button
//           className="secondary-btn"
//           onClick={resetViewer}
//         >
//           <RotateCcw size={16} />
//           Reset Viewer
//         </button>
//       </header>

//       <main className="workspace">
//         <section className="viewport">
//           <div className="viewport-header">
//             <div>
//               <h2>Product Preview</h2>
//               <span className="muted">
//                 Interactive 3D viewport
//               </span>
//             </div>

//             <div className="model-name">
//               <FileBox size={15} />
//               {fileName}
//             </div>
//           </div>

//           <ProductViewer
//             modelFile={modelFile}
//             modelUrl={modelUrl}
//             backgroundColor={backgroundColor}
//             wireframe={wireframe}
//             resetKey={resetKey}
//             action={action}
//           />

//           <div className="viewport-footer">
//             <button
//               className="tool-btn"
//               onClick={() => runAction("rotate")}
//             >
//               <RotateCcw size={17} />
//               Rotate
//             </button>

//             <button
//               className="tool-btn"
//               onClick={() => runAction("zoom")}
//             >
//               <ZoomIn size={17} />
//               Zoom In
//             </button>

//             <button
//               className="tool-btn"
//               onClick={() => runAction("pan")}
//             >
//               <Move size={17} />
//               Pan Right
//             </button>

//             <button
//               className="tool-btn"
//               onClick={() => setResetKey((key) => key + 1)}
//             >
//               <RotateCcw size={17} />
//               Reset
//             </button>
//           </div>
//         </section>

//         <aside className="sidebar">
//           <div className="sidebar-title">
//             <h2>Viewer Settings</h2>
//             <p>Customize your 3D experience.</p>
//           </div>

//           {message && (
//             <div className="success-message" role="status">
//               {message}
//             </div>
//           )}

//           {error && (
//             <div className="error-message" role="alert">
//               {error}
//             </div>
//           )}

//           <section className="settings-section">
//             <h3>
//               <FileBox size={18} />
//               3D Model
//             </h3>

//             <input
//               type="file"
//               ref={fileInputRef}
//               accept=".glb,.gltf"
//               style={{ display: "none" }}
//               onChange={(event) => {
//                 loadFile(event.target.files?.[0]);
//                 event.target.value = "";
//               }}
//             />

//             <button
//               type="button"
//               disabled={uploading}
//               className={`upload-zone ${
//                 dragging ? "dragging" : ""
//               }`}
//               onClick={() =>
//                 fileInputRef.current?.click()
//               }
//               onDragOver={(event) => {
//                 event.preventDefault();
//                 setDragging(true);
//               }}
//               onDragLeave={() => setDragging(false)}
//               onDrop={(event) => {
//                 event.preventDefault();
//                 setDragging(false);
//                 loadFile(event.dataTransfer.files?.[0]);
//               }}
//             >
//               <div className="upload-icon">
//                 <Upload size={26} />
//               </div>

//               <strong>
//                 {uploading
//                   ? "Uploading to server..."
//                   : "Upload 3D Model"}
//               </strong>

//               <span>Click to browse or drag & drop</span>
//               <small>GLB / GLTF · Maximum 50 MB</small>
//             </button>

//             <div className="selected-model">
//               <div className="selected-icon">
//                 <FileBox size={20} />
//               </div>

//               <div className="file-details">
//                 <strong>{fileName}</strong>

//                 <small>
//                   {modelFile
//                     ? `${(
//                         modelFile.size /
//                         1024 /
//                         1024
//                       ).toFixed(2)} MB · Uploaded`
//                     : "Default model"}
//                 </small>
//               </div>

//               {modelFile && (
//                 <button
//                   className="remove-btn"
//                   onClick={removeModel}
//                   aria-label="Remove model from viewer"
//                   disabled={uploading}
//                 >
//                   <X size={18} />
//                 </button>
//               )}
//             </div>

//             {modelUrl && (
//               <a
//                 className="model-link"
//                 href={modelUrl}
//                 target="_blank"
//                 rel="noopener noreferrer"
//               >
//                 View uploaded file
//               </a>
//             )}
//           </section>

//           <section className="settings-section">
//             <h3>
//               <Palette size={18} />
//               Appearance
//             </h3>

//             <label className="field-label">
//               Background Color
//             </label>

//             <div className="color-control">
//               <input
//                 type="color"
//                 value={backgroundColor}
//                 onChange={(event) =>
//                   setBackgroundColor(event.target.value)
//                 }
//               />

//               <span>{backgroundColor.toUpperCase()}</span>
//               <small>HEX</small>
//             </div>

//             <div className="color-presets">
//               {[
//                 "#141821",
//                 "#ffffff",
//                 "#cbd5e1",
//                 "#a89985",
//                 "#243c35",
//                 "#42305c",
//               ].map((color) => (
//                 <button
//                   key={color}
//                   className={
//                     backgroundColor === color ? "active" : ""
//                   }
//                   style={{ backgroundColor: color }}
//                   aria-label={`Background ${color}`}
//                   onClick={() => setBackgroundColor(color)}
//                 />
//               ))}
//             </div>
//           </section>

//           <section className="settings-section">
//             <h3>
//               <Grid3X3 size={18} />
//               Rendering
//             </h3>

//             <div className="toggle-row">
//               <div>
//                 <strong>Wireframe Mode</strong>
//                 <p>Display model geometry</p>
//               </div>

//               <label className="switch">
//                 <input
//                   type="checkbox"
//                   checked={wireframe}
//                   aria-label="Wireframe Mode"
//                   onChange={(event) =>
//                     setWireframe(event.target.checked)
//                   }
//                 />

//                 <span className="switch-slider" />
//               </label>
//             </div>
//           </section>

//           <div className="settings-actions">
//             <button
//               className="primary-btn"
//               disabled={settingsBusy}
//               onClick={handleSaveSettings}
//             >
//               <Save size={17} />
//               Save Settings
//             </button>

//             <button
//               className="secondary-btn full-width"
//               disabled={settingsBusy}
//               onClick={handleLoadSettings}
//             >
//               <Download size={17} />
//               Load Settings
//             </button>

//             {savedAt && (
//               <p className="saved-time">
//                 Saved at:{" "}
//                 {new Date(savedAt).toLocaleString()}
//               </p>
//             )}

//             <button
//               className="secondary-btn full-width"
//               onClick={() =>
//                 setResetKey((key) => key + 1)
//               }
//             >
//               <RotateCcw size={16} />
//               Reset Camera
//             </button>
//           </div>
//         </aside>
//       </main>
//     </div>
//   );
// }
import { useRef, useState } from "react";
import { Box, Upload, RotateCcw, Palette, Grid3X3, FileBox, X, Move, ZoomIn, ZoomOut, Save, Download, Play, Pause, Scan, Layers, Settings2, Maximize2, Minimize2, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import ProductViewer from "./components/ProductViewer.jsx";
import { uploadModel, saveViewerSettings, fetchViewerSettings } from "./services/api.js";
import "./App.css";

const backgrounds = ["#151922","#e6e4df","#ffffff","#9ca7ad","#35473f","#34304d"];
const materials = [
  ["Sand","#c7ae90"],["Olive","#65744e"],["Clay","#ae614f"],["Slate","#667889"],["Ivory","#e6dfd1"],["Charcoal","#393c41"]
];
export default function App() {
  const [modelFile,setModelFile]=useState(null);
  const [modelUrl,setModelUrl]=useState(null);
  const [backgroundColor,setBackgroundColor]=useState("#151922");
  const [wireframe,setWireframe]=useState(false);
  const [autoRotate,setAutoRotate]=useState(false);
  const [gridVisible,setGridVisible]=useState(false);
  const [materialColor,setMaterialColor]=useState(null);
  const [resetKey,setResetKey]=useState(0);
  const [action,setAction]=useState(null);
  const [uploading,setUploading]=useState(false);
  const [settingsBusy,setSettingsBusy]=useState(false);
  const [dragging,setDragging]=useState(false);
  const [notice,setNotice]=useState(null);
  const [savedAt,setSavedAt]=useState(null);
  const [viewerStatus,setViewerStatus]=useState("loading");
  const [active,setActive]=useState("model");
  const [expanded,setExpanded]=useState(false);
  const fileInput=useRef(null);
  const sections=useRef({});
  const fileName=modelFile?.name || "Lounge armchair";
  const tell=(message,tone="success")=>setNotice({message,tone});
  const navigate=(id)=>{setActive(id);setExpanded(false);requestAnimationFrame(()=>sections.current[id]?.scrollIntoView({behavior:"smooth",block:"nearest"}));};
  const runAction=(type)=>setAction({type});
  const reset=()=>{setBackgroundColor("#151922");setWireframe(false);setMaterialColor(null);setAutoRotate(false);setGridVisible(false);setResetKey(k=>k+1);};
  async function loadFile(file) {
    if(!file || uploading) return;
    setNotice(null);
    if(!/\.(glb|gltf)$/i.test(file.name)) return tell("Choose a GLB or GLTF model.","error");
    if(file.size>50*1024*1024) return tell("Model must be under 50 MB.","error");
    setUploading(true);
    try {
      const result=await uploadModel(file);
      if(!result.fileUrl) throw new Error("Server did not return a model URL.");
      setViewerStatus("loading");setModelFile(file);setModelUrl(result.fileUrl);setMaterialColor(null);
      tell("Model uploaded to server.");
    } catch(e){tell(e.message || "Upload failed.","error");}
    finally{setUploading(false);}
  }
  async function save(){
    setSettingsBusy(true);
    try {
      const r=await saveViewerSettings({backgroundColor,wireframe});
      setSavedAt(r.settings.timestamp);tell("Viewer settings saved.");
    } catch(e){tell(e.message || "Save failed.","error");}
    finally{setSettingsBusy(false);}
  }
  async function load(){
    setSettingsBusy(true);
    try {
      const r=await fetchViewerSettings();
      const s=r.settings?.[0];
      if(!s){tell("No saved settings yet.","info");return;}
      setBackgroundColor(s.backgroundColor);setWireframe(s.wireframe);setSavedAt(s.timestamp);tell("Saved settings restored.");
    } catch(e){tell(e.message || "Load failed.","error");}
    finally{setSettingsBusy(false);}
  }
  const tool=(Icon,label,type)=> <button type="button" title={label} aria-label={label} className="tool" onClick={()=>runAction(type)}><Icon size={17}/><span>{label}</span></button>;
  const toggle=(label,value,setter,description)=> <label className="switch-row"><span><strong>{label}</strong><small>{description}</small></span><input type="checkbox" checked={value} onChange={e=>setter(e.target.checked)}/><span className="switch-track"/></label>;
  return <div className="studio">
    <header className="studio-header">
      <div className="brand"><div className="brand-mark"><Box size={22}/></div><div><h1>FormSpace<span>.</span></h1><p>Product studio</p></div></div>
      <div className="header-actions"><button className="button quiet" onClick={reset}><RotateCcw size={15}/> Reset viewer</button><button className="button primary" disabled={settingsBusy} onClick={save}><Save size={15}/> Save settings</button></div>
    </header>
    <div className={`studio-workspace ${expanded?"expanded":""}`}>
      <nav className="rail" aria-label="Studio tools">
        {[[FileBox,"Model","model"],[Palette,"Style","style"],[Layers,"Display","display"],[Settings2,"Settings","settings"]].map(([Icon,label,id])=><button key={id} title={label} aria-label={label} className={active===id?"active":""} onClick={()=>navigate(id)}><Icon size={21}/><span>{label}</span></button>)}
      </nav>
      <main className="stage">
        <div className="stage-top"><div className="stage-title"><span>Product preview</span><strong>{fileName}</strong></div><div className="stage-actions"><span className={`status-pill ${viewerStatus}`}><i/>{viewerStatus==="ready"?"Model ready":viewerStatus==="error"?"Model error":"Loading"}</span><button className="icon-button" title={expanded?"Exit expanded view":"Expand viewport"} aria-label={expanded?"Exit expanded view":"Expand viewport"} onClick={()=>setExpanded(v=>!v)}>{expanded?<Minimize2 size={18}/>:<Maximize2 size={18}/>}</button></div></div>
        <div className="canvas-shell">
          <ProductViewer modelFile={modelFile} modelUrl={modelUrl} backgroundColor={backgroundColor} wireframe={wireframe} materialColor={materialColor} autoRotate={autoRotate} gridVisible={gridVisible} resetKey={resetKey} action={action} onStatus={setViewerStatus}/>
          <div className="view-presets"><button onClick={()=>runAction("front")}>Front</button><button onClick={()=>runAction("side")}>Side</button><button onClick={()=>runAction("top")}>Top</button><button onClick={()=>runAction("iso")}>3D</button></div>
          <div className="floating-tools">
            <button className={`tool spin-toggle ${autoRotate?"selected":""}`} onClick={()=>setAutoRotate(v=>!v)} title={autoRotate?"Pause rotation":"Auto rotate"}>{autoRotate?<Pause size={17}/>:<Play size={17}/>}<span>{autoRotate?"Pause":"Auto rotate"}</span></button>
            <div className="tool-divider"/>
            {tool(RotateCcw,"Rotate","rotate")}{tool(ZoomIn,"Zoom in","zoom")}{tool(ZoomOut,"Zoom out","zoomout")}{tool(Move,"Pan","pan")}
            <div className="tool-divider"/><button className="tool" onClick={()=>setResetKey(k=>k+1)} title="Reset camera"><Scan size={17}/><span>Reset</span></button>
          </div>
        </div>
        <footer className="stage-footer"><span>Drag to rotate · Scroll to zoom · Right drag to pan</span><span>{wireframe?"Wireframe":"Solid"} / {gridVisible?"Grid on":"Studio"}</span></footer>
      </main>
      <aside className="inspector" aria-label="Viewer settings">
        <div className="inspector-head"><h2>Inspector</h2><p>Model and scene controls</p></div>
        {notice&&<div role={notice.tone==="error"?"alert":"status"} className={`notice ${notice.tone}`}>{notice.tone==="error"?<AlertCircle size={15}/>:<CheckCircle2 size={15}/>}<span>{notice.message}</span><button aria-label="Dismiss message" onClick={()=>setNotice(null)}><X size={14}/></button></div>}
        <section ref={el=>{sections.current.model=el;}} className="inspector-section"><h3><FileBox size={16}/> 3D model</h3>
          <input ref={fileInput} type="file" accept=".glb,.gltf" hidden onChange={e=>{loadFile(e.target.files?.[0]);e.target.value="";}}/>
          <button disabled={uploading} className={`dropzone ${dragging?"dragging":""}`} onClick={()=>fileInput.current?.click()} onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);loadFile(e.dataTransfer.files?.[0]);}}>
            <span className="upload-mark">{uploading?<Loader2 className="spinning" size={23}/>:<Upload size={23}/>}</span><strong>{uploading?"Uploading model…":"Import 3D model"}</strong><small>Browse or drag & drop</small><small>GLB / GLTF · up to 50 MB</small>
          </button>
          <div className="current-model"><div className="model-glyph"><Box size={22}/></div><div><strong>{fileName}</strong><small>{modelFile?((modelFile.size/1048576).toFixed(2)+" MB · Uploaded"):"Built-in demo model"}</small>{modelUrl&&<a href={modelUrl} target="_blank" rel="noreferrer">Open server file</a>}</div>{modelFile&&<button className="icon-button" title="Restore demo" disabled={uploading} onClick={()=>{setModelFile(null);setModelUrl(null);setMaterialColor(null);setNotice(null);}}><X size={15}/></button>}</div>
        </section>
        <section ref={el=>{sections.current.style=el;}} className="inspector-section"><h3><Palette size={16}/> Appearance</h3>
          <label className="field-label" htmlFor="bg">Background</label><div className="hex-input"><input id="bg" type="color" value={backgroundColor} onChange={e=>setBackgroundColor(e.target.value)}/><span>{backgroundColor.toUpperCase()}</span><small>HEX</small></div>
          <div className="swatches">{backgrounds.map(color=><button key={color} aria-label={"Background "+color} title={color} className={backgroundColor===color?"selected":""} style={{background:color}} onClick={()=>setBackgroundColor(color)}/>)}</div>
          <div className="material-heading"><label className="field-label">Material tint</label><button className="text-button" onClick={()=>setMaterialColor(null)}>Original</button></div>
          <div className="material-list">{materials.map(([name,color])=><button key={color} title={name} className={materialColor===color?"selected":""} onClick={()=>setMaterialColor(color)}><span className="material-ball" style={{"--material":color}}/><small>{name}</small></button>)}</div>
        </section>
        <section ref={el=>{sections.current.display=el;}} className="inspector-section"><h3><Grid3X3 size={16}/> Display</h3>
          {toggle("Wireframe",wireframe,setWireframe,"Show mesh geometry")}{toggle("Ground grid",gridVisible,setGridVisible,"Show spatial reference")}{toggle("Auto rotate",autoRotate,setAutoRotate,"Continuous turntable motion")}
        </section>
        <section ref={el=>{sections.current.settings=el;}} className="inspector-section settings-section"><h3><Settings2 size={16}/> Saved settings</h3><button className="button full primary" disabled={settingsBusy} onClick={save}><Save size={15}/> Save settings</button><button className="button full quiet" disabled={settingsBusy} onClick={load}><Download size={15}/> Load settings</button>{savedAt&&<small className="saved-time">Last saved: {new Date(savedAt).toLocaleString()}</small>}</section>
      </aside>
    </div>
  </div>;
}
