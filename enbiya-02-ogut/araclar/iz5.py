"""iz5.py KLASOR : baş izlerini (cek.py, IZ=1) src/v5/iz.json içinde toplar"""
import json, sys, os
H = os.path.dirname(os.path.abspath(__file__)); json.dump({s: {k: v for k, v in json.load(open(f'{sys.argv[1]}/{s}/iz.json')).items() if s != 'dalgin' or 'tel' in v} for s in ('oyun', 'fisilti', 'dalgin')}, open(H + '/../src/v5/iz.json', 'w'), separators=(',', ':'))
