
// const API_URL =
//   import.meta.env.VITE_API_URL ||
//   "http://localhost:5000/api";

// async function apiRequest(endpoint, options = {}) {
//   const response = await fetch(
//     `${API_URL}${endpoint}`,
//     options
//   );

//   const data = await response.json();

//   if (!response.ok || data.success === false) {
//     throw new Error(data.message || "API request failed");
//   }

//   return data;
// }

// export async function uploadModel(file) {
//   const formData = new FormData();
//   formData.append("model", file);

//   return apiRequest("/upload", {
//     method: "POST",
//     body: formData,
//   });
// }

// export async function saveViewerSettings(settings) {
//   return apiRequest("/settings", {
//     method: "POST",

//     headers: {
//       "Content-Type": "application/json",
//     },

//     body: JSON.stringify(settings),
//   });
// }

// export async function fetchViewerSettings() {
//   return apiRequest("/settings");
// }
const API_URL=(import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/,"");
async function request(path,options={}){
  const response=await fetch(API_URL+path,options);
  const data=await response.json();
  if(!response.ok || data.success===false) throw new Error(data.message || "API request failed");
  return data;
}
export function uploadModel(file){const body=new FormData();body.append("model",file);return request("/upload",{method:"POST",body});}
export function saveViewerSettings(body){return request("/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});}
export function fetchViewerSettings(){return request("/settings");}
