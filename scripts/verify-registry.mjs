import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const publicRegistry = 'https://registry.npmjs.org/';
const npmCache = join(tmpdir(), 'rpill-npm-registry-cache');
const required = [
  ['next','16.2.12'],
  ['react','19.2.8'],
  ['react-dom','19.2.8'],
  ['@tanstack/react-query','5.101.4'],
  ['viem','2.55.8'],
  ['wagmi','3.7.1'],
  ['accounts','~0.14.0'],
  ['pg','8.16.3'],
  ['@tailwindcss/postcss','4.3.3'],
  ['tailwindcss','4.3.3'],
  ['typescript','^5.8.3'],
  ['tsx','4.20.5']
];

function npm(args) {
  return execFileSync('npm', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, npm_config_registry: publicRegistry },
    timeout: 30000,
  }).trim();
}

console.log(`Using forced registry: ${publicRegistry}`);
for (const [name, version] of required) {
  const spec = `${name}@${version}`;
  try {
    const resolved = npm(['view', spec, 'version', '--registry', publicRegistry, '--cache', npmCache]);
    if (!resolved) throw new Error('empty response');
    console.log(`OK ${spec} -> ${resolved.split('\n').at(-1)}`);
  } catch (error) {
    console.error(`ERROR[NPM_PACKAGE_UNAVAILABLE]: ${spec}`);
    console.error(`Registry: ${publicRegistry}`);
    console.error('Check internet/DNS/firewall/proxy. This error is not caused by Rpill UI source code.');
    process.exit(24);
  }
}
console.log('NPM_REGISTRY_PREFLIGHT_PASS');
