// Build the canonical DriveMe Android/web source, never duplicate booking logic.
import {execFileSync} from "node:child_process";
import {mkdtempSync,readFileSync,rmSync,cpSync,existsSync,lstatSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,dirname} from "node:path";
import {fileURLToPath} from "node:url";

const here=dirname(fileURLToPath(import.meta.url));
const config=JSON.parse(readFileSync(join(here,"source.json"),"utf8"));
if(config.repository!=="https://github.com/Derrick121K/DriveMe.git"||
   !/^[0-9a-f]{40}$/.test(config.commit)||config.channel!=="production")
  throw Error("Unexpected DriveMe source");
const check=process.argv.includes("--check");
const work=mkdtempSync(join(tmpdir(),"driveme-connected-"));
const env={...process.env,EXPO_PUBLIC_RELEASE_CHANNEL:"production",EXPO_PUBLIC_PAYSTACK_TEST:"false"};
if(check){
  // The disconnected local build deliberately contains no provider config.
  delete env.EXPO_PUBLIC_SUPABASE_URL;
  delete env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  delete env.EXPO_PUBLIC_CONNECTED_APK_URL;
}
const run=(command,args)=>execFileSync(command,args,{cwd:work,env,stdio:"inherit"});
const npm=args=>process.platform==="win32"?
  run("cmd.exe",["/d","/s","/c","npm",...args]):run("npm",args);
try{
  run("git",["init","--quiet"]);
  run("git",["fetch","--depth=1",config.repository,config.commit]);
  run("git",["checkout","--detach","FETCH_HEAD"]);
  const actual=execFileSync("git",["rev-parse","HEAD"],{cwd:work,encoding:"utf8"}).trim();
  if(actual!==config.commit)throw Error("DriveMe source revision mismatch");
  npm(["ci"]);
  npm(["run",check?"build":"live"]);
  const from=join(work,"dist"),to=join(here,"dist");
  if(!existsSync(join(from,"index.html")))throw Error("Missing website build");
  if(existsSync(to)&&lstatSync(to).isSymbolicLink())throw Error("Invalid output directory");
  rmSync(to,{recursive:true,force:true});
  cpSync(from,to,{recursive:true});
  console.log("DriveMe website built from "+actual+". No deployment performed.");
}finally{rmSync(work,{recursive:true,force:true});}
