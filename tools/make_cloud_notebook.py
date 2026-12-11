# Writes cloud/VEX_Tracker_Cloud.ipynb (v208). Run from the repo root: python3 tools/make_cloud_notebook.py
import json, os
md = lambda t: {'cell_type': 'markdown', 'metadata': {}, 'source': t.strip('\n').splitlines(True)}
code = lambda t: {'cell_type': 'code', 'metadata': {}, 'execution_count': None, 'outputs': [], 'source': t.strip('\n').splitlines(True)}
cells = [
md("""
# VEX Tracker on a free cloud computer

Runs the desktop app's tracker on a cloud graphics card: it takes the matches the website asked for (**Scout these teams** first, newest first), watches them, and sends what it saw to the website, the same as the app on your own computer. It stops when everything the website asked for is done, so your free hours are not spent waiting; a session can run up to 12 hours.

**Once:**
1. Make a Kaggle account and verify your phone number (Kaggle needs it for graphics cards and internet).
2. In this notebook: **Settings → Accelerator → GPU T4 x2** (or P100), and **Settings → Internet → on**.
3. **Add-ons → Secrets → Add secret**, label `VEX_ADMIN_KEY`, value: your admin key. Tick it on for this notebook. The key is kept in your Kaggle account; it is used only to send results to your website.

**Each time:** **Save Version → Save & Run All (Commit)**. It then runs on Kaggle's computers with this tab closed; open the version's log to watch it. (Pressing *Run All* also works, but stops when you close the tab.)

The first step checks that YouTube lets this computer download. YouTube sometimes refuses cloud computers ("Sign in to confirm you're not a bot"); if it does, this cannot work here, and it says so straight away.
"""),
code("""
# 1. A graphics card?
import subprocess
r = subprocess.run(['nvidia-smi', '--query-gpu=name,memory.total', '--format=csv,noheader'], capture_output=True, text=True)
print('Graphics card:', r.stdout.strip() or 'none. Turn it on: Settings, Accelerator, GPU. (Without one it still runs, far slower.)')
"""),
code("""
# 2. What the tracker needs, and the newest tracker from the website.
SITE = 'https://vex-scouting-by-max.vercel.app'
import subprocess, sys, os, urllib.request
subprocess.run([sys.executable, '-m', 'pip', 'uninstall', '-y', '-q', 'onnxruntime'], capture_output=True)
subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'onnxruntime-gpu', 'opencv-python-headless', 'numpy', 'yt-dlp[default]'], check=True)
os.makedirs('/kaggle/working/vex' if os.path.isdir('/kaggle') else 'vex', exist_ok=True)
APP = os.path.abspath('/kaggle/working/vex' if os.path.isdir('/kaggle') else 'vex')
urllib.request.urlretrieve(SITE + '/desktop/vex_trainer.py', os.path.join(APP, 'vex_trainer.py'))
import onnxruntime as ort
print('Tracker fetched. Graphics card usable for finding robots:', 'CUDAExecutionProvider' in ort.get_available_providers())
"""),
code("""
# 3. The admin key, from this notebook's secrets (never typed into the notebook itself).
import json
key = ''
try:
    from kaggle_secrets import UserSecretsClient
    key = UserSecretsClient().get_secret('VEX_ADMIN_KEY')
except Exception:
    try:
        from google.colab import userdata
        key = userdata.get('VEX_ADMIN_KEY')
    except Exception:
        pass
if not key:
    raise SystemExit('No admin key: Add-ons, Secrets, add VEX_ADMIN_KEY, and tick it on for this notebook.')
cpus = os.cpu_count() or 4
cfg = {'site': SITE, 'key': key, 'workers': max(1, min(4, cpus // 2)), 'workers_chosen': True,
       'think': False,        # the vision model needs its own download and memory; plates and fingerprints do the job here
       'hw_decode': False, 'keep_videos': False}
with open(os.path.join(APP, 'config.json'), 'w') as f:
    json.dump(cfg, f)
print('Ready:', cfg['workers'], 'matches at a time.')
"""),
code("""
# 4. Does YouTube let this computer download? Checked on a stream the website asked for.
import json, urllib.request
def site_get(q):
    with urllib.request.urlopen(SITE + '/api/tracker' + q, timeout=60) as r:
        return json.load(r)
vid = None
for ev in site_get('?jobs=1').get('events') or []:
    lst = site_get('?jobs=' + str(ev)).get('list') or []
    if lst:
        vid = lst[0]['vid']
        break
if not vid:
    print('The website has not asked for anything yet. On the website: open your coming competition in the Jumper, Robot tracker box, "Scout these teams". Then run this again.')
else:
    import yt_dlp
    try:
        with yt_dlp.YoutubeDL({'quiet': True, 'no_warnings': True, 'skip_download': True}) as y:
            info = y.extract_info('https://www.youtube.com/watch?v=' + vid, download=False)
        print('YouTube lets this computer download (%s, %d formats). Go on to step 5.' % (info.get('title', vid)[:60], len(info.get('formats') or [])))
    except Exception as e:
        msg = str(e)
        if 'confirm' in msg and 'bot' in msg:
            print('YouTube refuses this cloud computer ("Sign in to confirm you are not a bot"). Tracking cannot work here today;')
            print('try again another day (a different session gets a different address), or track on your own computer.')
        else:
            print('Could not read the stream:', msg[:300])
"""),
code("""
# 5. Track: the scouting matches first, newest first. It stops when everything the website asked for
#    is done, so the free hours are not spent waiting (run it again for new work).
import subprocess, sys
p = subprocess.Popen([sys.executable, '-u', 'vex_trainer.py', '--track', '--once'], cwd=APP, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
for line in p.stdout:
    print(line, end='')
p.wait()
"""),
]
nb = {'cells': cells, 'metadata': {'kernelspec': {'display_name': 'Python 3', 'language': 'python', 'name': 'python3'}, 'language_info': {'name': 'python'},
      'kaggle': {'accelerator': 'nvidiaTeslaT4', 'isInternetEnabled': True, 'isGpuEnabled': True}}, 'nbformat': 4, 'nbformat_minor': 5}
os.makedirs('cloud', exist_ok=True)
with open('cloud/VEX_Tracker_Cloud.ipynb', 'w') as f:
    json.dump(nb, f, indent=1)
print('written')
