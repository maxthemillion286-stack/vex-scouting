"""Dev check (app 2.66): a refused part is left out and the match sent again.
Run: python3 desktop/dev/skip.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import vex_trainer as T
ok = fail = 0
def check(name, cond, detail=''):
    global ok, fail
    if cond: ok += 1
    else: fail += 1; print('  FAIL', name, detail)
class Site:
    def __init__(self, refuse): self.refuse, self.sent = list(refuse), []
    def post(self, body):
        self.sent.append(sorted(body['rec']))
        for err, key in T.REC_EXTRAS.items():
            if key in body['rec'] and err in self.refuse:
                return {'error': err}
        return {'ok': True}
s = Site(['bad fingerprints'])
r = T.post_rec(s, '1', {'id': '2'}, {'f': [1], 'em': [1], 'cr': [2]})
check('refused for its fingerprints: sent again without them, and saved', r.get('ok') and len(s.sent) == 2 and 'em' not in s.sent[1] and 'cr' in s.sent[1], str(s.sent))
s = Site(['bad fingerprints', 'bad carried'])
check('two bad parts: both left out', T.post_rec(s, '1', {'id': '2'}, {'f': [1], 'em': [1], 'cr': [2]}).get('ok') and len(s.sent) == 3)
class No:
    sent = 0
    def post(self, body): No.sent += 1; return {'error': 'bad frames'}
check('refused for something it cannot leave out: not sent over and over', T.post_rec(No(), '1', {'id': '2'}, {'f': [1]}).get('error') == 'bad frames' and No.sent == 1)
check('three matches of a stream with no robots and none found: the rest are skipped', T.STREAM_MISSES == 3 and T.SKIP_STREAM.startswith('skipped'))
print('skip checks: %d ok, %d failing' % (ok, fail))
sys.exit(1 if fail else 0)
