"""Dev check (app 2.64): scouting first, newest first.
Run: python3 desktop/dev/order.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import vex_trainer as T
ok = fail = 0
def check(name, cond, detail=''):
    global ok, fail
    if cond: ok += 1
    else: fail += 1; print('  FAIL', name, detail)
D = 86400000
todo = {
    'oldBig':   [('1', {'id': str(i), 't': 1 * D + i}) for i in range(40)],
    'newest':   [('2', {'id': '50', 't': 30 * D})],
    'scoutOld': [('3', {'id': '60', 't': 5 * D, 'pri': 1})],
    'scoutNew': [('4', {'id': '70', 't': 20 * D, 'pri': 1}), ('4', {'id': '71', 't': 20 * D + 5})],
}
got = [v for v, _ in T.job_order(todo)]
check('scouting first, its newest first; then the rest, newest first', got == ['scoutNew', 'scoutOld', 'newest', 'oldBig'], str(got))
check('within a video, matches stay in their order', [j['id'] for _, j in dict(T.job_order(todo))['oldBig']][:3] == ['0', '1', '2'])
check('jobs from an older website (no t, no pri) still go', [v for v, _ in T.job_order({'a': [('1', {'id': '1'})], 'b': [('1', {'id': '2'}), ('1', {'id': '3'})]})] == ['b', 'a'])
print('order checks: %d ok, %d failing' % (ok, fail))
sys.exit(1 if fail else 0)
