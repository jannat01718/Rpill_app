#!/usr/bin/env python3
from pathlib import Path
import re, sys
root=Path(__file__).resolve().parent
files=sorted(list((root/'src').rglob('*.sol'))+list((root/'test').rglob('*.sol'))+list((root/'script').rglob('*.sol')))
errors=[]
for p in files:
    s=p.read_text()
    if 'pragma solidity ^0.8.24;' not in s:
        errors.append(f'{p.relative_to(root)}: unexpected/missing pragma')
    # Lightweight delimiter sanity after stripping line comments and strings enough for this source tree.
    for a,b in [('(',')'),('{','}'),('[',']')]:
        if s.count(a)!=s.count(b): errors.append(f'{p.relative_to(root)}: unbalanced {a}{b}')
    for imp in re.findall(r'import\s+(?:\{[^;]+\}\s+from\s+)?["\']([^"\']+)["\'];', s, re.S):
        if imp.startswith('.'):
            target=(p.parent/imp).resolve()
            if not target.exists(): errors.append(f'{p.relative_to(root)}: missing local import {imp}')
for pattern in ['tx.origin','delegatecall','selfdestruct','assembly {']:
    n=sum(p.read_text().count(pattern) for p in files)
    if n: errors.append(f'dangerous pattern {pattern}: {n}')
# Emergency-control contract invariants introduced in Stage 4.
factory=(root/'src/RpillLaunchFactory.sol').read_text()
curve=(root/'src/RpillBondingCurve.sol').read_text()
required_factory=['bool public creationPaused;','bool public tradingPaused;','function setCreationPaused(bool paused) external onlyOwner','function setTradingPaused(bool paused) external onlyOwner']
required_curve=['IRpillTradingGuard public immutable pauseController;','_requireTradingOpen();','error TradingPaused();']
for token in required_factory:
    if token not in factory: errors.append('factory missing: '+token)
for token in required_curve:
    if token not in curve: errors.append('curve missing: '+token)
print(f'SOLIDITY_FILES_CHECKED={len(files)}')
print(f'STATIC_ERRORS={len(errors)}')
for e in errors: print('ERROR:',e)
if errors: sys.exit(1)
print('RPILL_STAGE4_STATIC_AUDIT_PASS')
