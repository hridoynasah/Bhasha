"""Generates public/audio/{ja,en}/<key>.mp3 and src/data/audio.json.

Needs: the VOICEVOX engine running on localhost:50021 (Japanese), Windows
System.Speech (English), and ffmpeg. Existing files are kept.
Usage: python scripts/gen-audio.py [speaker_id] [ja,en]
"""
import json, os, subprocess, sys, tempfile, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEXTS = json.load(open(os.path.join(ROOT, 'scripts', 'texts.json'), encoding='utf-8'))
SPEAKER = int(sys.argv[1]) if len(sys.argv) > 1 else 2
VV = 'http://127.0.0.1:50021'
TMP = tempfile.mkdtemp()
KINDS = sys.argv[2].split(',') if len(sys.argv) > 2 else ['ja', 'en']

def to_mp3(wav, out):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af',
                    'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=60',
                    '-ac', '1', '-ar', '24000', '-b:a', '48k', out], check=True)

def ja(key, text):
    q = urllib.request.urlopen(urllib.request.Request(
        f'{VV}/audio_query?' + urllib.parse.urlencode({'text': text, 'speaker': SPEAKER}), method='POST')).read()
    query = json.loads(q)
    query.update(speedScale=0.95, prePhonemeLength=0.05, postPhonemeLength=0.1, intonationScale=1.1)
    wav = urllib.request.urlopen(urllib.request.Request(
        f'{VV}/synthesis?speaker={SPEAKER}', data=json.dumps(query).encode(),
        headers={'Content-Type': 'application/json'})).read()
    p = os.path.join(TMP, key + '.wav'); open(p, 'wb').write(wav)
    return p

def en_batch(items):
    """One PowerShell run renders every English text to WAV."""
    lst = os.path.join(TMP, 'en.json')
    json.dump([{'k': k, 't': t, 'p': os.path.join(TMP, 'en_' + k + '.wav')} for k, t in items], open(lst, 'w', encoding='utf-8'))
    ps = ("Add-Type -AssemblyName System.Speech; $s=New-Object System.Speech.Synthesis.SpeechSynthesizer;"
          "try{$s.SelectVoice('Microsoft Zira Desktop')}catch{}; $s.Rate=-1;"
          f"foreach($i in (Get-Content -Raw -Encoding UTF8 '{lst}' | ConvertFrom-Json)){{$s.SetOutputToWaveFile($i.p);$s.Speak($i.t)}}; $s.SetOutputToNull()")
    subprocess.run(['powershell', '-NoProfile', '-Command', ps], check=True)
    return {k: os.path.join(TMP, 'en_' + k + '.wav') for k, _ in items}

manifest = {}
for kind in ('ja', 'en'):
    out_dir = os.path.join(ROOT, 'public', 'audio', kind); os.makedirs(out_dir, exist_ok=True)
    todo = [] if kind not in KINDS else [(k, t) for k, t in TEXTS[kind].items() if not os.path.exists(os.path.join(out_dir, k + '.mp3'))]
    wavs = en_batch(todo) if kind == 'en' and todo else {}
    for n, (k, t) in enumerate(todo, 1):
        wav = ja(k, t) if kind == 'ja' else wavs[k]
        to_mp3(wav, os.path.join(out_dir, k + '.mp3'))
        print(f'{kind} {n}/{len(todo)}', flush=True)
    manifest[kind] = sorted(k for k in TEXTS[kind] if os.path.exists(os.path.join(out_dir, k + '.mp3')))
json.dump(manifest, open(os.path.join(ROOT, 'src', 'data', 'audio.json'), 'w'), separators=(',', ':'))
print('manifest:', {k: len(v) for k, v in manifest.items()})
