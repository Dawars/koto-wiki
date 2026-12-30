# How the movements were measured

The films of the technique pages replay movements measured on lesson videos. This folder keeps the method, not a finished program: the scripts need the lesson videos, which are not in this repository and must not be added, and paths are shortened to `WIKI/` (this repository), `KOTO/` (the koto game), `WORK/` and `CACHE/`.

| Step | Script |
|---|---|
| Strings of the lesson's koto to a fraction of a pixel, its shape and the camera of every picture | `string_lines.py`, `strings_full.py`, `koto_ba.py`, `koto_ba3.py`, `koto_b.py` (left hand), `camera3.py` |
| Hand in every picture: Apple's hand points, SAM 3D Body, rings and picks by SAM 3 | `hmr.py`, `read_hmr.py`, `sam_mask.py` |
| Our hand fitted to all of that: picks on the strings that sound, nothing in the wood or the end bridge, no finger inside another | `fit_hand.py`, `overlap.py`, `geom.py`, `fk.py`, `auto.py`, `left_hand.py`, `finger_fit.py` |
| How far picture and sound are apart in each lesson | `delay.py`, `onsets.py` |
| The films put together from the measured pieces, tips exactly on the strings of the film's koto | `film.py`, `films.py`; `collect.py` writes `../times.mjs` and the resting left hand |
| How the flesh swells and folds when fingers bend: the pose correctives of the body model (Meta's Momentum Human Rig, Apache 2.0), packed into `../flesh.bin.gz` | `flesh.py` |
| Checks: fingers in each other and hand in the wood on the skin that is drawn, speeds, film beside lesson | `self_intersection.py`, `final_check.py`, `takes.py`, `side_by_side.py`, `filmcheck.py` |

**Second round (27 December 2026):** two things were done to the measured movements before they went into `../mozgas`. First a calmer movement within about a millimetre of the measured one, with the least jerk. Then a correction by OpenAI's Codex: the real skin, nails and picks clear the wood, the end bridges and the thirteen movable bridges in every picture (14 652, at least 0.2 mm); the corner of the pick is within 0.04 mm of the string that sounds, a bare finger within 0.03 mm, a pressing pad within 0.18 mm. In staccato the left hand damps the sounding side, harmonics are touched exactly half-way, and in pizzicato the thumb can be seen. For pressed strings the files carry the real points of contact (`padKnots`), which `../pressing.mjs` hands to the renderer; without it a string would sag below the finger. Index and middle finger press the same string, as the teachers do, so from above the middle finger half covers the index; at the hardest moments they overlap by up to 2.4 mm (`utannyomas-1`). These are distances in the model, not a claim about how exactly the teacher was measured. The tools of this round are not in the repository.

**Third round (28 December 2026): the hands measured anew.** The first measurement guessed every picture by itself. Its fingers trembled by millimetres, single pictures jumped by up to 6 cm, and the second round could only take away what was too small to see. Now:

- **One hand and one movement for a whole lesson moment.** A network trained for koto hands finds 336 points of hand, rings and picks in every picture; one shape of hand, one set of picks and one smooth movement are fitted to all pictures of the moment together. It had never seen this teacher, so it was checked by eye over the lesson pictures, the quickest strokes included.
- **The size of the hand** is the same for a teacher in all moments, found where picks touch strings whose place is known (0.91 of our hand for the right hand, 0.935 for the left hand of the other lesson).
- **The tip of the pick counts, not the angles.** The teacher's hand and picks have other sizes than ours, so our hand reaches for the measured tips.
- **When a string is plucked, touched, pressed and let go** is read from the hand itself. The sounds of the films did not move.
- **Smooth joins.** Where one lesson moment follows another, the hand passes over in about 0.4 s. Before, it could jump within one picture.
- **The ring finger rests** on a string wherever the teacher's does, and the resting left hand is a moment in which the teacher rests.

The correction and the check of the second round (Codex) ran again on the new movements: all 43 films pass. Largest sudden change of a joint while nothing is plucked: 62 mm before, now 9 mm, in the middle over the films 9.9 mm before, now 3.0 mm. The tools of this round are not in the repository either.

**Uchizume (29 December 2026)** was measured the same way from another lesson (P6dQ2FD22eQ, 9:30 to 10:00), with three differences:

- **The camera** was worked out from that koto's own strings, their starts at the end bridge, and the bridges of strings 8 to 13, whose spacing follows from the tuning. The lens is the least certain part. A check that does not depend on it: with one size of hand (0.825 of ours) both picks lie on strings 1 and 2 at once, in the moment when the teacher leaves the hand down.
- **The string meets the base of the pick**, beside the ring, not its corner. The builder, the correction and the check use that point for this film (0.04 mm off at most).
- **The teacher's joint angles were kept** and only the place of our bigger hand was changed, as the fingers are nearly straight. The strikes are 587.80, 588.54 and 586.12 s of the lesson, each at its own speed: about 1 m/s down, one picture of contact, and up again. The waits between them are a little longer or shorter than hers.

Results: `../movements/<film>.json` (place and direction of the wrist and the angles of all joints, 60 a second) and `../times.mjs` (what sounds when). Distances along the strings are the least certain: the lessons look along them, so the hand plays 4 cm from the end bridge unless a film says otherwise.

Hidden fingers are the other weak spot: where the camera does not see ring and little finger, they follow from the pictures before and after.
