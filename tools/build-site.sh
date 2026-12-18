#!/usr/bin/env bash
# Builds the site GitHub Pages serves: a copy of the repo with every script minified (smaller downloads, faster parse)
# and nothing a player doesn't need (tests, tools, workflows, notes). Source files in the repo are never changed.
#   tools/build-site.sh [out-dir]          (default: _site)
# ES modules are minified file by file, then the game and each worker are bundled (see below; worker URLs stay the same);
# classic scripts (the service worker, config.js) only lose whitespace and get shorter syntax, so their global names
# stay as they are. Uses esbuild: $ESBUILD if set, else npx esbuild@0.28.2.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:-_site}"
ESB="${ESBUILD:-npx --yes esbuild@0.28.2}"
# rec 484: every esbuild warning fails the build (a duplicate key or a reassigned const is a real bug); a warning that is
# accepted on purpose goes in tools/esbuild-allow.txt (one substring of the warning's first line per line)
WARNLOG=$(mktemp)
rm -rf "$OUT" && mkdir -p "$OUT"
# everything but the parts a player never loads
tar --exclude=./.git --exclude=./.github --exclude=./tests --exclude=./tools --exclude="./$OUT" --exclude='./*.md' --exclude=./ch5.json --exclude=./academy/facts.json --exclude='./academy/tanim_*.png' --exclude='./*.png' -cf - . | tar -xf - -C "$OUT"
mods=(); classic=()
while IFS= read -r f; do
  if grep -qE '^\s*(import|export)\b' "$f"; then mods+=("$f"); else classic+=("$f"); fi
done < <(find "$OUT" -name '*.js' -not -path '*/node_modules/*')
# stamp the build into the page and the code, so the game can tell an old saved page from new code
BID=$(git rev-parse --short HEAD 2>/dev/null || date +%s)
sed -i "s/__BUILD__/$BID/g" "$OUT/academy/index.html" "$OUT/academy/build.js" "$OUT/academy/sw.js"
before=$(cat "${mods[@]}" "${classic[@]}" | wc -c)
for f in "${mods[@]}"; do $ESB "$f" --minify --format=esm --target=es2022 --legal-comments=none --log-level=warning --outfile="$f" --allow-overwrite 2> >(tee -a "$WARNLOG" >&2); done
for f in "${classic[@]}"; do $ESB "$f" --minify-whitespace --minify-syntax --target=es2020 --legal-comments=none --log-level=warning --outfile="$f" --allow-overwrite 2> >(tee -a "$WARNLOG" >&2); done
wait
WARNS=$(grep -a '\[WARNING\]' "$WARNLOG" | grep -avFf <(grep -v '^\s*\(#\|$\)' tools/esbuild-allow.txt 2>/dev/null || true) || true)
if [ -n "$WARNS" ]; then echo "BUILD FAILED: esbuild warnings (fix them, or allow one in tools/esbuild-allow.txt):"; echo "$WARNS"; exit 1; fi
after=$(cat "${mods[@]}" "${classic[@]}" | wc -c)
# bundles for the first load (PLAN100 item 85, owner's call 2026-12-05): the game and everything it imports become one
# module plus a few lazy chunks (minigames, drills, closings...), and each worker becomes one file, so a first visit
# makes a handful of requests instead of ~170. Built from the minified copies above; the per-file copies stay on disk
# (a test or a story that loads one by name still finds it) but the page and the service worker use only the bundles.
TMPM=$(mktemp)
# the workers are entry points of the same build, so the code they share with the game (the world, the sprites) is one
# shared chunk the browser downloads once; the game's worker URLs are pointed at the bundled workers
# rec 483: the dialogue banks and data that rarely change are bundled as chunks of their own (each group is an extra entry
# point, so esbuild gives the code only it and the game share a chunk of its own; the entry stubs themselves are thrown
# away). A push that changes the game's code then leaves these chunks' names and bytes alone, and a returning player
# re-downloads only what changed. Groups by how rarely they change, about 420 KB each (tools/chunk-groups.txt).
mapfile -t KGROUPS < <(grep -v '^\s*\(#\|$\)' tools/chunk-groups.txt)
KENT=(); ki=0; for grp in "${KGROUPS[@]}"; do ki=$((ki + 1)); : > "$OUT/academy/_k$ki.js"; for m in $grp; do [ -f "$OUT/academy/$m" ] && echo "import './$m';" >> "$OUT/academy/_k$ki.js"; done; KENT+=("_k$ki.js"); done
( cd "$OUT/academy" && $ESB game.js sprw.js groundw.js folkw.js "${KENT[@]}" --bundle --splitting --format=esm --target=es2022 --minify --legal-comments=none --log-level=warning --outdir=. --entry-names='[name].b' --chunk-names='c-[hash]' --metafile="$TMPM" 2> >(tee -a "$WARNLOG" >&2) )
wait
WARNS=$(grep -a '\[WARNING\]' "$WARNLOG" | grep -avFf <(grep -v '^\s*\(#\|$\)' tools/esbuild-allow.txt 2>/dev/null || true) || true)
if [ -n "$WARNS" ]; then echo "BUILD FAILED: esbuild warnings in the bundle:"; echo "$WARNS"; exit 1; fi
python3 - "$OUT/academy" <<'PY'
import glob, os, sys
n = 0
for f in [os.path.join(sys.argv[1], 'game.b.js')] + glob.glob(os.path.join(sys.argv[1], 'c-*.js')):
    s = open(f, encoding='utf-8').read(); t = s
    for w in ('sprw', 'groundw', 'folkw'): t = t.replace('"./' + w + '.js"', '"./' + w + '.b.js"').replace("'./" + w + ".js'", "'./" + w + ".b.js'")
    if t != s: open(f, 'w', encoding='utf-8').write(t); n += 1
