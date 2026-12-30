"""Subtitles of the films that open in the floating player.
  python3 tools/popup_subtitles.py work/felugro [language code, hu if left out]
Reads be/<id>.json (lines of the transcript: [start, end of speech, text]) and ki/csomag-*.txt, or <code>-ki/ for another language (translations: "# id", then "number TAB text" or "first-last TAB text").
A line stays until the next one if that comes soon; otherwise until the teacher has finished, and 1.7 s longer.
Writes languages/<code>/subtitles/<id>.<code>.vtt and popup.json."""
import sys, json, os, re, glob
W, L = sys.argv[1], (sys.argv[2:] or ['hu'])[0]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'languages', L, 'subtitles')
own = {v['id'] for v in json.load(open(os.path.join(D, 'list.json'), encoding='utf8'))}; KI = 'ki' if L == 'hu' else L + '-ki'
MEGJ = {'hu': 'NOTE Gepi leirat es gepi forditas, senki sem ellenorizte.'}.get(L, 'NOTE Written down and translated by a computer. Nobody has checked it.')
f = lambda t: f'{int(t//3600):02d}:{int(t//60)%60:02d}:{t%60:06.3f}'
films, fast, lines = {}, 0, 0
for p in sorted(glob.glob(os.path.join(W, KI, 'csomag-*.txt'))):
    i = None
    for l in open(p, encoding='utf8'):
        l = l.rstrip('\n')
        if l.startswith('# '): i = l[2:13]; films[i] = []
        elif l.strip():
            m = re.match(r'(\d+)(?:-(\d+))?\t(.+)$', l); films[i].append((int(m[1]), int(m[2] or m[1]), m[3].strip()))
for i, K in films.items():
    U = json.load(open(os.path.join(W, 'be', i + '.json'), encoding='utf8')); K.sort(); out = ['WEBVTT', 'Language: ' + L, '', MEGJ, '']
    for n, (a, b, t) in enumerate(K):
        s, e = max(0, U[a-1][0] - .1), U[b-1][1]; nxt = max(s + .5, U[K[n+1][0]-1][0] - .1) if n + 1 < len(K) else e + 4
        z = nxt - .04 if nxt - e < 3.2 else min(nxt - .04, max(e + 1.7, s + 3, s + len(t) / 14)); lines += 1; fast += len(t) / (z - s) > 21
        if len(t) > 48 and '\n' not in t:      # two lines, cut near the middle, best after a comma
            c = [k for k, x in enumerate(t) if x == ' ' and .3 < k / len(t) < .7]
            if c: k = min(c, key=lambda k: abs(k - len(t) / 2) - (9 if t[k-1] in ',.:;?!' else 0)); t = t[:k] + '\n' + t[k+1:]
        out += [f'{f(s)} --> {f(z)}', t, '']
    open(os.path.join(D, f'{i}.{L}.vtt'), 'w', encoding='utf8').write('\n'.join(out))
json.dump(sorted(i for i, K in films.items() if K and i not in own), open(os.path.join(D, 'popup.json'), 'w'), indent=0)
print(len(films), 'films,', lines, 'lines,', fast, 'fast to read')
