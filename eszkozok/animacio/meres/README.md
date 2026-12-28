# How the movements were measured

The films of the technique pages replay movements measured on lesson videos. This folder keeps the method, not a finished program: the scripts need the lesson videos, which are not in this repository and must not be added, and paths are shortened to `WIKI/` (this repository), `KOTO/` (the koto game), `WORK/` and `CACHE/`.

| Step | Script |
|---|---|
| Strings of the lesson's koto to a fraction of a pixel, its shape and the camera of every picture | `hurvonal.py`, `hur2.py`, `koto_ba.py`, `koto_ba3.py`, `koto_b.py` (left hand), `kampont3.py` |
| Hand in every picture: Apple's hand points, SAM 3D Body, rings and picks by SAM 3 | `hmr.py`, `hmrolv.py`, `sam_maszk.py` |
| Our hand fitted to all of that: picks on the strings that sound, nothing in the wood or the end bridge, no finger inside another | `befog.py`, `szet.py`, `geom.py`, `fk.py`, `auto.py`, `bal.py`, `ujfit.py` |
| How far picture and sound are apart in each lesson | `keses.py`, `hangok.py` |
| The films put together from the measured pieces, tips exactly on the strings of the film's koto | `film.py`, `filmek.py`; `osszeir.py` writes `../idok.mjs` and the resting left hand |
| How the flesh swells and folds when fingers bend: the pose correctives of the body model (Meta's Momentum Human Rig, Apache 2.0), packed into `../husom.bin.gz` | `husom.py` |
| Checks: fingers in each other and hand in the wood on the skin that is drawn, speeds, film beside lesson | `egymasban.py`, `vegcheck.py`, `takek.py`, `parok.py`, `filmcheck.py` |

**Second round (27 December 2026):** two things were done to the measured movements before they went into `../mozgas`. First a calmer movement within about a millimetre of the measured one, with the least jerk. Then a correction by OpenAI's Codex: the real skin, nails and picks clear the wood, the end bridges and the thirteen movable bridges in every picture (14 652, at least 0.2 mm); the corner of the pick is within 0.04 mm of the string that sounds, a bare finger within 0.03 mm, a pressing pad within 0.18 mm. In staccato the left hand damps the sounding side, harmonics are touched exactly half-way, and in pizzicato the thumb can be seen. For pressed strings the files carry the real points of contact (`padKnots`), which `../nyomas.mjs` hands to the renderer; without it a string would sag below the finger. Index and middle finger press the same string, as the teachers do, so from above the middle finger half covers the index; at the hardest moments they overlap by up to 2.4 mm (`utannyomas-1`). These are distances in the model, not a claim about how exactly the teacher was measured. The tools of this round are not in the repository.

Results: `../mozgas/<film>.json` (place and direction of the wrist and the angles of all joints, 60 a second) and `../idok.mjs` (what sounds when). Distances along the strings are the least certain: the lessons look along them, so the hand plays 4 cm from the end bridge unless a film says otherwise.

Hidden fingers are the other weak spot: ring and little finger are mostly guessed by the body model. In thumb strokes the ring finger lies beside the middle finger; flips of single pictures are taken out (`calm` in `film.py`).
