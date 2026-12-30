"""Whose lessons have our own subtitles: the list of the channels to ask before publishing. python3 tools/subtitle_channels.py [language]      -> work/channels-to-ask.md (not in git)"""
import json, sys, collections
NAMES = {'FZOwHqedsQA': '邦楽ジャーナル Hōgaku Journal: interview with Sawai Tadao, once sold as a bonus disc, so not a lesson; look at it first'}
L = sys.argv[1] if len(sys.argv) > 1 else 'hu'; y = json.load(open('data/youtube.json')); C = collections.defaultdict(list)
own = json.load(open(f'languages/{L}/subtitles/list.json')); own = list(own) if isinstance(own, dict) else [q if isinstance(q, str) else q.get('id') for q in own]
for v in sorted(set(own) | set(json.load(open(f'languages/{L}/subtitles/popup.json')))): C[NAMES.get(v) or (y.get(v) or [''])[0] or '(channel not known)'].append(v)
with open('work/channels-to-ask.md', 'w') as f:
    f.write(f'# Channels whose lessons have our own {L} subtitles\n\nNobody has been asked yet unless it says so here in `JEGYZETEK.md`. {sum(map(len, C.values()))} films, {len(C)} channels.\n\n| Channel | Films | Ids |\n|---|---|---|\n')
    for k, v in sorted(C.items(), key=lambda q: -len(q[1])): f.write(f'| {k.replace("|", "/")} | {len(v)} | {", ".join(v)} |\n')
print(len(C), 'channels,', sum(map(len, C.values())), 'films')
