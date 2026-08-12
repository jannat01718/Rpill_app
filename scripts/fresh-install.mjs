import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';

const registry='https://registry.npmjs.org/';
const [major,minor]=process.versions.node.split('.').map(Number);
if (major < 20 || (major === 20 && minor < 9)) {
  console.error(`ERROR[NODE_VERSION]: Found Node ${process.versions.node}; Next.js 16 requires Node >=20.9.0.`);
  process.exit(31);
}

function run(cmd,args,opts={}) {
  console.log(`> ${cmd} ${args.join(' ')}`);
  try {
    execFileSync(cmd,args,{stdio:'inherit',env:{...process.env,npm_config_registry:registry},...opts});
  } catch (error) {
    console.error(`ERROR[COMMAND_FAILED]: ${cmd} ${args.join(' ')}`);
    process.exit(typeof error.status === 'number' ? error.status : 32);
  }
}

run('node',['scripts/verify-registry.mjs']);
rmSync('node_modules',{recursive:true,force:true});
rmSync('.next',{recursive:true,force:true});
// Preserve a valid lock if one already exists; otherwise npm creates it.
run('npm',['install','--legacy-peer-deps','--registry',registry]);
run('npm',['run','typecheck']);
console.log('FRESH_INSTALL_PASS');
console.log('Next: npm run build   (production)  OR  npm run dev:webpack   (Android/Termux preview)');
