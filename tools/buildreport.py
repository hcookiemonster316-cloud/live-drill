#!/usr/bin/env python3
# What a player downloads, measured on the built site (optimization recs 66-68, 85, 100, from the compression research):
# the boot download against the 5 MB "excellent" budget web portals use, how deep the boot import graph goes (Chrome's
# guidance: unbundled modules are fine to about depth 5), any code file over the 512 KB per-file guidance, inline scripts
# (they get no code cache), images nothing refers to, and the bandwidth one new player costs against GitHub Pages' 100 GB
# a month. A report only: it prints and never fails the build (the CI budget test does that).
#   tools/buildreport.py [site-dir]       (default: _site)
import gzip, os, re, sys, json
site = sys.argv[1] if len(sys.argv) > 1 else '_site'; root = os.path.join(site, 'academy')
def size(p): return os.path.getsize(p) if os.path.exists(p) else 0
def gz(p):
    try: return len(gzip.compress(open(p, 'rb').read(), 9))
    except Exception: return 0
html = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
boot = ['index.html'] + re.findall(r'rel="modulepreload" href="([^"]+)"', html) + re.findall(r'rel="stylesheet" href="([^"?]+)', html) + re.findall(r'rel="preload" href="([^"]+)"', html)
boot += [u for u in re.findall(r"\['([^\]]+)'\]\.forEach\(function \(u\) \{ window\.__pre", html) for u in u.split("', '")]
first = 'music/title_1.opus'; boot.append(first)
raw = sum(size(os.path.join(root, f)) for f in boot); wire = sum(gz(os.path.join(root, f)) if not f.endswith(('.opus', '.mp3', '.woff', '.woff2')) else size(os.path.join(root, f)) for f in boot)
print('boot download: %d files, %.1f MB raw, about %.1f MB on the wire (budget 5 MB: %s)' % (len(boot), raw / 1048576, wire / 1048576, 'ok' if wire < 5 * 1048576 else 'OVER'))
# import depth of the boot graph (shortest import chain to each module, the waterfall without modulepreload)
src = 'academy'; lvl = {'game.js': 0}; q = ['game.js']
while q:
    f = q.pop(0)
    try: s = open(os.path.join(src, f), encoding='utf-8').read()
    except Exception: continue
    for m in re.findall(r"^\s*import\s[^'\"]*['\"](\.\/[^'\"]+)['\"]", s, flags=re.M):
        g = os.path.normpath(m).replace(os.sep, '/')
        if g not in lvl: lvl[g] = lvl[f] + 1; q.append(g)
d = max(lvl.values()); print('boot import graph: %d modules, %d levels deep%s' % (len(lvl), d, ' (modulepreload flattens it to one round trip)' if 'modulepreload' in html else ''))
big = sorted(((size(os.path.join(dp, f)), os.path.relpath(os.path.join(dp, f), root)) for dp, _, fs in os.walk(root) for f in fs if f.endswith(('.js', '.css', '.json')) and size(os.path.join(dp, f)) > 512 * 1024), reverse=True)
print('files over 512 KB: ' + (', '.join('%s %d KB' % (n, b // 1024) for b, n in big) or 'none'))
inl = [len(m) for m in re.findall(r'<script>(.*?)</script>', html, flags=re.S)]
print('inline scripts: ' + ', '.join('%.1f KB' % (n / 1024) for n in inl) + (' (one over 4 KB: move it to a module)' if any(n > 4096 for n in inl) else ''))
text = ''.join(open(os.path.join(dp, f), encoding='utf-8', errors='ignore').read() for dp, _, fs in os.walk(root) for f in fs if f.endswith(('.js', '.html', '.css', '.json')))
unref = [os.path.relpath(os.path.join(dp, f), root) for dp, _, fs in os.walk(root) for f in fs if f.endswith(('.png', '.jpg', '.webp', '.svg', '.gif')) and os.path.splitext(f)[0] not in text]
print('images nothing refers to: ' + (', '.join(unref) or 'none'))
mus = sum(size(os.path.join(root, 'music', f)) for f in os.listdir(os.path.join(root, 'music')) if f.endswith('.opus'))
code = sum(gz(os.path.join(dp, f)) for dp, _, fs in os.walk(root) for f in fs if f.endswith(('.js', '.css', '.html', '.json')))
per = (code + mus) / 1048576; print('one new player who hears everything: about %.0f MB (code %.1f MB on the wire, Opus music %.0f MB); GitHub Pages\' 100 GB a month covers about %d such players' % (per, code / 1048576, mus / 1048576, 100 * 1024 / per))
# rec 463: what a returning player downloads after this deploy. The service worker fetches only the code files whose hash
# in precache.json changed, plus the page and the manifest itself. Compared with PREV_PRECACHE (a precache.json, a built
# site folder or a URL; the deploy workflow keeps the last deploy's manifest in the Actions cache), else the github.io
# address on GitHub Actions, e.g. PREV_PRECACHE=/tmp/last_site tools/buildreport.py _site; locally the last build's manifest is kept
# in $TMPDIR/patrolcity_last_precache.json and used when nothing else is given.
LAST = os.path.join(os.environ.get('TMPDIR', '/tmp'), 'patrolcity_last_precache.json')
def prev_manifest():
    src = os.environ.get('PREV_PRECACHE', '')
    if not src and os.environ.get('GITHUB_REPOSITORY'):
        o, r = os.environ['GITHUB_REPOSITORY'].split('/', 1); src = 'https://%s.github.io/%s/academy/precache.json' % (o.lower(), r)
    if not src and os.path.exists(LAST): src = LAST  # the last local build's manifest
    if not src: return None, 'no earlier manifest (set PREV_PRECACHE)'
    try:
        if src.startswith('http'):
            import urllib.request; return json.loads(urllib.request.urlopen(src, timeout=15).read().decode()), src
        if os.path.isdir(src): src = os.path.join(src, 'academy', 'precache.json') if os.path.isdir(os.path.join(src, 'academy')) else os.path.join(src, 'precache.json')
        return json.load(open(src)), src
    except Exception as e: return None, 'no earlier manifest (%s: %s %s)' % (src, type(e).__name__, getattr(e, 'code', ''))
try:
    cur = json.load(open(os.path.join(root, 'precache.json')))['files']; prev, src = prev_manifest()
    if prev is None: print('returning player downloads: unknown, ' + src)
    else:
        pf = prev.get('files', {}); ch = sorted(f for f, h in cur.items() if pf.get(f) != h)
        b = sum(gz(os.path.join(root, f)) for f in ch) + gz(os.path.join(root, 'index.html')) + gz(os.path.join(root, 'precache.json'))
        tot = sum(gz(os.path.join(root, f)) for f in cur)
        print('returning player downloads %d KB (%d of %d code files changed since %s, %d KB of code in all; plus the page and the manifest)' % (round(b / 1024), len(ch), len(cur), src, round(tot / 1024)))
        if ch: print('  changed: ' + ', '.join('%s %d KB' % (f, round(gz(os.path.join(root, f)) / 1024)) for f in sorted(ch, key=lambda f: -gz(os.path.join(root, f)))[:8]) + (' ...' if len(ch) > 8 else ''))
except Exception as e: print('returning player downloads: not measured (%s)' % e)
if not os.environ.get('GITHUB_ACTIONS'):
    try: import shutil; shutil.copyfile(os.path.join(root, 'precache.json'), LAST)
    except Exception: pass
