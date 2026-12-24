importScripts('vendor/clang-wasm.global.js')
let compiler
onmessage=async({data})=>{
 try{
  compiler??=await clangWasm.createCompiler('cpp',{std:'gnu++17',baseUrl:new URL('vendor/assets/',self.location.href).href,onProgress:n=>postMessage({status:'Loading compiler · '+Math.round(n*100)+'%'})})
  postMessage({status:'Compiling C++17…'})
  let r=await compiler.run(data.code,data.input+'\n')
  postMessage({done:true,ok:r.exitCode===0,text:(r.errors.length?r.errors.join('\n'):r.output).slice(0,50000),exit:r.exitCode})
 }catch(e){postMessage({done:true,ok:false,text:'Could not start the compiler. Check your connection and try again.\n'+e.message})}
}
