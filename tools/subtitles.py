"""Makes the .vtt files from languages/<code>/subtitles/subtitles.txt.
The times in the text were read off the speech recognizer's time for every character; a line stays until the speaker has finished the sentence, measured in the sound,
and a little longer; if the next line comes soon, it stays until that one.
python3 subtitles.py <folder with words/<id>.json, out/<id>.b.json (sentences with start and end) and wav/<id>.wav (16 kHz mono)> [language code, hu if left out]"""
import sys, json, os, wave, struct, math
W, L = sys.argv[1], (sys.argv[2:] or ['hu'])[0]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'languages', L, 'subtitles')
videos, cur = [], None
for l in open(os.path.join(D, 'subtitles.txt'), encoding='utf8'):
    l = l.rstrip('\n')
    if l.startswith('# '): i, page, group, title = [x.strip() for x in l[2:].split('|')]; cur = dict(id=i, oldal=page, csoport=group, cim=title, ki='Hasegawa 長谷川慎, 教育芸術社', c=[]); videos.append(cur)
    elif l.strip(): t, s = l.split(' ', 1); cur['c'].append([float(t), s])
MEGJ = {'hu': 'NOTE Gepi leirat es gepi forditas, senki sem ellenorizte.'}.get(L, 'NOTE Written down and translated by a computer. Nobody has checked it.')
f = lambda t: f'{int(t//3600):02d}:{int(t//60)%60:02d}:{t%60:06.3f}'
far = 0
def loud(i):
    # loudness in steps of 25 ms, and the level that counts as silence in this film
    w = wave.open(os.path.join(W, 'wav', i + '.wav')); d = w.readframes(w.getnframes()); x = struct.unpack(f'<{len(d)//2}h', d)
    r = [math.sqrt(sum(v * v for v in x[k:k+400]) / 400) for k in range(0, len(x) - 400, 400)]; q = sorted(r)
    return r, max(q[len(q)//10] * 2.5, q[len(q)*9//10] * .06)
def finish(r, silent, t, most=4.0):
    # the first pause of 0.35 s after t: there the sentence is over
    k = int(t / .025); run = 0
    for j in range(k, min(len(r), k + int(most / .025))):
        run = run + 1 if r[j] < silent else 0
        if run >= 14: return (j - 13) * .025
    return min(len(r) * .025, t + most)
for v in videos:
    ch = [c for c in json.load(open(os.path.join(W, 'words', v['id'] + '.json'))) if c[1].strip(' 。、')]; 
    for ghost in ('ご視聴', '視聴ありがとう'):      # words the recognizer invents over the silence at the end
        k = ''.join(c[1] for c in ch).find(ghost)
        if k >= 0:
            n = 0
            for j, c in enumerate(ch):
                if n >= k: ch = ch[:j]; break
                n += len(c[1])
    T = [c[0] for c in ch]
    R, silent = loud(v['id']); S = [(x['s'], x['e']) for x in json.load(open(os.path.join(W, 'out', v['id'] + '.b.json'))) if 'ご視聴' not in x['t'] and x['t'] not in ('音楽', '箏の奏法。')]
    starts = [max(0, round(t - .1, 2)) for t, _ in v['c']]
    for k, (t, x) in enumerate(v['c']):
        if min(abs(t - y) for y in T) > .7: far += 1; print(v['id'], t, 'no speech at this time in the transcript:', x[:50])
    out = ['WEBVTT', 'Language: ' + L, '', MEGJ, '']
    for k, (t, s) in enumerate(v['c']):
        a = starts[k]; nxt = starts[k+1] if k + 1 < len(starts) else len(R) * .025
        last = max([x for x in T if a <= x < nxt - .1] + [e - .3 for b, e in S if b - 1.5 <= a and a < e <= nxt + .3] + [a + .5])      # last syllable, or the end of the recognizer's sentence
        z = max(finish(R, silent, last) + 1.7, a + max(3, len(s) / 13))
        if nxt - z < 4: z = nxt - .04
        z = min(z, nxt - .04)
        if len(s) / (z - a) > 21: print(v['id'], t, f'fast to read: {len(s)/(z-a):.0f} characters a second', s[:60])
        out += [f'{f(a)} --> {f(z)}', s, '']
    open(os.path.join(D, v['id'] + f'.{L}.vtt'), 'w', encoding='utf8').write('\n'.join(out))
json.dump([{k: v[k] for k in ('id', 'cim', 'ki', 'csoport', 'oldal')} for v in videos], open(os.path.join(D, 'list.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(videos), 'films,', sum(len(v['c']) for v in videos), 'lines,', far, 'lines to look at')
