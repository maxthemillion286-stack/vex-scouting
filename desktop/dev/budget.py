"""Dev check (app 2.63): the vision model on a time budget.
Run: python3 desktop/dev/budget.py"""
import os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import vex_trainer as T
ok = fail = 0
def check(name, cond, detail=''):
    global ok, fail
    if cond: ok += 1
    else: fail += 1; print('  FAIL', name, detail)
tmp = tempfile.mkdtemp()
T.DIRS = {k: os.path.join(tmp, k) for k in ('models', 'videos', 'data', 'build')}
for d in T.DIRS.values(): os.makedirs(d, exist_ok=True)
shots = [('f%d' % i, b'', 4) for i in range(6)]
unsettled = {'f': [[0, 4] + [0] * 40]}
settled = {}; settled['f'] = [[0, 4] + sum(([0] * 9 + [w] for w in (1, 2, 3, 4)), []) for _ in range(2)]
check('not timed yet: all six when the plates did not settle it', len(T.trim_shots(unsettled, shots)) == 6)
for s_ in (60, 70, 50):
    T.vlm_speed_note(s_)
check('its usual time is kept', T.vlm_speed() == 60)
got = T.trim_shots(unsettled, shots)
check('a minute a picture: only what fits in the budget (at least one)', len(got) == 1, str(len(got)))
check('slow, and the plates settled it: none', T.trim_shots(settled, shots) == [])
open(T.vlm_speed_file(), 'w').write('[8, 8, 8]')
check('fast: as many as fit (40 s / 8 s = 5), spread through the match', [x[0] for x in T.trim_shots(unsettled, shots)] == ['f0', 'f1', 'f2', 'f3', 'f4'], str([x[0] for x in T.trim_shots(unsettled, shots)]))
check('fast and settled: two, for what the robots are doing', len(T.trim_shots(settled, shots)) == 2)
check('calm looks are four a second', T.LOOKS_PER_SEC == 4 and T.BURST_PER_SEC == 12)
for _ in range(T.VLM_USELESS):
    T.vlm_use_note(False)
check('eight answers in a row with nothing usable: not asked again this run', T.vlm_useless() and T.trim_shots(unsettled, shots) == [])
T.vlm_use_note(True)
check('one useful answer and it is asked again', not T.vlm_useless())
T.vlm_use_reset()
check('a new run starts it fresh', not T.vlm_useless())
print('budget checks: %d ok, %d failing' % (ok, fail))
sys.exit(1 if fail else 0)