print('bundle: worker URLs pointed at the bundled workers in %d file(s)' % n); assert n, 'no worker URL found in the bundle'
PY
python3 - "$OUT/academy/index.html" "$TMPM" <<'PY'
import json, re, sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read(); n0 = len(re.findall(r'rel="modulepreload"', s))
# the chunks the game imports at once are preloaded beside it, so they download in parallel instead of after it
meta = json.load(open(sys.argv[2])); outs = meta['outputs']; key = next(k for k in outs if k.endswith('game.b.js'))
pre = [i['path'].split('/')[-1] for i in outs[key].get('imports', []) if i.get('kind') == 'import-statement']
s = re.sub(r'<link rel="modulepreload"[^>]*>', '', s)
s2 = s.replace('<script type="module" src="game.js"', ''.join('<link rel="modulepreload" href="%s">' % c for c in pre) + '<script type="module" src="game.b.js"', 1)
assert s2 != s, 'the game script tag changed; update tools/build-site.sh'
open(p, 'w', encoding='utf-8').write(s2); print('bundle: page loads game.b.js with %d chunks preloaded; %d per-file module preloads dropped' % (len(pre), n0))
PY
rm -f "$OUT"/academy/_k*.js # the group stubs: nothing loads them
for f in "$OUT"/academy/*.b.js "$OUT"/academy/c-*.js; do node --input-type=module --check < "$f" || { echo "bundle broke $f"; exit 1; }; done
echo "bundle: game.b.js $(( $(wc -c < "$OUT/academy/game.b.js") / 1024 )) KB + $(ls "$OUT"/academy/c-*.js | wc -l) lazy chunks"
# the page's own stylesheet is minified too (esbuild's CSS loader), and HTML comments go; the page stays one file
hb=$(wc -c < "$OUT/academy/index.html")
python3 - "$OUT/academy/index.html" "$ESB" <<'PY'
import re, subprocess, sys, shlex
p, esb = sys.argv[1], shlex.split(sys.argv[2])
s = open(p, encoding='utf-8').read()
def css(m):
    r = subprocess.run(esb + ['--loader=css', '--minify', '--log-level=error'], input=m.group(2), capture_output=True, text=True)
    return m.group(1) + (r.stdout.strip() if r.returncode == 0 and r.stdout.strip() else m.group(2)) + m.group(3)
s = re.sub(r'(<style[^>]*>)(.*?)(</style>)', css, s, flags=re.S)
s = re.sub(r'<!--(?!\[if).*?-->', '', s, flags=re.S)
# rec 14: the big stylesheet moves to its own file, so a deploy that changes only code or only styles doesn't re-download
# the other with the page; the service worker keeps it with the code (same version, swapped together)
import hashlib, os
m = max(re.finditer(r'<style>(.*?)</style>', s, flags=re.S), key=lambda m: len(m.group(1)), default=None)
if m and len(m.group(1)) > 50000:
    body = m.group(1); h = hashlib.sha1(body.encode('utf-8')).hexdigest()[:10]
    open(os.path.join(os.path.dirname(p), 'app.css'), 'w', encoding='utf-8').write(body)
    # rec 351: the title gate paints before app.css arrives. The few rules the plain-markup title and loading screen need
    # (fonts, root colors, html/body, .fe/.boot/.bootGate/.bg*, #loading, [hidden]) are inlined; everything else on the
    # page stays hidden until app.css lands; app.css loads without blocking the paint, and the game's code (already
    # downloading through modulepreload) starts only once the stylesheet is in, so no code ever measures an unstyled page
    def blocks(t):
        out, i, n = [], 0, len(t)
        while i < n:
            j = t.find('{', i)
            if j < 0: break
            d, k = 1, j + 1
            while k < n and d:
                if t[k] == '{': d += 1
                elif t[k] == '}': d -= 1
                k += 1
            out.append((t[i:j].strip(), t[j + 1:k - 1])); i = k
        return out
    KEEP = re.compile(r'(\.fe\b|\.boot|\.bg[A-Z]|#loading\b|#bootFail|\[hidden\])')
    BASE = re.compile(r'^(:root|html|body|html,body|body,html|\*|\*,:after,:before|\*,:before,:after)$')
    def crit(t):
        r = []
        for sel, body2 in blocks(t):
            if sel.startswith('@font-face') or (not sel.startswith('@') and (BASE.match(sel) or KEEP.search(sel))): r.append(sel + '{' + body2 + '}')
            elif sel.startswith('@media') or sel.startswith('@supports'):
                inner = crit(body2)
                if inner: r.append(sel + '{' + inner + '}')
        return ''.join(r)
    cr = crit(body) + 'html:not(.cssOn) body>:not(#fe):not(#loading):not(script):not(#bootFail){visibility:hidden}'
    href = 'app.css?v=' + h
    tag = ('<style>' + cr + '</style><link rel="stylesheet" id="appCss" href="' + href + '" media="print" onload="this.media=\'all\';document.documentElement.classList.add(\'cssOn\');if(window.__cssGo){window.__cssGo();window.__cssGo=null}" onerror="this.onload()">')
    s = s[:m.start()] + tag + s[m.end():]
    mm = re.search(r'<script type="module" src="game\.b\.js"([^>]*)></script>', s)
    assert mm, 'the game script tag changed; update tools/build-site.sh (rec 351)'
    loader = ('<link rel="modulepreload" href="game.b.js" fetchpriority="high"><script>(function(){function go(){var x=document.createElement(\'script\');x.type=\'module\';x.src=\'game.b.js\';document.body.appendChild(x)}'
              'var l=document.getElementById(\'appCss\');if(l&&l.media===\'all\')go();else window.__cssGo=go})()</script>')
    s = s[:mm.start()] + loader + s[mm.end():]
    print('page: %d KB of title CSS inlined, app.css loads without blocking the first paint' % (len(cr) // 1024))
open(p, 'w', encoding='utf-8').write(s)
PY
# rec 41: the game's own fonts also as WOFF2 (Brotli inside, about a quarter smaller than WOFF). The page asks for
# WOFF2 first and keeps WOFF as the fallback. Needs fontTools with brotli; without them the fonts stay WOFF only.
python3 - "$OUT/academy" <<'PY' || true
import os, re, sys
root = sys.argv[1]
try:
    from fontTools.ttLib import TTFont; import brotli  # noqa: F401
except Exception as e:
    print('fonts: WOFF only (' + type(e).__name__ + ')'); sys.exit(0)
done = []
for f in sorted(os.listdir(os.path.join(root, 'fonts'))):
    if not f.endswith('.woff'): continue
    t = TTFont(os.path.join(root, 'fonts', f)); t.flavor = 'woff2'; t.save(os.path.join(root, 'fonts', f + '2')); done.append(f)
p = os.path.join(root, 'index.html'); s = open(p, encoding='utf-8').read()
for f in done:
    s = s.replace('href="fonts/%s" as="font" type="font/woff"' % f, 'href="fonts/%s2" as="font" type="font/woff2"' % f)
    s = re.sub(r"url\((['\"]?)fonts/%s\1\) format\((['\"])woff\2\)" % re.escape(f), "url(fonts/%s2) format('woff2'),url(fonts/%s) format('woff')" % (f, f), s)
open(p, 'w', encoding='utf-8').write(s)
a = sum(os.path.getsize(os.path.join(root, 'fonts', f)) for f in done); b = sum(os.path.getsize(os.path.join(root, 'fonts', f + '2')) for f in done)
print('fonts: %d as WOFF2, %d KB -> %d KB' % (len(done), a // 1024, b // 1024))
PY
echo "page $((hb / 1024)) KB -> $(( $(wc -c < "$OUT/academy/index.html") / 1024 )) KB"
# a syntax check of every built module, the same one used before every push
for f in "${mods[@]}"; do node --input-type=module --check < "$f" || { echo "build broke $f"; exit 1; }; done
# the code manifest the service worker installs from (optimization rec 2): every built script and stylesheet with a hash of
# its contents, so a new version downloads only what changed and swaps in all at once
python3 - "$OUT/academy" "$BID" <<'PY'
import hashlib, json, os, sys
root, v = sys.argv[1], sys.argv[2]; files = {}
for d, _, fs in os.walk(root):
    for f in fs:
        if not f.endswith(('.js', '.css')) or f == 'sw.js': continue
        if f.endswith('.js') and d == root and not (f.endswith('.b.js') or f.startswith(('c-', 'tale_'))): continue  # bundled: the page never loads the per-file copy
        p = os.path.join(d, f); rel = os.path.relpath(p, root).replace(os.sep, '/')
        if rel.startswith(('music/', 'howto/')): continue
        files[rel] = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:16]
for rel in ('../config.js',):  # shared with the site root, loaded by the page at boot (db.js is in the bundle)
    p = os.path.join(root, rel)
    if os.path.exists(p): files[rel] = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:16]
json.dump({'v': v, 'files': dict(sorted(files.items()))}, open(os.path.join(root, 'precache.json'), 'w'), separators=(',', ':'))
print('precache.json:', len(files), 'files')
PY
# rec 72: shipped JSON loses its whitespace; rec 52: the study data the page prefetches is named with a hash of its
# contents, so the copy the service worker keeps is always the one this version of the code expects
python3 - "$OUT" <<'PY'
import hashlib, json, os, re, sys
out = sys.argv[1]; n = 0; saved = 0
for dp, _, fs in os.walk(out):
    for f in fs:
        if not f.endswith('.json') or f in ('precache.json', 'manifest.json'): continue
        p = os.path.join(dp, f); b = os.path.getsize(p)
        try: d = json.load(open(p, encoding='utf-8'))
        except Exception: continue
        json.dump(d, open(p, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False); n += 1; saved += b - os.path.getsize(p)
h = os.path.join(out, 'academy', 'index.html'); s = open(h, encoding='utf-8').read(); V = {}
for u in ('../fa.json', 'facts_fa.json'):
    p = os.path.normpath(os.path.join(out, 'academy', u))
    if os.path.exists(p): V[u] = '?v=' + hashlib.sha1(open(p, 'rb').read()).hexdigest()[:10]
s2 = s.replace("window.__pre[u] = fetch(u, {", "window.__pre[u] = fetch(u + (" + json.dumps(V, separators=(',', ':')) + "[u] || ''), {", 1)
if s2 != s: open(h, 'w', encoding='utf-8').write(s2)
print('json: %d files minified, %d KB smaller; study data versioned: %s' % (n, saved // 1024, 'yes' if s2 != s else 'NO (prefetch line changed?)'))
PY
python3 tools/buildreport.py "$OUT" || true
echo "built $OUT: ${#mods[@]} modules, ${#classic[@]} classic scripts, scripts $((before / 1024)) KB -> $((after / 1024)) KB"
